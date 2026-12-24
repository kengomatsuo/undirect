#!/usr/bin/env python3
"""Build the Undirect website into <build-dir.sh>/site, a temp folder outside the repo.

    python3 web/_generator/generate.py [--output-dir DIR] [--check]

Pages (home, support, privacy) are written once per language. English (en-GB)
is served at the site root so the URLs the App Store already points at keep
working; every other language lives under /<lowercased store code>/.

Where each language's words come from:
  * Support/i18n/store/<code>.json   name, subtitle, promo, description
  * App/Localizable.xcstrings        the three feature titles and sentences
  * web/_generator/strings/<code>.json   everything only the site needs
A strings file may carry "_inherit": "<code>" and override single keys.
The static files in web/ (stylesheet, images, video, demo/) are copied as they are.
"""
import argparse
import datetime
import html
import json
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

import ai_facts
import ai_files
import en_pages
import indexnow
from locale_canonical import preferred_locale
import trap_pages

HERE = Path(__file__).resolve().parent
WEB = HERE.parent
REPO = WEB.parent
BASE = "https://undirect.matsuokengo.com"
APP_ID = "6810513194"
PROVIDER_TOKEN = "127609326"  # the developer account's pt=, the same on every campaign link


def store_url(campaign):
    """Apple's campaign link, so App Store Connect counts views and downloads per campaign (ct, 30 chars at most)."""
    assert len(campaign) <= 30, campaign
    return f"https://apps.apple.com/app/apple-store/id{APP_ID}?pt={PROVIDER_TOKEN}&ct={campaign}&mt=8"


def page_campaign(page):
    """One campaign per page of this site: web-home, web-compare, web-stop-safari-redirects."""
    return "web-" + (page.strip("/") or "home")


EULA_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
SOURCE_URL = "https://github.com/kengomatsuo/undirect"
EMAIL = "kenneth@matsuokengo.com"
ROOT_CODE = "en-GB"          # served at /
PAGES = ["", "support/", "privacy/"]
PAGE_MODIFIED = {"support/": "2026-12-22", "privacy/": "2026-09-10"}
FILM_SOURCE = "/media/film.mp4"
FILM_POSTER = "/media/film-poster-960.avif"
WATCH_PAGE = "watch/"
# IndexNow keys are public by design: the file <key>.txt at the site root proves ownership.
INDEXNOW_KEY = "7020d84fa34667c5e4724f4fee4cef45"  # replaced 2026-11-20: Bing kept answering 403 for the first key
# Cloudflare Web Analytics for *.matsuokengo.com (one site, split by host); traffic.ts in claude-house-rules reads it.
CF_BEACON = '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token": "ca9784aea0cc4bf699f79f2ac42e5e31"}\'></script>'
THEME = {"light": "#f7f6f4", "dark": "#0b0b0d"}

# store code -> App/Localizable.xcstrings code
APP_CODE = {
    "bn-BD": "bn", "gu-IN": "gu", "kn-IN": "kn", "ml-IN": "ml", "mr-IN": "mr",
    "or-IN": "or", "pa-IN": "pa", "ta-IN": "ta", "te-IN": "te", "ur-PK": "ur",
    "sl-SI": "sl", "no": "nb", "en-US": "en",
}
FEATURES = [  # (icon, title key, body key) in the xcstrings catalog
    ("layers", "Invisible layers", "A page can cover itself to catch a press meant for something else."),
    ("swap", "Swapped links", "Some pages rewrite a link between the press and the release."),
    ("window", "Uninvited windows", "A new tab opens only where your press pointed."),
]
ICONS = {
    "layers": '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
    "swap": '<path d="M4 8h14l-3-3"/><path d="M20 16H6l3 3"/>',
    "window": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>',
}
OG_LOCALE = {
    "ca": "ca_ES", "cs": "cs_CZ", "da": "da_DK", "el": "el_GR", "fi": "fi_FI", "he": "he_IL",
    "hi": "hi_IN", "hr": "hr_HR", "hu": "hu_HU", "id": "id_ID", "it": "it_IT", "ja": "ja_JP",
    "ko": "ko_KR", "ms": "ms_MY", "no": "nb_NO", "pl": "pl_PL", "ro": "ro_RO", "ru": "ru_RU",
    "sk": "sk_SK", "sv": "sv_SE", "th": "th_TH", "tr": "tr_TR", "uk": "uk_UA", "vi": "vi_VN",
    "zh-Hans": "zh_CN", "zh-Hant": "zh_TW",
}


# The stylesheet is inlined into every page's head: at about 4 KB gzipped it costs less than the
# round trip a <link> makes the first paint wait for. /style.css still ships for demo/.
INLINE_CSS = re.sub(r"\s*\n\s*", "\n", re.sub(r"/\*.*?\*/", "", (WEB / "style.css").read_text(encoding="utf-8"), flags=re.S)).strip()


def picture(name, widths, width, height, alt, sizes, lcp=False):
    """An image served at the size it is shown: AVIF where the browser takes it, else WebP.
    web/img/<name>-<w>.avif exists for every width; the WebP of the largest width is <name>.webp."""
    top = widths[-1]
    webp = lambda w: f"/img/{name}.webp" if w == top else f"/img/{name}-{w}.webp"
    avif = ", ".join(f"/img/{name}-{w}.avif {w}w" for w in widths)
    webps = ", ".join(f"{webp(w)} {w}w" for w in widths)
    load = ' fetchpriority="high"' if lcp else ' loading="lazy" decoding="async"'
    return (f'<picture><source type="image/avif" srcset="{avif}" sizes="{sizes}">'
            f'<img src="{webp(top)}" srcset="{webps}" sizes="{sizes}" width="{width}" height="{height}"{load} alt="{alt}"></picture>')


def lazy(markup):
    """Third-party badges sit at the foot of the page: they load when scrolled near, never with the first paint."""
    return markup.replace("<img ", '<img loading="lazy" decoding="async" ')


BADGES = json.loads((HERE / "badges.json").read_text(encoding="utf-8"))["map"]
BADGE_HEIGHT = 48          # Apple asks for at least 40 px on screen


def badge_html(loc, alt, page):
    """Apple's own black badge, unmodified, in the language of the page."""
    code = BADGES[loc.code]
    svg = (HERE / "badges" / f"{code}.svg").read_text(encoding="utf-8")
    vb = re.search(r'viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"', svg)
    w, h = float(vb.group(1)), float(vb.group(2))
    width = round(w / h * BADGE_HEIGHT)
    return (f'<a class="badge" href="{esc(store_url(page_campaign(page)))}" rel="noopener">'
            f'<img src="/img/badges/{code}.svg" width="{width}" height="{BADGE_HEIGHT}" alt="{esc(alt)}"></a>')


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def esc(s):
    return html.escape(s, quote=True)


