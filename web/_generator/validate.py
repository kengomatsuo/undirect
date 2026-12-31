#!/usr/bin/env python3
"""Check a built site: python3 web/_generator/validate.py [site folder, default <build-dir.sh>/site]

Internal links and assets resolve, hreflang is reciprocal and matches the sitemap,
canonical points at the page itself or an identical regional original, one h1 per page, titles and descriptions are
present and unique within a language, share previews match their canonical URLs,
JSON-LD parses, sitemap pages permit indexing, and every home's Listed-on strip holds the expected directories and link attributes.
Exits 1 on any failure."""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlparse
from xml.etree import ElementTree
from locale_canonical import preferred_locale

BASE = "https://undirect.matsuokengo.com"
PREVIEW_FIELDS = ("og:title", "og:type", "og:description", "og:url", "og:image", "twitter:card")
dist = Path(sys.argv[1] if len(sys.argv) > 1 else subprocess.check_output(
    ["bash", str(Path(__file__).resolve().parents[2] / "build-dir.sh")], text=True).strip() + "/site")
errors = []


def err(msg):
    errors.append(msg)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.assets, self.alts, self.ld = [], [], {}, []
        self.alt_codes = []
        self.main_links = []
        self.ids = set()
        self.main_text = []
        self.in_main = False
        self.videos, self.sources = [], []
        self.canonical = self.title = self.desc = self.lang = None
        self.h1 = 0
        self._in = None
        self.robots = set()
        self.preview = {}

    def handle_starttag(self, tag, a):
        a = dict(a)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "main":
            self.in_main = True
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
            if self.in_main:
                self.main_links.append(a["href"])
        if tag in ("img", "script", "source", "video"):
            self.assets.extend(a[name] for name in ("src", "poster") if a.get(name))
        if tag == "video":
            self.videos.append(a)
        if tag == "source" and a.get("type") == "video/mp4":
            self.sources.append(a.get("src"))
        if tag == "link":
            if a.get("rel") == "canonical":
                self.canonical = a.get("href")
            elif a.get("rel") == "alternate" and a.get("hreflang"):
                self.alt_codes.append(a["hreflang"])
                self.alts[a["hreflang"]] = a["href"]
            elif a.get("rel") in ("stylesheet", "icon", "apple-touch-icon", "manifest"):
                self.assets.append(a["href"])
        if tag == "meta":
            name = a.get("name", "").lower()
            content = a.get("content") or ""
            if name in {"robots", "googlebot", "bingbot"}:
                self.robots.update(content.lower().replace(",", " ").split())
            if name == "description":
                self.desc = content
            field = a.get("property") or name
            if field in PREVIEW_FIELDS:
                self.preview.setdefault(field, []).append(content.strip())
        if tag == "h1":
            self.h1 += 1
        if tag == "title":
            self._in = "title"
        if tag == "script" and a.get("type") == "application/ld+json":
            self._in = "ld"

    def handle_data(self, d):
        if self.in_main and d.strip():
            self.main_text.append(" ".join(d.split()))
        if self._in == "title":
            self.title = (self.title or "") + d
        elif self._in == "ld":
            self.ld.append(d)

    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False
        self._in = None


def resolve(path):
    p = dist / path.lstrip("/")
    return p / "index.html" if p.is_dir() else p


# The benign demo has a real fallback destination before its script sets a separate host.
fine_demo = Page()
fine_demo.feed((dist / "demo/fine/index.html").read_text(encoding="utf-8"))
for link in fine_demo.links:
    path = urljoin("/demo/fine/", urlparse(link).path)
    if not resolve(path).is_file():
        err(f"demo/fine/: broken {link}")

pages = {}
for f in sorted(dist.rglob("*.html")):
    rel = f.relative_to(dist).as_posix()
    if rel.startswith("demo/") and rel != "demo/index.html":
        continue
    pg = Page()
    pg.feed(f.read_text(encoding="utf-8"))
    pages[rel] = pg

