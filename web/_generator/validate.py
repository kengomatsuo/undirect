#!/usr/bin/env python3
"""Check a built site: python3 web/_generator/validate.py [site folder, default <build-dir.sh>/site]

Internal links and assets resolve, hreflang is reciprocal and matches the sitemap,
canonical points at the page itself, one h1 per page, titles and descriptions are
present and unique within a language, share previews match their canonical URLs,
JSON-LD parses and sitemap pages permit indexing.
Exits 1 on any failure."""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlparse
from xml.etree import ElementTree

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
        self.canonical = self.title = self.desc = self.lang = None
        self.h1 = 0
        self._in = None
        self.robots = set()
        self.preview = {}

    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag in ("img", "script", "source", "video") and (a.get("src") or a.get("poster")):
            self.assets.append(a.get("src") or a.get("poster"))
        if tag == "video" and a.get("poster"):
            self.assets.append(a["poster"])
        if tag == "link":
            if a.get("rel") == "canonical":
                self.canonical = a.get("href")
            elif a.get("rel") == "alternate" and a.get("hreflang"):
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
        if self._in == "title":
            self.title = (self.title or "") + d
        elif self._in == "ld":
            self.ld.append(d)

    def handle_endtag(self, tag):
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
    if pg.canonical != BASE + url:
        err(f"{rel}: canonical {pg.canonical} != {BASE + url}")
    for field in PREVIEW_FIELDS:
        values = pg.preview.get(field, [])
        if len(values) != 1 or not values[0]:
            err(f"{rel}: expected one nonempty {field}")
    if pg.preview.get("og:url", []) != [BASE + url]:
        err(f"{rel}: share preview URL differs from canonical")
    if not pg.lang:
        err(f"{rel}: no lang")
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
                if back and back.alts.get(pg.lang) != pg.canonical:
                    err(f"{rel}: hreflang not reciprocal with {href}")
    if pg.alts.get(pg.lang) != pg.canonical:
        err(f"{rel}: self hreflang {pg.lang} missing")
    for block in pg.ld:
        try:
            graph = json.loads(block).get("@graph", [])
            for entry in graph:
                if entry.get("url") == pg.canonical and entry.get("dateModified"):
                    content_dates[pg.canonical] = entry["dateModified"]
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
    alternates = {link.attrib["hreflang"]: link.attrib["href"]
                  for link in entry.findall("{http://www.w3.org/1999/xhtml}link")}
    if alternates != page.alts:
        err(f"sitemap: {loc} hreflang differs from the page")
if len(set(locs)) != len(locs):
    err("sitemap: duplicate loc")
for rel in pages:
    if rel == "404.html":
        continue
    u = BASE + "/" + rel.removesuffix("index.html")
    if u not in locs:
        err(f"sitemap: {u} absent")
robots = (dist / "robots.txt").read_text()
if "Sitemap: " + BASE + "/sitemap.xml" not in robots:
    err("robots.txt: no sitemap line")
for need in ("404.html", "CNAME", "favicon.ico", "favicon.svg", "og.png", "site.webmanifest", "demo/index.html"):
    if not (dist / need).exists():
        err(f"missing {need}")

print(f"{len(pages)} pages, {len(locs)} sitemap urls, {len(errors)} problems")
for e in errors[:60]:
    print(" ", e)
sys.exit(1 if errors else 0)