class Locale:
    def __init__(self, entry):
        self.code = entry["code"]
        self.name = entry["name"]
        self.rtl = entry["rtl"]
        self.is_root = self.code == ROOT_CODE
        self.path = "" if self.is_root else self.code.lower()
        # hreflang is BCP 47: keep the store code's own casing.
        self.hreflang = self.code

    @property
    def lang_attr(self):
        return self.code

    def url(self, page=""):
        parts = [p for p in (self.path, page.strip("/")) if p]
        return BASE + "/" + "/".join(parts) + ("/" if parts else "")

    def href(self, page=""):
        return self.url(page)[len(BASE):]

    def canonical_url(self, page=""):
        return locales_by_code[preferred_locale(self.code, page)].url(page)


def sentence_case(line, turkish=False):
    """Store copy shouts its two small headings in capitals; a heading here is sentence case."""
    if line == line.lower() or line != line.upper():
        return line
    low = (line.replace("İ", "i").replace("I", "ı") if turkish else line).lower()
    first = ("İ" if low[0] == "i" else low[0].upper()) if turkish else low[0].upper()
    return first + low[1:]


def build_strings(loc, app_catalog):
    store = load(REPO / "Support/i18n/store" / f"{loc.code}.json")
    paras = store["description"].split("\n\n")
    if len(paras) != 7:
        raise SystemExit(f"{loc.code}: store description has {len(paras)} paragraphs, expected 7")
    fix = lambda line: sentence_case(line, turkish=loc.code == "tr")

    def split_heading(p):
        head, _, body = p.partition("\n")
        return fix(head.strip()), body.strip()

    app = APP_CODE.get(loc.code, loc.code)

    def app_str(key):
        if app in ("en", "en-GB", "en-US") or key not in app_catalog:
            return key
        units = app_catalog[key].get("localizations", {})
        for c in (app, loc.code):
            if c in units:
                return units[c]["stringUnit"]["value"]
        return key if app.startswith("en") else None

    s = {
        "name": store["name"], "subtitle": store["subtitle"], "promo": store["promo"],
        "h1": paras[0], "problem1": paras[1], "problem2": paras[2],
        "dest1": paras[3], "dest2": paras[4],
        "private_h": split_heading(paras[5])[0], "private": split_heading(paras[5])[1],
        "req_h": split_heading(paras[6])[0], "req": split_heading(paras[6])[1],
    }
    for i, (icon, tk, bk) in enumerate(FEATURES, 1):
        s[f"feat{i}_t"], s[f"feat{i}_b"] = app_str(tk), app_str(bk)
    missing = [k for k, v in s.items() if not v]
    if missing:
        raise SystemExit(f"{loc.code}: no source for {missing}")
    return s


def load_site_strings(code, seen=()):
    d = load(HERE / "strings" / f"{code}.json")
    parent = d.pop("_inherit", None)
    d = {key: value.replace("{safari_navigation_version}", en_pages.SAFARI_NAVIGATION_MINIMUM)
         for key, value in d.items()}
    if parent:
        base = load_site_strings(parent, seen + (code,))
        base.update(d)
        return base
    return d


# ---------------------------------------------------------------- html parts

def head(loc, locales, t, page, title, description, ld, extra="", en_only=False):
    canon = loc.canonical_url(page)
    alts = []
    for l in ([loc] if en_only else locales):
        alts.append(f'<link rel="alternate" hreflang="{"en" if en_only else l.hreflang}" href="{l.url(page)}">')
    alts.append(f'<link rel="alternate" hreflang="x-default" href="{locales_by_code[ROOT_CODE].url(page)}">')
    og_locale = OG_LOCALE.get(loc.code, loc.code.replace("-", "_"))
    return f"""<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<link rel="canonical" href="{canon}">
{chr(10).join(alts)}
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="{THEME['light']}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="{THEME['dark']}" media="(prefers-color-scheme: dark)">
<meta name="apple-itunes-app" content="app-id={APP_ID}, affiliate-data=pt={PROVIDER_TOKEN}&amp;ct=web-banner">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Undirect">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{canon}">
<meta property="og:locale" content="{og_locale}">
<meta property="og:image" content="{BASE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(description)}">
<meta name="twitter:image" content="{BASE}/og.png">
<link rel="icon" href="/icon.png" type="image/png" sizes="180x180">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="manifest" href="/site.webmanifest">
<style>{INLINE_CSS}</style>
{extra}<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
<script src="/site.js" defer></script>
{CF_BEACON}
</head>"""


def nav(loc, locales, t, page, lang_page=None):
    lang_page = page if lang_page is None else lang_page
    def link(p, label):
        cur = ' aria-current="page"' if p == page else ""
        return f'<li><a href="{loc.href(p)}"{cur}>{esc(label)}</a></li>'

    items = []
    for l in locales:
        cur = ' aria-current="true"' if l is loc else ""
        items.append(
            f'<li><a href="{l.href(lang_page)}" hreflang="{l.hreflang}" lang="{l.lang_attr}" data-lang="{l.path or "root"}"{cur}>{esc(l.name)}</a></li>')
    return f"""<a class="skip" href="#main">{esc(t['skip'])}</a>
<header>
<nav class="site-nav">
<a class="nav-brand" href="{loc.href()}"><img src="/img/icon-64.webp" alt="Undirect app icon" width="32" height="32">Undirect</a>
<ul class="nav-links">
{link('support/', t['nav_support'])}
{link('privacy/', t['nav_privacy'])}
<li><a href="/demo/" hreflang="en">{esc(t['nav_demo'])}</a></li>
<li class="lang"><details><summary lang="{loc.lang_attr}">{esc(loc.name)}</summary><ul class="lang-menu">
{chr(10).join(items)}
</ul></details></li>
</ul>
</nav>
</header>"""