metadata = {}
content_dates = {}
watch_videos = []
for rel, pg in pages.items():
    url = "/" + rel.removesuffix("index.html")
    if rel == "404.html":
        continue
    for label, value in (("title", pg.title), ("description", pg.desc)):
        normalized = " ".join((value or "").split()).casefold()
        if not normalized or (label == "description" and len(normalized) < 20):
            err(f"{rel}: {label} missing or short")
            continue
        if pg.lang:
            first = metadata.setdefault((pg.lang.casefold(), label, normalized), rel)
            if first != rel:
                err(f"{rel}: duplicate {label} within {pg.lang} (also on {first})")
    if pg.h1 != 1:
        err(f"{rel}: {pg.h1} h1")
    page_path = rel.removeprefix((pg.lang or "").lower() + "/").removesuffix("index.html")
    canonical_locale = preferred_locale(pg.lang, page_path)
    is_alternate = canonical_locale != pg.lang
    expected = BASE + url
    if is_alternate:
        canonical_prefix = "/" if canonical_locale == "en-GB" else f"/{canonical_locale.lower()}/"
        expected = BASE + canonical_prefix + page_path
    if not expected or pg.canonical != expected:
        err(f"{rel}: canonical {pg.canonical} != {expected}")
    if is_alternate and expected:
        target = pages.get(resolve(urlparse(expected).path).relative_to(dist).as_posix())
        if (target is None or target.canonical != expected or target.lang != canonical_locale
                or (pg.title, pg.desc, pg.main_text) != (target.title, target.desc, target.main_text)):
            err(f"{rel}: canonical {expected} must be an identical page in {canonical_locale}")
    for field in PREVIEW_FIELDS:
        values = pg.preview.get(field, [])
        if len(values) != 1 or not values[0]:
            err(f"{rel}: expected one nonempty {field}")
    if pg.preview.get("og:url", []) != [pg.canonical]:
        err(f"{rel}: share preview URL differs from canonical")
    if not pg.lang:
        err(f"{rel}: no lang")
    if len(pg.alt_codes) != len(pg.alts):
        err(f"{rel}: duplicate hreflang code")
    if "x-default" not in pg.alts:
        err(f"{rel}: no x-default")
    for code, href in pg.alts.items():
        if urlparse(href).netloc != "undirect.matsuokengo.com":
            err(f"{rel}: hreflang {code} not absolute")
        else:
            target = resolve(urlparse(href).path)
            if not target.exists():
                err(f"{rel}: hreflang {code} -> missing {href}")
            else:
                back = pages.get(target.relative_to(dist).as_posix())
                if back is None or back.canonical != href:
                    err(f"{rel}: hreflang {code} targets a non-canonical page {href}")
                elif back.alts != pg.alts:
                    err(f"{rel}: hreflang group not reciprocal with {href}")
    if pg.alts.get(pg.lang) != expected:
        err(f"{rel}: canonical hreflang {pg.lang} missing")
    for block in pg.ld:
        try:
            graph = json.loads(block).get("@graph", [])
            for entry in graph:
                if entry.get("url") == pg.canonical and entry.get("dateModified"):
                    content_dates[pg.canonical] = entry["dateModified"]
                if rel == "watch/index.html" and entry.get("@type") == "VideoObject":
                    watch_videos.append(entry)
        except ValueError as e:
            err(f"{rel}: bad JSON-LD {e}")
    for href in pg.links + pg.assets:
        if re.match(r"(https?:|mailto:|tel:|#|data:)", href):
            continue
        path = urldefrag(urlparse(href).path)[0]
        # Served live by the site Worker from the tap-log Worker (web-host/src/index.ts), not built.
        if path in ("/log/feed.xml", "/log/log.json"):
            continue
        if not resolve(path).exists():
            err(f"{rel}: broken {href}")

watch_url = BASE + "/watch/"
watch = pages.get("watch/index.html")
if watch is None:
    err("watch/: missing watch page")
elif len(watch.videos) != 1 or "controls" not in watch.videos[0] or len(watch.sources) != 1:
    err("watch/: expected one native video player with an MP4 source")
elif len(watch_videos) != 1:
    err("watch/: expected one VideoObject")
else:
    video = watch_videos[0]
    if video.get("url") != watch_url or not all(video.get(field) for field in ("name", "description", "uploadDate", "duration")):
        err("watch/: incomplete VideoObject")
    for field, asset in (("contentUrl", watch.sources[0]), ("thumbnailUrl", watch.videos[0].get("poster"))):
        if not asset or video.get(field) != urljoin(watch_url, asset):
            err(f"watch/: VideoObject {field} differs from the player")