# Directory checkers may open any locale's homepage, so each carries the badges.
# Reciprocal placement links carry sponsored nofollow to identify the exchange.
DIRECTORY_STRIP = ('<div class="listed-on"><p class="listed-on-label">Listed on</p><div class="directory-badges">'
          '<a href="https://www.producthunt.com/products/undirect?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-undirect" target="_blank" rel="noopener noreferrer"><img alt="Undirect on Product Hunt" width="250" height="54" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1310867&amp;theme=light"></a><a href="https://nativeshelf.com/undirect?ref=badge" target="_blank" title="Featured on NativeShelf.com" rel="sponsored nofollow"><img src="https://nativeshelf.com/badge/dark.png?v=6" alt="Featured on NativeShelf.com" width="232" height="68" /></a><a href="https://macpip.com/apps/undirect?ref=badge"><img src="https://macpip.com/badge/undirect.svg" width="200" height="58" alt="Listed on MacPip"></a><a href="https://macbase.app/apps/undirect?ref=badge" target="_blank" rel="noopener sponsored nofollow"><img src="https://macbase.app/badge/featured-on-macbase.svg" alt="Undirect is featured on MacBase" width="313" height="100"></a><a href="https://macbrowse.com" rel="sponsored nofollow"><img src="https://macbrowse.com/badge/listed-light.svg" alt="Listed on Mac Browse" width="220" height="48"></a><a href="https://macappindex.com/apps/undirect?ref=badge" target="_blank" title="Undirect on Mac App Index"><img src="https://macappindex.com/apps/undirect/badge.svg?theme=light&height=56" alt="Undirect on Mac App Index" width="224" height="56" /></a><a href="https://ipip.fyi/apps/undirect?ref=badge"><img src="https://ipip.fyi/badge/undirect.svg" alt="Undirect on iPip" width="220" height="56"></a><a href="https://postyourstartup.com/startup/undirect?ref=badge" target="_blank" rel="sponsored nofollow"><img src="https://postyourstartup.com/api/badge/undirect?theme=light" alt="Featured on PostYourStartup" width="212" height="55" /></a><a href="https://ailaun.ch/projects/undirect?utm_source=badge" target="_blank" rel="noopener noreferrer sponsored nofollow"><img src="https://ailaun.ch/ailaunch/images/badges/featured-on-light.svg" alt="Featured on AI Launch" width="150" height="44"/></a><a href="https://www.nxgntools.com/tools/undirect?utm_source=undirect" target="_blank" rel="noopener" style="display: inline-block; width: auto;"><img src="https://www.nxgntools.com/api/embed/undirect?type=FIND_US_ON" alt="Find us on NxGn Tools" width="260" height="48" /></a><a href="https://alternativeto.net/software/undirect/about/?utm_source=badge&utm_medium=referral" target="_blank"><img src="https://alternativeto.net/static/badges/badge-compact-color.svg" alt="Undirect | AlternativeTo" width="173" height="56" style="width:173px;height:56px" /></a><a href="https://indieappcatalog.com/app/5526"><img src="https://indieappcatalog.com/badge/listed-on-indie-app-catalog-black.svg" alt="Listed on Indie App Catalog" width="183" height="40"></a><a href="https://twelve.tools" target="_blank" rel="sponsored nofollow"><img src="https://twelve.tools/badge1-light.svg" alt="Featured on Twelve Tools" width="200" height="54"></a><a href="https://hauntboard.com/products/undirect" target="_blank" rel="sponsored nofollow"><img src="https://hauntboard.com/badges/undirect.svg?style=found&amp;theme=light" alt="Found on Hauntboard" width="245" height="54" /></a><a href="https://neeed.directory/products/undirect?utm_source=undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://neeed.directory/badges/neeed-badge-light.svg" alt="Featured on neeed.directory" width="139" height="44" /></a><a href="https://productwatch.io/products/undirect?utm_source=badge" target="_blank" rel="sponsored nofollow"><img src="https://productwatch.io/backend/api/v1/badge/featured?productId=bc1ae800-4e20-4392-8fc1-8d1b191e9755&amp;darkMode=false" alt="Undirect on ProductWatch" width="260" height="54" /></a><a href="https://startupfa.me/s/undirect?utm_source=undirect.matsuokengo.com" target="_blank" rel="sponsored nofollow"><img src="https://startupfa.me/badges/featured-badge-small.webp" alt="Undirect - Featured on Startup Fame" width="655" height="105" /></a><a href="https://findly.tools/undirect?utm_source=undirect" target="_blank" rel="noopener noreferrer sponsored nofollow"><img src="https://findly.tools/badges/findly-tools-badge-light.svg" alt="Featured on Findly.tools" width="139" height="44" /></a><a href="https://www.scrolllaunch.com/products/undirect?ref=badge" target="_blank" rel="noopener sponsored nofollow"><img src="https://www.scrolllaunch.com/api/badge/undirect?variant=launched&amp;theme=light" alt="Undirect - Featured on ScrollLaunch" width="188" height="48" /></a><a href="https://queststack.io/" title="Featured on QuestStack" target="_blank" rel="noopener sponsored nofollow"><img src="https://queststack.io/badge/queststack-ember.svg" alt="Featured on QuestStack" width="226" height="57" /></a><a href="https://bricklaun.ch/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://bricklaun.ch/badge/brick-launch-badge-a-light.svg" alt="Featured on Brick Launch" width="176" height="54" /></a><a href="https://daniellaunches.com" target="_blank" rel="sponsored nofollow"><img src="https://daniellaunches.com/badge.svg" alt="Featured on DanielLaunches" width="200" height="44" /></a><a href="https://swipetolaunch.com/p/undirect?ref=badge" target="_blank" rel="noopener sponsored nofollow"><img src="https://swipetolaunch.com/api/badge/undirect" alt="Featured on SwipeToLaunch" width="220" height="48" loading="lazy" /></a><a href="https://saasbison.com" target="_blank" rel="sponsored nofollow"><img src="https://saasbison.com/badge.png" alt="Featured on SaaSBison" width="834" height="226" /></a><a href="https://dododirectory.com" target="_blank" rel="sponsored nofollow"><img src="https://dododirectory.com/badge-light.png" alt="Featured on DodoDirectory" width="834" height="226" /></a><a href="https://sumodir.com" target="_blank" rel="sponsored nofollow"><img src="https://sumodir.com/badge.png" alt="Featured on SumoDir" width="834" height="226" /></a><a href="https://easylaunch.dev/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://easylaunch.dev/badge/easylaunch-badge-light.svg" alt="Featured on EasyLaunch" width="188" height="56" /></a><a href="https://wallof.tools/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://wallof.tools/badge/toolwall-badge-light.svg" alt="Featured on Wall of Tools" width="188" height="56" /></a><a href="https://launchstreak.dev/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://launchstreak.dev/badge/launch-streak-badge-light.svg" alt="Launched on Launch Streak" width="248" height="68" /></a><a href="https://skylaun.ch/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://skylaun.ch/badge/skylaunch-badge-light.svg" alt="Featured on Sky Launch" width="188" height="56" /></a><a href="https://fastlaunch.dev/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://fastlaunch.dev/badge/fastlaunch-badge-light.svg" alt="Featured on Fast Launch" width="188" height="56" /></a><a href="https://lemonlaunch.dev/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://lemonlaunch.dev/badge/lemonlaunch-badge-light.svg" alt="Featured on LemonLaunch" width="188" height="56" /></a><a href="https://tool-list.dev/productivity/undirect" target="_blank" rel="noopener sponsored nofollow"><img src="https://tool-list.dev/badge/toolwall-badge-light.svg" alt="Featured on Tool List" width="188" height="56" /></a><a href="https://ailaunch.space/" target="_blank" rel="noopener noreferrer sponsored nofollow"><img src="https://ailaunch.space/assets/badges/featured.svg" alt="Featured on AILaunchSpace" width="225" height="61" /></a><a href="https://indielaunch.dev/?ref=badge" target="_blank" rel="noopener sponsored nofollow"><img src="https://indielaunch.dev/badges/indielaunch-light.svg" alt="Featured on IndieLaunch" width="200" height="54" /></a><a href="https://indielineup.com/product/undirect?ref=badge" rel="sponsored nofollow"><img src="https://indielineup.com/badge/undirect.svg" alt="Featured on IndieLineup" width="182" height="46"></a><a href="https://saaslineup.com/product/undirect?ref=badge" rel="sponsored nofollow"><img src="https://saaslineup.com/badge/undirect.svg" alt="Featured on SaaSLineup" width="182" height="46"></a><a href="https://themicrosaasdir.com/product/undirect?ref=badge" rel="sponsored nofollow"><img src="https://themicrosaasdir.com/badge/undirect.svg" alt="Featured on TheMicroSaaSDir" width="182" height="46"></a><a href="https://thesaasdir.com/product/undirect?ref=badge" rel="sponsored nofollow"><img src="https://thesaasdir.com/badge/undirect.svg" alt="Featured on TheSaaSDir" width="182" height="46"></a><a href="https://letslaunch.today/product/undirect" target="_blank" rel="sponsored nofollow"><img src="https://letslaunch.today/badge/undirect.svg" alt="Undirect on LetsLaunch" width="250" height="54" /></a><a href="https://toolcurio.com" target="_blank" rel="sponsored nofollow"><img src="https://toolcurio.com/badge-light.png" alt="Featured on Toolcurio" width="200" height="54" /></a><a href="https://postmake.io" target="_blank" rel="noopener sponsored nofollow"><img src="https://postmake.io/postmake_badge_light.png" alt="Featured on the Postmake directory" width="606" height="192" /></a><a href="https://hotools.com/" title="HoTools - Online Tools Directory" rel="sponsored nofollow">HoTools</a><a href="https://webspot.app" target="_blank" rel="noopener noreferrer sponsored nofollow"><img src="https://webspot.app/featured-light.svg" alt="Featured on Webspot" width="152" height="44" /></a><a href="https://gets.tools" target="_blank" rel="noopener noreferrer sponsored nofollow"><img src="https://gets.tools/badge/badge_light.svg" alt="Featured on Gets.Tools" width="125" height="44" /></a><a href="https://www.productlaunchify.com/projects/undirect" target="_blank" rel="noopener noreferrer sponsored nofollow" title="Featured on Product Launchify"><img src="https://www.productlaunchify.com/images/badges/powered-by-light.svg" alt="Featured on Product Launchify" width="231" height="55" /></a><a href="https://www.pavelaunch.com/p/42f33d22-a1b0-478a-82b2-39e0d996b3c6" target="_blank" rel="noopener sponsored nofollow"><img src="https://www.pavelaunch.com/api/embed?type=featured&amp;theme=light" alt="On PaveLaunch" width="200" height="54" /></a>'
          '</div></div>')


# Tap Trap, the one-minute game at /game/ (static, English only; web/game/).
GAME_LINK = "Tap Trap, a one-minute game"


def footer(loc, t, en_links=False, badges=False):
    more = "".join(f'<li><a href="/{s}" hreflang="en" lang="en">{en_pages.LABEL[s]}</a></li>\n' for s in en_pages.SLUGS) if en_links else ""
    tt = TRAP_T.get(loc.code)
    if tt:
        more += f'<li><a href="{loc.href("what-is/")}">{esc(tt["index_link"])}</a></li>\n'
    if en_links and tt:
        more += (f'<li><a href="/tap-test/" hreflang="en" lang="en">{esc(trap_pages.EN["tap_link"])}</a></li>\n'
                 f'<li><a href="/log/" hreflang="en" lang="en">{esc(trap_pages.EN["log_link"])}</a></li>\n')
    if en_links:
        more += f'<li><a href="/game/" hreflang="en" lang="en">{esc(GAME_LINK)}</a></li>\n'

    return lazy(f"""<footer class="site-footer">
<ul class="footer-links">
<li><a href="{loc.href()}">Undirect</a></li>
<li><a href="{loc.href('support/')}">{esc(t['nav_support'])}</a></li>
<li><a href="{loc.href('privacy/')}">{esc(t['nav_privacy'])}</a></li>
<li><a href="{EULA_URL}" rel="noopener">{esc(t['f_terms'])}</a></li>
<li><a href="{SOURCE_URL}" rel="noopener">{esc(t['f_source'])}</a></li>
{more}</ul>
<p class="copyright">&copy; 2026 Kenneth Fang</p>
{DIRECTORY_STRIP if badges else ""}
</footer>""")


def document(loc, locales, t, page, title, description, ld, body, extra_head="", en_only=False):
    dir_attr = ' dir="rtl"' if loc.rtl else ""
    lang = "en" if en_only else loc.lang_attr
    return f"""<!doctype html>
<html lang="{lang}"{dir_attr}>
{head(loc, locales, t, page, title, description, ld, extra_head, en_only)}
<body>
{nav(loc, locales, t, page, "" if en_only else None)}
<main id="main">
{body}
</main>
{footer(loc, t, en_links=loc.is_root, badges=page == "" and not en_only)}
</body>
</html>
"""


def breadcrumb(loc, t, page, label):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Undirect", "item": loc.canonical_url()},
        {"@type": "ListItem", "position": 2, "name": label, "item": loc.canonical_url(page)}]}


def person():
    return {"@type": "Person", "name": "Kenneth Fang", "url": "https://matsuokengo.com"}


def live_price():
    """The US App Store price, read at build time so the structured data never goes stale."""
    import urllib.request
    try:
        with urllib.request.urlopen("https://itunes.apple.com/lookup?id=6810513194&country=us", timeout=15) as r:
            result = json.load(r)["results"][0]
        return f'{result["price"]:.2f}', result["currency"]
    except Exception as e:  # offline build: leave the offer out instead of guessing a price
        print(f"WARNING: no live price ({e}); structured data ships without an offer")
        return None, None


PRICE = live_price()


def pains_html(t):
    """The problems buyers name on Reddit and in rivals' reviews, as plain headings in their words, each with
    what Undirect does about it (docs/research/undirect-voice-of-customer.md). A language
    without these strings shows no section."""
    if "pains_h" not in t:
        return ""
    items = "\n".join(f'<li><h3>{esc(t[f"pain{i}_q"])}</h3><p>{esc(t[f"pain{i}_a"])}</p></li>'
                      for i in range(1, 10) if f"pain{i}_q" in t)
    return f"""<section class="section"><div class="wrap">
<h2>{esc(t['pains_h'])}</h2>
<ul class="pains">
{items}
</ul>
</div></section>

"""