homepage_links = (watch_url, BASE + "/stop-safari-redirects/", BASE + "/safari-popups-still-open/")
# Hreflang groups use canonical targets; exercise UI content on every actual localized home independently.
locale_codes = [entry["code"] for entry in json.loads(Path(__file__).with_name("locales.json").read_text())]
home_pages = {code: BASE + ("/" if code == "en-GB" else f"/{code.lower()}/") for code in locale_codes}
for lang, href in home_pages.items():
    rel = resolve(urlparse(href).path).relative_to(dist).as_posix()
    home = pages.get(rel)
    support_rel = resolve(urlparse(urljoin(href, "support/")).path).relative_to(dist).as_posix()
    support = pages.get(support_rel)
    if home is None or support is None:
        continue  # hreflang validation already reports the missing page.
    destinations = {urljoin(href, link) for link in home.main_links}
    target = support.canonical + "#setup"
    if target not in destinations or "setup" not in support.ids:
        err(f"{rel}: missing main-content link to canonical support setup")
    if not lang.startswith("en-"):
        continue
    for target in homepage_links:
        if target not in destinations:
            err(f"{rel}: missing main-content link to {target.removeprefix(BASE)}")
for slug in ("stop-safari-redirects", "safari-popups-still-open", "stop-safari-new-tabs"):
    url = f"{BASE}/{slug}/"
    rel = f"{slug}/index.html"
    if rel not in pages or watch_url not in {urljoin(url, link) for link in pages[rel].main_links}:
        err(f"{rel}: missing main-content link to /watch/")

sm = ElementTree.parse(dist / "sitemap.xml")
sitemap_ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
locs = []
for entry in sm.findall("s:url", sitemap_ns):
    loc = entry.findtext("s:loc", namespaces=sitemap_ns)
    if not loc:
        err("sitemap: missing loc")
        continue
    locs.append(loc)
    modified = entry.findtext("s:lastmod", namespaces=sitemap_ns)
    if modified != content_dates.get(loc):
        err(f"sitemap: {loc} lastmod differs from the page's structured data")
    path = resolve(urlparse(loc).path)
    rel = path.relative_to(dist).as_posix()
    page = pages.get(rel)
    if page is None or page.canonical != loc:
        err(f"sitemap: {loc} needs a published canonical page")
        continue
    if page.robots & {"noindex", "none"}:
        err(f"sitemap: {loc} forbids indexing")
    alternate_nodes = entry.findall("{http://www.w3.org/1999/xhtml}link")
    alternates = {link.attrib["hreflang"]: link.attrib["href"] for link in alternate_nodes}
    if len(alternate_nodes) != len(alternates):
        err(f"sitemap: {loc} duplicate hreflang code")
    if alternates != page.alts:
        err(f"sitemap: {loc} hreflang differs from the page")
if len(set(locs)) != len(locs):
    err("sitemap: duplicate loc")
for rel in pages:
    if rel == "404.html":
        continue
    u = BASE + "/" + rel.removesuffix("index.html")
    if (u in locs) != (pages[rel].canonical == u):
        err(f"sitemap: {u} membership differs from canonical")
robots = (dist / "robots.txt").read_text()
if "Sitemap: " + BASE + "/sitemap.xml" not in robots:
    err("robots.txt: no sitemap line")
for need in ("404.html", "CNAME", "favicon.ico", "favicon.svg", "og.png", "site.webmanifest", "demo/index.html"):
    if not (dist / need).exists():
        err(f"missing {need}")

# Every language’s home carries the same Listed-on strip. Only Findly is qualified.
LISTED_ON = {"producthunt.com", "nativeshelf.com", "macpip.com", "macbase.app", "macbrowse.com",
             "macappindex.com", "ipip.fyi", "alternativeto.net", "indieappcatalog.com", "findly.tools"}
for href in home_pages.values():
    rel = urlparse(href).path.lstrip("/") + "index.html"
    html = resolve(rel).read_text(encoding="utf-8")
    strip = re.search(r'<div class="directory-badges">(.*?)</div></div>', html, re.S)
    if not strip:
        err(f"{rel}: no Listed-on strip")
        continue
    anchors = re.findall(r"<a [^>]*>", strip.group(1))
    hosts = [urlparse(re.search(r'href="([^"]+)"', a).group(1)).hostname.removeprefix("www.") for a in anchors]
    if sorted(hosts) != sorted(LISTED_ON):
        err(f"{rel}: Listed-on strip has {sorted(hosts)}")
    for host, anchor in zip(hosts, anchors):
        rel_match = re.search(r'rel="([^"]*)"', anchor)
        qualifiers = set(rel_match.group(1).split()) & {"nofollow", "sponsored", "ugc"} if rel_match else set()
        expected = {"nofollow", "sponsored"} if host == "findly.tools" else set()
        if qualifiers != expected:
            err(f"{rel}: wrong Listed-on link attributes for {host}: {qualifiers}")

print(f"{len(pages)} pages, {len(locs)} sitemap urls, {len(errors)} problems")
for e in errors[:60]:
    print(" ", e)
sys.exit(1 if errors else 0)