# The ring of indie Safari extensions that do not overlap (ASG282 idea 21). Off until the owner's
# go, when the emails to these makers are sent; English home only.
RING_LIVE = False
RING = [
    ("Wipr 2", "https://kaylees.site/wipr2.html", "Blocks ads, trackers and cookie warnings. By Kaylee Calderolla."),
    ("Noir", "https://getnoir.app/", "A dark mode for every website. By Jeffrey Kuiken."),
    ("Vinegar", "https://andadinosaur.com/launch-vinegar", "Swaps the YouTube player for a plain video player. By Zhenyi Tan."),
    ("Hush", "https://oblador.github.io/hush/", "Hides cookie banners and nags. Free and open source. By Joel Arvidsson."),
    ("Amplosion", "https://amplosion.app/", "Sends AMP links to the real page. By Christian Selig."),
    ("Sink It", "https://gosinkit.com/", "Cleans up Reddit\u2019s website in Safari. Free. By Sid."),
]


def ring_section():
    if not RING_LIVE:
        return ""
    rows = "".join(f'<li><a href="{esc(u)}" rel="noopener">{esc(n)}</a><span>{esc(d)}</span></li>' for n, u, d in RING)
    return ('<section class="section ring"><div class="wrap"><div class="ring-inner">'
            '<h2>Other indie Safari extensions I use</h2>'
            '<p>Undirect does one job. These do the others, and each comes from an independent maker.</p>'
            f'<ul>{rows}</ul></div></div></section>\n')


def film_player(title):
    return (f'<div class="film"><video controls playsinline preload="none" poster="{FILM_POSTER}" '
            f'width="1280" height="720" aria-label="{esc(title)}">'
            f'<source src="{FILM_SOURCE}" type="video/mp4"></video></div>')


def home_page(loc, locales, s, t):
    ld_store = store_url("web-schema")
    title = f"{s['name']} | {s['subtitle']}"
    description = t.get("meta_home", s["promo"])
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": BASE + "/#site", "name": "Undirect",
         # Without alternates Google is unsure of the name and shows the parent "matsuokengo.com".
         "alternateName": ["Undirect - Tab & Popup Blocker", "undirect.matsuokengo.com"],
         "url": BASE + "/", "inLanguage": loc.code},
        # MobileApplication, a named icon file and screenshots, so a search or AI image lookup
        # ties the app to its own icon instead of another shield-shaped blocker's.
        {"@type": "MobileApplication", "@id": BASE + "/#app", "name": s["name"],
         "alternateName": "Undirect", "applicationCategory": "UtilitiesApplication",
         "applicationSubCategory": "Safari extension",
         "operatingSystem": "iOS, iPadOS, macOS", "description": description, "inLanguage": loc.code,
         "url": loc.canonical_url(),
         "image": {"@type": "ImageObject", "url": BASE + "/undirect-app-icon.png", "width": 512, "height": 512,
                   "caption": "Undirect app icon"},
         "screenshot": [BASE + "/img/iphone-popup-540.webp", BASE + "/img/mac-app-800.webp"],
         "sameAs": ["https://apps.apple.com/app/id6810513194", SOURCE_URL],
         "downloadUrl": ld_store, "installUrl": ld_store,
         "author": person(), **({"offers": {"@type": "Offer", "price": PRICE[0], "priceCurrency": PRICE[1]}} if PRICE[0] else {})},
    ]}
    cta = badge_html(loc, t["cta_get"], "")
    cta_text = f'<a class="text-link" href="{esc(store_url(page_campaign("")))}" rel="noopener">{esc(t["cta_get"])}</a>'
    feats = "\n".join(
        f'<li><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[icon]}</svg><h3>{esc(s[f"feat{i}_t"])}</h3><p>{esc(s[f"feat{i}_b"])}</p></li>'
        for i, (icon, _, _) in enumerate(FEATURES, 1))
    english_home = loc.code.startswith("en-")
    watch_link = f'<p><a href="/{WATCH_PAGE}">Watch with a scene description</a></p>' if english_home else ""
    guide_links = (
        '<p>See how to <a href="/stop-safari-redirects/">stop Safari redirects</a> or '
        '<a href="/safari-popups-still-open/">fix pop-ups that still open</a>.</p>\n'
        if english_home else ""
    )
    body = f"""<section class="hero"><div class="wrap">
<div>
<p class="eyebrow">{esc(s['subtitle'])}</p>
<h1>{esc(t.get('home_h1', s['h1']))}</h1>
<p class="lead">{esc(s['promo'])}</p>
<div class="cta-row">{cta}<a class="btn btn-quiet" href="/demo/" hreflang="en">{esc(t['nav_demo'])}</a></div>
<p class="cta-note">{esc(t['devices_line'])}</p>
</div>
<div class="hero-shot">{picture("iphone-popup", (360, 540, 660), 660, 1434, esc(t['alt_phone']), "(max-width: 860px) 300px, 340px", lcp=True)}</div>
</div></section>

{pains_html(t)}<section class="section sunken"><div class="wrap"><div class="problem">
<p>{esc(s['problem1'])}</p>
<p>{esc(s['problem2'])}</p>
{guide_links}</div></div></section>

<section class="section"><div class="wrap">
<h2>{esc(t['video_title'])}</h2>
{film_player(t['video_title'])}
{watch_link}
</div></section>

<section class="section sunken"><div class="wrap">
<ul class="features">
{feats}
</ul>
</div></section>

<section class="section"><div class="wrap split">
<div>
<h2>{esc(t['dest_title'])}</h2>
<p>{esc(s['dest1'])}</p>
<p>{esc(s['dest2'])}</p>
</div>
{picture("mac-app", (560, 800, 1100), 1100, 1071, esc(t['alt_mac']), "(max-width: 860px) calc(100vw - 40px), 540px")}
</div></section>

<section class="section sunken"><div class="wrap">
<h2>{esc(t['demo_title'])}</h2>
<p>{esc(t['demo_text'])}</p>
<a class="text-link" href="/demo/" hreflang="en">{esc(t['demo_link'])}</a>
</div></section>

{ring_section() if loc.is_root else ""}<section class="section private"><div class="wrap">
<h2>{esc(s['private_h'])}</h2>
<p>{esc(s['private'])}</p>
<a class="text-link" href="{loc.href('privacy/')}">{esc(t['text_link_privacy'])}</a>
</div></section>

<section class="section sunken cta-band"><div class="wrap">
<h2>{esc(s['req_h'])}</h2>
<p>{esc(s['req'])} <a href="{loc.canonical_url('support/').removeprefix(BASE)}#setup">{esc(t['q2'])}</a></p>
<div class="cta-row">{cta_text}</div>
</div></section>"""
    return document(loc, locales, t, "", title, description, ld, body)


def email_link(text):
    return esc(text).replace("{email}", f'<a href="mailto:{EMAIL}">{EMAIL}</a>')


def support_page(loc, locales, s, t):
    title = f"{t['nav_support']} - {s['subtitle']} | Undirect"
    qa = [(t[f"q{i}"], t[f"a{i}"]) for i in range(1, 30) if f"q{i}" in t]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "inLanguage": loc.code, "url": loc.canonical_url("support/"),
         "dateModified": PAGE_MODIFIED["support/"], "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qa]},
        breadcrumb(loc, t, "support/", t["nav_support"]),
    ]}
    faq = "\n".join(f'<details><summary>{esc(q)}</summary><div class="answer"><p>{esc(a)}</p></div></details>' for q, a in qa)
    body = f"""<div class="page">
<div class="page-head"><h1>{esc(t['nav_support'])}</h1><p>{esc(t['support_sub'])}</p></div>
<div class="prose">
<section><h2>{esc(t['s_contact_h'])}</h2>
<p>{email_link(t['s_contact'])}</p>
<p>{esc(t['s_report'])}</p></section>
<section id="setup"><h2>{esc(t['s_common_h'])}</h2>
<div class="faq">
{faq}
</div></section>
</div>
</div>"""
    return document(loc, locales, t, "support/", title, t["meta_support"], ld, body)


def privacy_page(loc, locales, s, t):
    title = f"{t['nav_privacy']} - {s['subtitle']} | Undirect"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": title, "url": loc.canonical_url("privacy/"), "inLanguage": loc.code,
         "isPartOf": {"@id": BASE + "/#site"}, "dateModified": PAGE_MODIFIED["privacy/"]},
        breadcrumb(loc, t, "privacy/", t["nav_privacy"]),
    ]}
    secs = "\n".join(
        f'<section><h2>{esc(t[f"p{i}_h"])}</h2><p>{email_link(t[f"p{i}"]) if i == 6 else esc(t[f"p{i}"])}</p></section>'
        for i in range(1, 7))
    body = f"""<div class="page">
<div class="page-head"><h1>{esc(t['nav_privacy'])}</h1><p>{esc(t['privacy_effective'])}</p></div>
<div class="prose">
<p class="summary">{esc(s['private'])}</p>
{secs}
</div>
</div>"""
    return document(loc, locales, t, "privacy/", title, t["meta_privacy"], ld, body)


def english_page(slug, loc, locales, t):
    """One of en_pages: English only, hreflang "en" and x-default, breadcrumb in the JSON-LD."""
    price = f"${PRICE[0]}" if PRICE[0] and PRICE[1] == "USD" else None
    meta = en_pages.PAGES[slug]
    pg = meta["build"](price, badge_html(loc, t["cta_get"], slug))
    title = f"{pg['title']} | Undirect"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": pg["title"], "description": pg["description"], "url": loc.url(slug), "inLanguage": "en",
         "isPartOf": {"@id": BASE + "/#site"}, "author": person(),
         "datePublished": meta["published"], "dateModified": meta["modified"]},
        breadcrumb(loc, t, slug, en_pages.LABEL[slug]),
    ]}
    wide = " page-wide" if pg.get("wide") else ""
    changed = datetime.date.fromisoformat(meta["modified"])
    body = f"""<div class="page{wide}">
<div class="page-head"><h1>{esc(pg['h1'])}</h1><p>{esc(pg['sub'])}</p>
<p class="byline">Updated <time datetime="{changed.isoformat()}">{changed.day} {changed:%B %Y}</time> by Kenneth Fang, who makes Undirect</p></div>
<div class="prose">
{pg['body']}
</div>
</div>"""
    # style.css has no rule for a heading inside an article or for the byline; these pages are the only ones with either.
    style = "<style>.prose h3{font-size:18px;line-height:1.3;margin:18px 0 6px}.page-head .byline{font-size:15px}</style>\n"
    return document(loc, locales, t, slug, title, pg["description"], ld, body, extra_head=style, en_only=True)


def watch_page(loc, locales, t):
    title = "See how Undirect stops unwanted Safari tabs"
    description = ("Watch a Safari page open an unwanted tab, then see how to guard that site "
                   "and choose which destinations to allow or block.")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "VideoObject", "name": title, "description": description, "url": loc.url(WATCH_PAGE),
         "inLanguage": "en", "uploadDate": "2026-10-03T15:45:25Z", "duration": "PT45S",
         "thumbnailUrl": BASE + FILM_POSTER, "contentUrl": BASE + FILM_SOURCE},
        breadcrumb(loc, t, WATCH_PAGE, "Video walkthrough"),
    ]}
    body = f"""<div class="page page-wide">
<header class="page-head"><h1>{title}</h1></header>
{film_player(title)}
<div class="prose"><section>
<p>{description}</p>
<p><a href="/stop-safari-redirects/">Stop Safari redirects</a></p>
</section>
<section aria-labelledby="scene-description">
<h2 id="scene-description">What happens in the video</h2>
<ul>
<li><strong>0:00</strong> Two iPhones show what can happen when a page takes your tap. One opens an unwanted page and the other shows a fake update.</li>
<li><strong>0:09</strong> The viewer returns to the video page and opens Undirect from Safari’s controls.</li>
<li><strong>0:16</strong> With the site guarded, tapping Play keeps Safari on the video page.</li>
<li><strong>0:24</strong> Undirect shows a destination the page tried to open. The viewer can allow or block it.</li>
<li><strong>0:30</strong> On iPad, Undirect lists the rules that apply everywhere.</li>
<li><strong>0:35</strong> On Mac, the viewer opens the site’s rules and can stop guarding it.</li>
</ul>
</section></div></div>"""
    return document(loc, locales, t, WATCH_PAGE, title, description, ld, body, en_only=True)


TRAP_T = {}          # site language code -> trap_pages strings, for the languages that have them
TRAP_ENTRIES = []
TRAP_DAYS = []


def calm_page(e, loc, locales, t, tt):
    page = trap_pages.page_path(e)
    title = f"{trap_pages.calm_title(e, tt, loc.code)} | Undirect"
    if e.get("next_alert"):
        e = {**e, "next_alert": {**e["next_alert"], "href": loc.href(f"what-is/{e['next_alert']['slug']}/")}}
    directory = loc.href("what-is/")
    links = {"log": "/log/", "recovery": f"{directory}#recovery", "prevention": f"{directory}#prevention"}
    next_reports = {entry["host"]: loc.canonical_url(trap_pages.page_path(entry)).removeprefix(BASE)
                    for entry in TRAP_ENTRIES if entry["type"] == "address" and entry["host"] in e["next"]}
    body = trap_pages.calm_body(e, tt, loc.code, links, next_reports)
    ld = trap_pages.calm_ld(e, tt, loc.canonical_url(page), loc.code, person())
    ld["@graph"].append(breadcrumb(loc, t, page, trap_pages.calm_title(e, tt, loc.code)))
    return document(loc, locales, t, page, title, trap_pages.calm_description(e, tt), ld, body,
                    extra_head=trap_pages.CALM_CSS)


def calm_index(loc, locales, t, tt):
    page = "what-is/"
    price = f"${PRICE[0]}" if PRICE[0] and PRICE[1] == "USD" else "$1.99"
    badge = badge_html(loc, t["cta_get"], "what-is")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": tt["index_h1"], "description": tt["index_sub"], "url": loc.canonical_url(page), "inLanguage": loc.code},
        breadcrumb(loc, t, page, tt["index_h1"])]}
    return document(loc, locales, t, page, tt["index_title"], tt["index_description"], ld,
                    trap_pages.index_body(TRAP_ENTRIES, tt, loc.href, loc.code, badge, price), extra_head=trap_pages.CALM_CSS)


def tap_test_page(loc, locales, t, tt):
    page = "tap-test/"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebApplication", "name": tt["tap_h1"], "description": tt["tap_description"], "url": loc.canonical_url(page),
         "applicationCategory": "UtilitiesApplication", "operatingSystem": "iOS, iPadOS, macOS",
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": person(), "inLanguage": "en"},
        breadcrumb(loc, t, page, tt["tap_h1"])]}
    body = trap_pages.tap_test_body(tt, standin_host="taptest-t1.pages.dev (each trap has a site of its own)")
    return document(loc, locales, t, page, tt["tap_title"], tt["tap_description"], ld, body,
                    extra_head=trap_pages.TAP_CSS, en_only=True)


def log_page(loc, locales, t, tt):
    page = "log/"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Dataset", "name": tt["log_h1"], "description": tt["log_description"], "url": loc.canonical_url(page),
         "creator": person(), "license": "https://creativecommons.org/licenses/by/4.0/",
         "distribution": [{"@type": "DataDownload", "encodingFormat": "application/json", "contentUrl": f"{BASE}/log/log.json"},
                          {"@type": "DataDownload", "encodingFormat": "application/rss+xml", "contentUrl": f"{BASE}/log/feed.xml"}]},
        breadcrumb(loc, t, page, tt["log_h1"])]}
    if TRAP_DAYS:
        # The live log gains new entries between site builds.
        ld["@graph"][0]["temporalCoverage"] = f"{TRAP_DAYS[0]['date']}/.."
    by_host = {e["host"]: e for e in TRAP_ENTRIES if e["type"] == "address"}
    by_words = {e["words"]: e for e in TRAP_ENTRIES if e["type"] == "alert"}
    def calm_href(key):
        e = by_words.get(key) or by_host.get(key)
        return loc.href(trap_pages.page_path(e)) if e else None
    feed = '<link rel="alternate" type="application/rss+xml" title="Daily redirect log" href="/log/feed.xml">\n'
    return document(loc, locales, t, page, tt["log_title"], tt["log_description"], ld, trap_pages.log_body(TRAP_DAYS, tt, calm_href),
                    extra_head=feed + trap_pages.LOG_CSS, en_only=True)


def write_trap_pages(out, locales, all_t):
    """The Tap Test, the log with its feed and data, and the calm pages in every language that has their words."""
    root = locales_by_code[ROOT_CODE]
    tt_root = {**TRAP_T[ROOT_CODE], **trap_pages.EN}
    n = 0
    for rel, html_ in (("tap-test/index.html", tap_test_page(root, locales, all_t[ROOT_CODE], tt_root)),
                       ("log/index.html", log_page(root, locales, all_t[ROOT_CODE], tt_root))):
        (out / rel).parent.mkdir(parents=True, exist_ok=True)
        (out / rel).write_text(html_, encoding="utf-8")
        n += 1
    # The trap pages' words, from the same file as the front page's.
    words = {k: v for k, v in trap_pages.EN.items() if k.startswith("tap_")}
    (out / "demo" / "tap" / "words.js").write_text("// Written by web/_generator/generate.py from trap_strings/en-only.json.\nwindow.TAP_WORDS = "
                                                   + json.dumps(words, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    calm = [l for l in locales if l.code in TRAP_T]
    for l in calm:
        base = out / l.path if l.path else out
        (base / "what-is").mkdir(parents=True, exist_ok=True)
        (base / "what-is" / "index.html").write_text(calm_index(l, calm, all_t[l.code], TRAP_T[l.code]), encoding="utf-8")
        n += 1
        for e in TRAP_ENTRIES:
            dest = base / trap_pages.page_path(e) / "index.html"
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(calm_page(e, l, calm, all_t[l.code], TRAP_T[l.code]), encoding="utf-8")
            n += 1
    return n


# ------------------------------------------------------------------ extras

def not_found_page(locales, all_t):
    """404.html: English by default, switched to the visitor's language by site.js."""
    root = locales_by_code[ROOT_CODE]
    t = all_t[ROOT_CODE]
    data = {l.path or "root": {"title": all_t[l.code]["nf_title"], "text": all_t[l.code]["nf_text"],
                               "link": all_t[l.code]["nf_link"], "home": l.href(), "rtl": l.rtl, "lang": l.code}
            for l in locales}
    return f"""<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(t['nf_title'])} | Undirect</title>
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="{THEME['light']}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="{THEME['dark']}" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/icon.png" type="image/png" sizes="180x180">
<style>{INLINE_CSS}</style>
<script id="nf-data" type="application/json">{json.dumps(data, ensure_ascii=False, separators=(',', ':'))}</script>
<script src="/site.js" defer data-404="1"></script>
{CF_BEACON}
</head>
<body>
<main id="main" class="notfound wrap">
<h1 id="nf-title">{esc(t['nf_title'])}</h1>
<p id="nf-text">{esc(t['nf_text'])}</p>
<a class="btn" id="nf-link" href="/">{esc(t['nf_link'])}</a>
</main>
</body>
</html>
"""


def sitemap(locales):
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for page in PAGES:
        for l in locales:
            if l.url(page) != l.canonical_url(page):
                continue
            out.append("<url>")
            out.append(f"<loc>{l.url(page)}</loc>")
            if page in PAGE_MODIFIED:
                out.append(f"<lastmod>{PAGE_MODIFIED[page]}</lastmod>")
            for a in locales:
                out.append(f'<xhtml:link rel="alternate" hreflang="{a.hreflang}" href="{a.url(page)}"/>')
            out.append(f'<xhtml:link rel="alternate" hreflang="x-default" href="{locales_by_code[ROOT_CODE].url(page)}"/>')
            out.append("</url>")
    english_pages = ["demo/", "game/", "parents/", WATCH_PAGE]
    calm = [l for l in locales if l.code in TRAP_T]
    for page, modified in [("what-is/", None)] + [(trap_pages.page_path(e), e["modified"]) for e in TRAP_ENTRIES]:
        for l in calm:
            if l.url(page) != l.canonical_url(page):
                continue
            out.append(f"<url><loc>{l.url(page)}</loc>")
            if modified:
                out.append(f"<lastmod>{modified}</lastmod>")
            for a in calm:
                out.append(f'<xhtml:link rel="alternate" hreflang="{a.hreflang}" href="{a.url(page)}"/>')
            out.append(f'<xhtml:link rel="alternate" hreflang="x-default" href="{locales_by_code[ROOT_CODE].url(page)}"/>')
            out.append("</url>")
    if TRAP_T:
        english_pages.extend(("tap-test/", "log/"))
    for slug in english_pages:
        out.append(f"<url><loc>{BASE}/{slug}</loc>")
        out.append(f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}/{slug}"/>')
        out.append(f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/{slug}"/>')
        out.append("</url>")
    for slug, article in en_pages.PAGES.items():
        out.append(f"<url><loc>{BASE}/{slug}</loc><lastmod>{article['modified']}</lastmod>")
        out.append(f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}/{slug}"/>')
        out.append(f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/{slug}"/>')
        out.append("</url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def site_js(locales):
    langs = {l.path or "root": l.code for l in locales}
    routing = (HERE / "site.js.tpl").read_text(encoding="utf-8").replace("/*LANGS*/{}", json.dumps(langs, separators=(",", ":")))
    return (HERE / "store-source.js").read_text(encoding="utf-8") + "\n" + routing


def write_ai_files(out, locales):
    """llms.txt, llms-full.txt, robots.txt, the .well-known files and a markdown copy of each English page (ai_files.py)."""
    store = load(REPO / "Support/i18n/store/en-US.json")
    fx = ai_facts.facts(BASE, store, PRICE, store_url("llms"), SOURCE_URL, EMAIL, len(locales),
                        datetime.date.today().isoformat())
    # Every English article gets a markdown copy and an llms.txt line, including ones ai_facts.py does not name.
    listed = {rel for _, _, rel in fx["pages"]}
    fx["pages"] += [(p["label"], p["note"], slug) for slug, p in en_pages.PAGES.items() if slug not in listed]
    ai_files.write(out, BASE, fx, lambda rel: (out / rel / "index.html", f"{BASE}/{rel}"))


locales_by_code = {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--output-dir", default=subprocess.check_output(["bash", str(REPO / "build-dir.sh")], text=True).strip() + "/site")
    ap.add_argument("--check", action="store_true", help="validate strings only, write nothing")
    indexnow_phase = ap.add_mutually_exclusive_group()
    indexnow_phase.add_argument("--prepare-indexnow", action="store_true", help="prepare changed sitemap URLs for deployment")
    indexnow_phase.add_argument("--indexnow", action="store_true", help="send the prepared URLs after deployment")
    args = ap.parse_args()
    out = Path(args.output_dir).resolve()
    if args.prepare_indexnow:
        indexnow.prepare(BASE, out, out.parent / "indexnow-plan.json")
        return
    if args.indexnow:
        indexnow.notify(BASE, INDEXNOW_KEY, out.parent / "indexnow-plan.json")
        return

    locales = [Locale(e) for e in load(HERE / "locales.json")]
    locales_by_code.update({l.code: l for l in locales})
    app_catalog = load(REPO / "App/Localizable.xcstrings")["strings"]
    en_keys = set(load_site_strings(ROOT_CODE))

    all_s, all_t, problems = {}, {}, []
    for l in locales:
        all_s[l.code] = build_strings(l, app_catalog)
        t = load_site_strings(l.code)
        miss, extra = en_keys - set(t), set(t) - en_keys - {"meta_home"}
        if miss or extra:
            problems.append(f"{l.code}: missing {sorted(miss)} extra {sorted(extra)}")
        for k, v in t.items():
            if k == "meta_home" and not v.strip():
                problems.append(f"{l.code}.{k}: empty description")
            if "—" in v or "–" in v or "·" in v:
                problems.append(f"{l.code}.{k}: em dash, en dash or middot")
            if k in ("p6", "s_contact") and "{email}" not in v:
                problems.append(f"{l.code}.{k}: no {{email}}")
        all_t[l.code] = t
    trap_keys = set(trap_pages.load_strings(ROOT_CODE) or {})
    for l in locales:
        tt = trap_pages.load_strings(l.code)
        if tt is None:
            continue
        miss, extra = trap_keys - set(tt), set(tt) - trap_keys
        if miss or extra:
            problems.append(f"trap_strings/{l.code}: missing {sorted(miss)} extra {sorted(extra)}")
        for k, v in tt.items():
            if "—" in v or "–" in v or "·" in v:
                problems.append(f"trap_strings/{l.code}.{k}: em dash, en dash or middot")
        TRAP_T[l.code] = tt
    TRAP_DAYS.extend(trap_pages.days())
    TRAP_ENTRIES.extend(trap_pages.entries())
    if problems:
        print("\n".join(problems))
        sys.exit(1)
    if args.check:
        print(f"{len(locales)} locales ok")
        return

    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(WEB, out, ignore=shutil.ignore_patterns("_generator", ".DS_Store", "CNAME.bak", "deploy.sh"))
    # Old hand-written pages are replaced by generated ones.
    for stale in ("index.html", "support", "privacy"):
        p = out / stale
        if p.is_file():
            p.unlink()
        elif p.is_dir():
            shutil.rmtree(p)

    n = 0
    for l in locales:
        for page, fn in (("", home_page), ("support/", support_page), ("privacy/", privacy_page)):
            dest = out / l.path / page / "index.html" if l.path else out / page / "index.html"
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(fn(l, locales, all_s[l.code], all_t[l.code]), encoding="utf-8")
            n += 1
    root = locales_by_code[ROOT_CODE]
    watch = out / WATCH_PAGE
    watch.mkdir(parents=True, exist_ok=True)
    (watch / "index.html").write_text(watch_page(root, locales, all_t[ROOT_CODE]), encoding="utf-8")
    n += 1
    for slug in en_pages.SLUGS:
        dest = out / slug / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(english_page(slug, root, locales, all_t[ROOT_CODE]), encoding="utf-8")
        n += 1
    if TRAP_T:
        n += write_trap_pages(out, locales, all_t)
    (out / f"{INDEXNOW_KEY}.txt").write_text(INDEXNOW_KEY, encoding="utf-8")
    (out / "img" / "badges").mkdir(parents=True, exist_ok=True)
    for code in sorted(set(BADGES.values())):
        shutil.copy(HERE / "badges" / f"{code}.svg", out / "img" / "badges" / f"{code}.svg")
    (out / "404.html").write_text(not_found_page(locales, all_t), encoding="utf-8")
    (out / "sitemap.xml").write_text(sitemap(locales), encoding="utf-8")
    (out / "site.js").write_text(site_js(locales), encoding="utf-8")
    (out / "site.webmanifest").write_text(json.dumps({
        "name": "Undirect", "short_name": "Undirect", "start_url": "/", "display": "browser",
        "background_color": THEME["dark"], "theme_color": THEME["dark"],
        "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"},
                  {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=1) + "\n", encoding="utf-8")
    write_ai_files(out, locales)
    print(f"{len(locales)} languages, {n} pages -> {out}")


if __name__ == "__main__":
    main()
