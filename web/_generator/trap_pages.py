"""The public trap pages: the Tap Test's front page, the daily tap log with its feed, and one
calm page per fake alert and ad address the probe has caught.

Sources, all in this folder:
  log/<date>.json     one file per day, written by probe/probe.mjs on the Tap log workflow
  scams.json          ad addresses kept by hand, with what the 2026-11-23 probe runs saw
                      (docs/research/real-trap-sites.md)
  trap_strings/<code>.json   every word these pages show, one file per site language

A calm page exists for every address in scams.json and for every fake alert's words the log
holds; nothing is written by hand per page. Pages name the trick, the scam text and the
destination, never the publisher whose page carried it: the probe never records one.
"""

import datetime
import hashlib
import html
import json
import re
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOG_DIR = HERE / "log"
STRINGS = HERE / "trap_strings"
KINDS = {"news": "kind_news", "recipe": "kind_recipe", "comic": "kind_comic", "film": "kind_film",
         "app download": "kind_apps", "file host": "kind_files"}
TRICKS = ["no_tap", "tap_new_tab", "tap_same_tab", "link_swap", "back", "tab_under"]


def esc(s):
    return html.escape(s, quote=True)


def fill(template, **values):
    """A string with its {placeholders} filled; every value is escaped here, once."""
    return re.sub(r"\{(\w+)\}", lambda m: esc(str(values[m.group(1)])) if m.group(1) in values else m.group(0), esc(template).replace("&#x27;", "'"))


def plain(template, **values):
    return re.sub(r"\{(\w+)\}", lambda m: str(values.get(m.group(1), m.group(0))), template)


def load_strings(code):
    """The calm pages' words in one site language; None when that language has none yet."""
    p = STRINGS / f"{code}.json"
    if not p.exists():
        return None
    d = json.loads(p.read_text(encoding="utf-8"))
    parent = d.pop("_inherit", None)
    if parent:
        base = load_strings(parent)
        if base is None:
            return None
        base.update(d)
        return base
    return d


# The Tap Test's and the log's words: those pages are English only, like /demo/.
EN = json.loads((STRINGS / "en-only.json").read_text(encoding="utf-8")) if (STRINGS / "en-only.json").exists() else {}


def days():
    """Every logged day, oldest first."""
    out = []
    for f in sorted(LOG_DIR.glob("*.json")):
        out.append(json.loads(f.read_text(encoding="utf-8")))
    return out


def slugify(text):
    """A URL slug from a host or from an alert's words; words in a script with no Latin letters
    get a short hash so the address stays stable."""
    ascii_ = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    words = re.findall(r"[a-z0-9]+", ascii_)
    if len(" ".join(words)) < max(6, len(text) // 3):
        return "alert-" + hashlib.sha1(text.encode()).hexdigest()[:10]
    return "-".join(words)[:70].strip("-")


def entries():
    """Every calm page: the addresses in scams.json and every fake alert's words in the log,
    each with every sighting the log and scams.json hold."""
    scams = json.loads((HERE / "scams.json").read_text(encoding="utf-8"))
    by_slug = {}
    for s in scams:
        slug = slugify(s["host"])
        by_slug[slug] = {"type": "address", "slug": slug, "host": s["host"], "words": None,
                         "fills_back": s.get("fills_back", False), "seen": [dict(x) for x in s.get("seen", [])]}
    hosts = {e["host"]: e for e in by_slug.values()}
    for day in days():
        for r in day["rows"]:
            sighting = {"date": day["date"], "kind": r["kind"], "trick": r["trick"], "next": r.get("next", [])}
            if r.get("host") in hosts:
                hosts[r["host"]]["seen"].append(sighting)
            for n in r.get("next", []):
                if n in hosts:
                    hosts[n]["seen"].append({**sighting, "via": r.get("host"), "next": []})
            if r.get("words"):
                slug = slugify(r["words"])
                e = by_slug.setdefault(slug, {"type": "alert", "slug": slug, "host": r.get("host"), "words": r["words"], "seen": []})
                e["seen"].append(sighting)
        for h in day.get("hops", []):
            if not h.get("loaded"):
                continue
            if h["host"] in hosts:
                hosts[h["host"]].setdefault("hops", []).append({"date": day["date"], "next": h.get("next", []), "words": h.get("words"), "fillsBack": h.get("fillsBack")})
            if h.get("words"):
                slug = slugify(h["words"])
                e = by_slug.setdefault(slug, {"type": "alert", "slug": slug, "host": (h.get("next") or [h["host"]])[-1], "words": h["words"], "seen": []})
                e["seen"].append({"date": day["date"], "kind": None, "trick": None, "next": h.get("next", []), "via": h["host"]})
    for e in by_slug.values():
        dates = sorted({x["date"] for x in e["seen"]} | {x["date"] for x in e.get("hops", [])})
        e["first"], e["last"], e["days"] = dates[0], dates[-1], len(dates)
        e["kinds"] = sorted({x["kind"] for x in e["seen"] if x.get("kind")})
        e["tricks"] = [t for t in TRICKS if any(x.get("trick") == t for x in e["seen"])]
        nxt = []
        for x in e["seen"] + e.get("hops", []):
            for n in x.get("next", []):
                if n != e["host"] and n not in nxt:
                    nxt.append(n)
        e["next"] = nxt[:6]
        # Where it went straight after, the last time anything was seen going on from it.
        dated = sorted((x for x in e["seen"] + e.get("hops", []) if x.get("next")), key=lambda x: x["date"])
        e["next_last"] = dated[-1]["next"][0] if dated else None
        e["words_seen"] = [w for w in dict.fromkeys(x.get("words") for x in e.get("hops", [])) if w]
        e["fills_back"] = e.get("fills_back") or any(x.get("fillsBack") for x in e.get("hops", [])) or "back" in e["tricks"] and e["type"] == "address" and any(x.get("trick") == "back" and not x.get("via") for x in e["seen"])
    alerts = [e for e in by_slug.values() if e["type"] == "alert"]
    for e in by_slug.values():
        if e["type"] != "address":
            continue
        for al in alerts:
            if al["host"] in e["next"] or any(x.get("via") == e["host"] for x in al["seen"]):
                e["next_alert"] = {"slug": al["slug"], "words": al["words"]}
                break
    return sorted(by_slug.values(), key=lambda e: (e["type"] != "alert", e["slug"]))


# ------------------------------------------------------------------ calm pages

TRICKS_ORDER = ["tap_new_tab", "link_swap", "no_tap", "back", "tap_same_tab", "tab_under"]


def plural_category(code, n):
    """CLDR's cardinal plural category for a whole number, for the site's languages."""
    lang = code.split("-")[0]
    m10, m100 = n % 10, n % 100
    if lang in ("ja", "ko", "zh", "th", "vi", "id", "ms"):
        return "other"
    if lang in ("fr", "hi", "bn", "gu", "kn", "mr", "pa", "fa") or code == "pt-BR":
        return "one" if n in (0, 1) else "other"
    if lang in ("ru", "uk"):
        return "one" if m10 == 1 and m100 != 11 else "few" if 2 <= m10 <= 4 and not 12 <= m100 <= 14 else "many"
    if lang == "pl":
        return "one" if n == 1 else "few" if 2 <= m10 <= 4 and not 12 <= m100 <= 14 else "many"
    if lang in ("cs", "sk"):
        return "one" if n == 1 else "few" if 2 <= n <= 4 else "other"
    if lang == "hr":
        return "one" if m10 == 1 and m100 != 11 else "few" if 2 <= m10 <= 4 and not 12 <= m100 <= 14 else "other"
    if lang == "sl":
        return {1: "one", 2: "two", 3: "few", 4: "few"}.get(m100, "other")
    if lang == "ro":
        return "one" if n == 1 else "few" if n == 0 or 1 <= m100 <= 19 else "other"
    if lang == "he":
        return "one" if n == 1 else "two" if n == 2 else "other"
    if lang == "ar":
        return {0: "zero", 1: "one", 2: "two"}.get(n) or ("few" if 3 <= m100 <= 10 else "many" if 11 <= m100 <= 99 else "other")
    return "one" if n == 1 else "other"


def _plural(text, code, values):
    """Resolves {name, plural, one {# day} other {# days}}; # is the number."""
    out, i = [], 0
    while True:
        j = text.find(", plural,", i)
        if j < 0:
            out.append(text[i:])
            return "".join(out)
        k = text.rfind("{", 0, j)
        name = text[k + 1:j].strip()
        depth, pos = 1, j + len(", plural,")
        forms, cat, buf = {}, "", ""
        while depth:
            ch = text[pos]
            if ch == "{":
                depth += 1
                if depth == 2:
                    cat, buf = buf.strip(), ""
                    pos += 1
                    continue
            elif ch == "}":
                depth -= 1
                if depth == 1:
                    forms[cat] = buf
                    buf = ""
                    pos += 1
                    continue
                if depth == 0:
                    break
            buf += ch
            pos += 1
        n = int(values[name])
        form = forms.get(f"={n}") or forms.get(plural_category(code, n)) or forms.get("other", "")
        out.append(text[i:k] + form.replace("#", str(n)))
        i = pos + 1


def render(template, code, links=None, **values):
    """One string as HTML: escaped, plurals resolved, {placeholders} filled with escaped values
    (hosts in an LTR isolate), <tag>text</tag> turned into the link the caller names."""
    text = _plural(template, code, values)
    text = esc(text)
    def val(m):
        k = m.group(1)
        if k not in values:
            return m.group(0)
        v = esc(str(values[k]))
        return f'<bdi dir="ltr">{v}</bdi>' if k in ("host", "next_host") else v
    text = re.sub(r"\{(\w+)\}", val, text)
    for tag, href in (links or {}).items():
        text = re.sub(rf"&lt;{tag}&gt;(.*?)&lt;/{tag}&gt;", lambda m: f'<a href="{href}">{m.group(1)}</a>', text)
    return text


def page_path(e):
    return f"what-is/{e['slug']}/"


def short_words(words, limit=60):
    if len(words) <= limit:
        return words
    cut = words[:limit].rsplit(" ", 1)[0]
    return cut + "…"


def calm_title(e, t, code="en-GB"):
    if e["type"] == "alert":
        return _plural(t["calm_alert_title"], code, {}).replace("{words}", short_words(e["words"]))
    return t["calm_addr_title"].replace("{host}", e["host"])


def calm_h1(e, t):
    return (t["calm_alert_h1"].replace("{words}", e["words"]) if e["type"] == "alert"
            else t["calm_addr_h1"].replace("{host}", e["host"]))


def calm_description(e, t):
    return (t["calm_alert_description"] if e["type"] == "alert" else t["calm_addr_description"].replace("{host}", e["host"]))


def facts_html(e, t, code):
    label = lambda k: t.get(KINDS.get(k, ""), k)
    rows = []
    if e["type"] == "alert":
        rows.append((t["calm_facts_words"], f'<q dir="auto">{esc(e["words"])}</q>'))
    if e["host"]:
        rows.append((t["calm_facts_host"], f'<bdi dir="ltr"><code>{esc(e["host"])}</code></bdi>'))
    rows.append((t["calm_facts_first"], f'<time datetime="{e["first"]}">{e["first"]}</time>'))
    rows.append((t["calm_facts_last"], f'<time datetime="{e["last"]}">{e["last"]}</time>'))
    rows.append((t["calm_facts_days"], str(e["days"])))
    if e["kinds"]:
        rows.append((t["calm_facts_kind"], esc(", ".join(label(k) for k in e["kinds"]))))
    if e["tricks"]:
        rows.append((t["calm_facts_trick"], esc(", ".join(t[f"trick_{x}"] for x in e["tricks"]))))
    if e["next"]:
        rows.append((t["calm_facts_next"], " ".join(f'<bdi dir="ltr"><code>{esc(n)}</code></bdi>' for n in e["next"])))
    trs = "\n".join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in rows)
    return f'<div class="table-wrap"><table class="facts"><tbody>\n{trs}\n</tbody></table></div>'


def calm_body(e, t, code, badge, links, price, alert_href=None):
    """The calm page, in the order docs/research/trap-pages-copy.md sets: the answer, the one action,
    the proof, what to do, what to do if you already did something, why, the facts, how to stop it."""
    a = e["type"] == "alert"
    v = {"host": e["host"] or "", "words": e["words"] or "", "first_seen": e["first"], "last_seen": e["last"],
         "days": e["days"], "next_host": e.get("next_last") or "", "price": price or "$1.99"}
    r = lambda key, **kw: render(t[key], code, links, **{**v, **kw})
    P = lambda key, **kw: f"<p>{r(key, **kw)}</p>"
    pre = "calm_alert_" if a else "calm_addr_"
    proof = pre + ("proof_once" if e["days"] == 1 else "proof_many")
    if not a and not e.get("next_last"):
        proof = None  # the proof line names where it went on to; with nowhere seen it would be a false sentence
    head = [f'<h1>{esc(calm_h1(e, t))}</h1>', f'<p class="calm">{r(pre + "lead")}</p>', f'<p class="calm">{r(pre + "lead_2")}</p>']
    if proof:
        head.append(f'<p class="proof">{r(proof)}</p>')
    if not a and e.get("fills_back"):
        head.append(P("calm_addr_fills_back"))
    if not a and e.get("next_alert"):
        head.append(f'<p>{render(t["calm_addr_next_alert"], code, {"alert": e["next_alert"]["href"]}, next_words=e["next_alert"]["words"])}</p>')
    now = ["calm_now_close", "calm_now_stuck"] + (["calm_alert_now_dont"] if a else ["calm_addr_now_back", "calm_addr_now_next"]) + ["calm_now_clean"]
    did = "".join(f'<h3>{r(f"calm_did_{k}_h")}</h3>{P(f"calm_did_{k}")}' + (P("calm_did_password_apple") if k == "password" else "")
                  for k in ("tapped", "password", "card", "app", "profile", "calendar", "called"))
    addr_q = "" if a else (f'<section><h2>{r("calm_addr_virus_h")}</h2>{P("calm_addr_virus")}</section>'
                          f'<section><h2>{r("calm_addr_again_h")}</h2>{P("calm_addr_again")}</section>')
    tricks = [x for x in TRICKS_ORDER if x in e["tricks"]]
    why = P(pre + "why") + P("calm_why_ad") + P("calm_why_not_you") + "".join(P(f"trick_{x}_why") for x in tricks)
    stop = (P("calm_stop_enough") + P("calm_stop_safari") + "".join(P(f"trick_{x}_safari") for x in tricks)
            + P("calm_stop_undirect") + "".join(P(f"trick_{x}_undirect") for x in tricks) + P("calm_stop_limits")
            + f'<div class="cta-row">{badge}</div>')
    return f"""<div class="page">
<div class="page-head">
{chr(10).join(head)}
</div>
<div class="prose">
<section><h2>{r("calm_now_h")}</h2><ol>{"".join(f"<li>{r(k)}</li>" for k in now)}</ol></section>
<section><h2>{r("calm_did_h")}</h2>{did}</section>
{addr_q}
<section><h2>{r("calm_why_h")}</h2>{why}</section>
<section><h2>{r("calm_facts_h")}</h2>{facts_html(e, t, code)}<p class="note">{r("calm_facts_note")}</p></section>
<section><h2>{r("calm_stop_h")}</h2>{stop}</section>
<section><h2>{r("calm_mac_h")}</h2>{P("calm_mac")}</section>
<section><h2>{r("calm_rare_h")}</h2>{P("calm_rare")}</section>
<p class="byline">{r(pre + "byline")}</p>
</div>
</div>"""


def calm_ld(e, t, url, lang, person):
    strip = lambda key: re.sub(r"<[^>]+>", "", t[key])
    return {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": calm_title(e, t, lang), "description": calm_description(e, t), "url": url,
         "inLanguage": lang, "author": person, "datePublished": e["first"], "dateModified": e["last"]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": strip("calm_now_h"), "acceptedAnswer": {"@type": "Answer", "text": strip("calm_now_close")}},
            {"@type": "Question", "name": strip("calm_rare_h"), "acceptedAnswer": {"@type": "Answer", "text": strip("calm_rare")}},
        ] + ([] if e["type"] == "alert" else [
            {"@type": "Question", "name": strip("calm_addr_virus_h").replace("{host}", e["host"]),
             "acceptedAnswer": {"@type": "Answer", "text": strip("calm_addr_virus")}}])},
    ]}


def index_body(items, t, loc_href):
    alerts = [e for e in items if e["type"] == "alert"]
    addrs = [e for e in items if e["type"] == "address"]
    li = lambda e: (f'<li><a href="{loc_href(page_path(e))}">' + (f'<q dir="auto">{esc(e["words"])}</q>' if e["type"] == "alert"
                    else f'<bdi dir="ltr">{esc(e["host"])}</bdi>') + f'</a> <time class="when" datetime="{e["last"]}">{e["last"]}</time></li>')
    parts = [f'<div class="page"><div class="page-head"><h1>{esc(t["index_h1"])}</h1><p>{esc(t["index_sub"])}</p></div><div class="prose">']
    if alerts:
        parts.append(f'<section><h2>{esc(t["index_alerts"])}</h2><ul class="scam-list">{"".join(li(e) for e in alerts)}</ul></section>')
    parts.append(f'<section><h2>{esc(t["index_addrs"])}</h2><ul class="scam-list">{"".join(li(e) for e in addrs)}</ul></section>')
    parts.append("</div></div>")
    return "".join(parts)


CALM_CSS = ("<style>.page-head .calm{color:var(--ink);font-size:19px;margin-top:10px}.page-head .proof{font-size:16px}"
            "table.facts{width:100%;border-collapse:collapse}table.facts th,table.facts td{text-align:start;padding:10px 14px;"
            "border-bottom:1px solid var(--line);vertical-align:top;font-size:16px}table.facts th{width:38%;font-weight:600}"
            "table.facts code{overflow-wrap:anywhere}.prose ol{padding-inline-start:22px;margin-top:12px;color:var(--muted)}"
            ".prose h3{font-size:18px;line-height:1.3;margin:18px 0 6px}.prose .note,.prose .byline{font-size:15px;margin-top:12px}"
            ".prose p{font-size:18px}.prose .scam-list{list-style:none;padding:0}.scam-list li{padding:10px 0;border-bottom:1px solid var(--line)}"
            ".scam-list .when{color:var(--muted);font-size:14px}h1{overflow-wrap:anywhere}</style>\n")


# ------------------------------------------------------------------ the log

RUN_TIME = "02:23"   # the Tap log workflow's cron, in UTC


def log_calendar(all_days, today=None):
    """Every date from the first logged day to the last, with None for a day the job did not finish,
    so a missed day is shown as not run and never as a quiet day."""
    if not all_days:
        return []
    by = {d["date"]: d for d in all_days}
    first = datetime.date.fromisoformat(all_days[0]["date"])
    last = datetime.date.fromisoformat(all_days[-1]["date"])
    out, d = [], first
    while d <= last:
        out.append((d.isoformat(), by.get(d.isoformat())))
        d += datetime.timedelta(days=1)
    return out


def first_seen_dates(all_days):
    seen = {}
    for d in all_days:
        for r in d["rows"]:
            if r.get("host"):
                seen.setdefault(r["host"], d["date"])
    return seen


def log_body(all_days, t, calm_href):
    """calm_href(host or words) gives the calm page's address, or None."""
    E = lambda key, **kw: render(t[key], "en-GB", {"limits": "#limits", "feed": "/log/feed.xml"}, **kw)
    cal = log_calendar(all_days)
    firsts = first_seen_dates(all_days)
    recent = [d for _, d in cal[-30:] if d]
    hosts30 = {r["host"] for d in recent for r in d["rows"] if r.get("host")}
    out = [f'<div class="page page-wide"><div class="page-head"><h1>{esc(t["log_h1"])}</h1><p>{esc(t["log_sub"])}</p></div><div class="prose">',
           f'<section><p>{E("log_intro")}</p><p>{E("log_intro_limits")}</p>' + (f'<p>{E("log_summary", count=len(hosts30))}</p>' if recent else "") + "</section>",
           "<section>"]
    changed = mark_list_changes(all_days, t)
    for date, day in reversed(cal):
        out.append(f'<h2 id="{date}" class="log-day"><time datetime="{date}">{date}</time></h2>')
        if date in changed:
            out.append(f'<p class="note">{E("log_row_changed")}</p>')
        if day is None:
            out.append(f'<p>{E("log_row_notrun")}</p>')
            continue
        if not day["rows"]:
            out.append(f'<p>{E("log_row_empty", sites=day["loaded"], taps=day.get("taps", 0))}</p>')
        else:
            trs = []
            for r in day["rows"]:
                host = r.get("host")
                if host:
                    href = calm_href(r.get("words")) or calm_href(host)
                    cell = f'<bdi dir="ltr"><code>{esc(host)}</code></bdi>'
                    cell = f'<a href="{href}">{cell}</a>' if href else cell
                    if firsts.get(host) == date:
                        cell += f' <span class="new">{esc(t["log_new"])}</span>'
                else:
                    cell = esc(t["log_sister"])
                nxt = " ".join(f'<bdi dir="ltr"><code>{esc(n)}</code></bdi>' for n in r.get("next", [])) or esc(t["log_next_unknown"])
                trs.append(f'<tr><td data-l="{esc(t["log_col_trick"])}">{esc(TRICK_LABEL(t, r["trick"]))}</td>'
                           f'<td data-l="{esc(t["log_col_host"])}">{cell}</td><td data-l="{esc(t["log_col_next"])}">{nxt}</td>'
                           f'<td data-l="{esc(t["log_col_kind"])}">{esc(KIND_LABEL(t, r["kind"]))}</td><td data-l="{esc(t["log_col_taps"])}">{r.get("taps", 1)}</td></tr>')
            out.append(f'<div class="table-wrap"><table class="compare log"><thead><tr><th scope="col">{esc(t["log_col_trick"])}</th>'
                       f'<th scope="col">{esc(t["log_col_host"])}</th><th scope="col">{esc(t["log_col_next"])}</th>'
                       f'<th scope="col">{esc(t["log_col_kind"])}</th><th scope="col">{esc(t["log_col_taps"])}</th></tr></thead><tbody>{"".join(trs)}</tbody></table></div>')
        out.append("")
    out.append("</section>")
    sites = all_days[-1]["sites"] if all_days else 0
    out.append(f'<section><h2>{esc(t["log_how_h"])}</h2>' + "".join(f"<p>{E(f'log_how_{i}', run_time=RUN_TIME, site_count=sites)}</p>" for i in range(1, 5)) + "</section>")
    out.append(f'<section><h2>{esc(t["log_names_h"])}</h2><p>{E("log_names_1")}</p><p>{E("log_names_2")}</p></section>')
    out.append(f'<section id="limits"><h2>{esc(t["log_limits_h"])}</h2><ul>' + "".join(f"<li>{E(f'log_limits_{i}')}</li>" for i in range(1, 6)) + "</ul></section>")
    out.append(f'<section><h2>{esc(t["log_who_h"])}</h2><p>{E("log_who")}</p></section>')
    out.append("</div></div>")
    return "\n".join(out)


def mark_list_changes(all_days, t):
    """Adds the list-changed line to a day whose site list differs from the day before."""
    return {d["date"] for prev, d in zip(all_days, all_days[1:]) if prev.get("list") and d.get("list") and prev["list"] != d["list"]}


def TRICK_LABEL(t, trick):
    return t.get(f"trick_{trick}", trick)


def KIND_LABEL(t, kind):
    return t.get(KINDS.get(kind, ""), kind or "")


def feed(all_days, t, tc, base):
    """RSS: one item per day, newest first. t holds the log's words, tc the shared labels."""
    items = []
    for date, day in reversed(log_calendar(all_days)[-60:]):
        if day is None:
            title, lines = plain(t["log_feed_item_title_notrun"], date=date), [t["log_row_notrun"]]
        elif not day["rows"]:
            title = plain(t["log_feed_item_title_empty"], date=date)
            lines = [_plural(t["log_row_empty"], "en-GB", {"sites": day["loaded"], "taps": day.get("taps", 0)}).replace("{sites}", str(day["loaded"]))]
        else:
            title = _plural(t["log_feed_item_title"], "en-GB", {"count": len(day["rows"])}).replace("{date}", date)
            lines = [plain(t["log_feed_row" if r.get("next") else "log_feed_row_no_next"], kind=KIND_LABEL(tc, r["kind"]),
                           trick=TRICK_LABEL(tc, r["trick"]), host=r.get("host") or t["log_sister"], next_host=", ".join(r.get("next", [])))
                     for r in day["rows"]]
        pub = datetime.datetime.fromisoformat(date).replace(hour=3, tzinfo=datetime.timezone.utc)
        desc = "<ul>" + "".join(f"<li>{esc(l)}</li>" for l in lines) + "</ul>"
        items.append(f"""<item>
<title>{esc(title)}</title>
<link>{base}/log/#{date}</link>
<guid isPermaLink="false">undirect-tap-log-{date}</guid>
<pubDate>{pub.strftime('%a, %d %b %Y %H:%M:%S +0000')}</pubDate>
<description>{esc(desc)}</description>
</item>""")
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>{esc(t['log_feed_title'])}</title>
<link>{base}/log/</link>
<atom:link href="{base}/log/feed.xml" rel="self" type="application/rss+xml"/>
<description>{esc(t['log_feed_description'])}</description>
<language>en</language>
{chr(10).join(items)}
</channel>
</rss>
"""


LOG_CSS = ("<style>.log-day{margin-top:28px;font-size:20px}.new{font-size:12px;font-weight:700;padding:2px 6px;border-radius:6px;"
           "background:var(--sunken);color:var(--ink)}table.log code{overflow-wrap:anywhere}"
           "@media (max-width:640px){table.log thead{display:none}table.log tr{display:block;padding:10px 12px;border-bottom:1px solid var(--line)}"
           "table.log td{display:flex;gap:10px;justify-content:space-between;padding:3px 0;border:0;text-align:end}"
           "table.log td::before{content:attr(data-l);font-weight:600;color:var(--muted);text-align:start}"
           "table.log td:first-child{display:block;font-weight:700;text-align:start}table.log td:first-child::before{content:none}}</style>\n")


# ------------------------------------------------------------------ the Tap Test's front page

def tap_test_body(t, source_host="github.com/kengomatsuo/undirect", standin_host="taptest-t1.pages.dev"):
    """The list of ten rows and the result card; /demo/tap/hub.js fills in each row's state."""
    links = {"who": "#who", "source": "https://github.com/kengomatsuo/undirect/tree/main/web/demo/tap"}
    E = lambda key, **kw: render(t[key], "en-GB", links, source_host=source_host, standin_host=standin_host, **kw)
    def row(key, n, name, what):
        return (f'<li class="tt-row" data-key="{key}"><span class="tt-n">{n}</span><div class="tt-main"><p class="tt-name">{E(name)}</p>'
                f'<p class="tt-what">{E(what)}</p><p class="tt-state" aria-live="polite">{esc(t["tap_state_notrun"])}</p></div>'
                f'<a class="tt-run btn-quiet" href="/demo/tap/{n if key.startswith("t") else 8 + int(key[1])}/">{esc(t["tap_run"])}</a></li>')
    traps = "".join(row(f"t{i}", i, f"tap_trap{i}_name", f"tap_trap{i}_what") for i in range(1, 9))
    controls = "".join(row(f"c{i}", f"C{i}", f"tap_control{i}_name", f"tap_control{i}_what") for i in (1, 2))
    return f"""<div class="page">
<div class="page-head"><h1 id="tt-h1">{esc(t['tap_h1'])}</h1><p>{E('tap_sub')}</p><p class="byline">{E('tap_byline')}</p></div>
<div class="prose">
<section class="tt-strip" aria-live="polite"><p><b id="tt-traps"></b></p><p><b id="tt-controls"></b></p><p id="tt-progress"></p>
<div class="cta-row"><a class="btn" id="tt-go" href="/demo/tap/1/">{esc(t['tap_start'])}</a></div></section>
<section id="tt-shared" hidden><h2>{esc(t['tap_shared_h'])}</h2><p>{E('tap_shared_note')}</p><p><a class="btn" href="/tap-test/">{esc(t['tap_shared_run'])}</a></p></section>
<section><h2>{esc(t['tap_traps_h'])}</h2><ol class="tt-list">{traps}</ol></section>
<section><h2>{esc(t['tap_controls_h'])}</h2><ol class="tt-list">{controls}</ol></section>
<section id="tt-card-wrap" hidden><div class="tt-card" id="tt-card">
<p class="tt-card-h">{esc(t['tap_card_h'])}</p>
<p class="tt-big" id="tt-card-traps"></p><p class="tt-big" id="tt-card-controls"></p>
<p class="tt-inc" id="tt-card-inc" hidden></p>
<dl><dt>{esc(t['tap_card_blocker'])}</dt><dd id="tt-card-blocker"></dd><dt>{esc(t['tap_card_date'])}</dt><dd id="tt-card-date"></dd></dl>
<p class="tt-ver" id="tt-card-ver"></p>
<ol class="tt-card-rows" id="tt-card-rows"></ol>
<p class="tt-url">undirect.matsuokengo.com/tap-test/</p>
</div>
<div id="tt-own"><label for="tt-blocker">{esc(t['tap_field_label'])}</label>
<input id="tt-blocker" maxlength="40" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">
<div class="tt-actions"><button class="btn" id="tt-share" type="button">{esc(t['tap_share'])}</button>
<button class="btn btn-quiet" id="tt-copy" type="button">{esc(t['tap_copy'])}</button>
<button class="btn btn-quiet" id="tt-save" type="button">{esc(t['tap_save'])}</button></div></div>
</section>
<section><h2>{esc(t['tap_how_h'])}</h2>{"".join(f"<p>{E(f'tap_how_{i}')}</p>" for i in range(1, 7))}</section>
<section><h2>{esc(t['tap_scoring_h'])}</h2>{"".join(f"<p>{E(f'tap_scoring_{i}')}</p>" for i in range(1, 5))}</section>
<section><h2>{esc(t['tap_not_h'])}</h2><ul>{"".join(f"<li>{E(f'tap_not_{i}')}</li>" for i in range(1, 8))}</ul></section>
<section id="who"><h2>{esc(t['tap_who_h'])}</h2>{"".join(f"<p>{E(f'tap_who_{i}')}</p>" for i in range(1, 4))}</section>
<section id="tt-clear-wrap"><button class="btn-quiet tt-clear" id="tt-clear" type="button">{esc(t['tap_clear'])}</button></section>
</div>
</div>
<script src="/demo/tap/words.js" defer></script>
<script src="/demo/tap/tap.js" defer></script>
<script src="/demo/tap/hub.js" defer></script>"""


TAP_CSS = ("<style>.tt-strip b{font-size:22px}.tt-strip p{margin:0}.tt-list{list-style:none;padding:0;margin-top:8px}"
           ".tt-row{display:flex;gap:12px;align-items:flex-start;padding:14px 0;border-bottom:1px solid var(--line)}"
           ".tt-n{flex:none;width:30px;height:30px;border-radius:50%;background:var(--sunken);display:grid;place-items:center;font-weight:700;font-size:14px}"
           ".tt-main{flex:1;min-width:0}.tt-main p{margin:0}.tt-name{font-weight:700;color:var(--ink)}.tt-what{font-size:16px}"
           ".tt-state{font-size:15px;font-weight:650;margin-top:4px!important}.tt-state.stopped,.tt-state.worked{color:#1d7a43}"
           ".tt-state.through,.tt-state.blocked{color:var(--accent)}.tt-run{flex:none;white-space:nowrap;padding:8px 14px;border-radius:10px;"
           "border:1px solid var(--line);text-decoration:none;color:var(--ink);font-weight:650;font-size:15px}"
           ".tt-card{background:#141416;color:#f4f4f6;border-radius:var(--radius-lg);padding:22px;margin-top:8px}.tt-card p,.tt-card dd,.tt-card dt{color:inherit;margin:0}"
           ".tt-card-h{font-size:14px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#a3a3ad!important}"
           ".tt-big{font-size:26px;font-weight:750;line-height:1.2;margin-top:8px!important}.tt-inc{color:#ffb4ae!important;margin-top:8px!important}"
           ".tt-card dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:14px 0 6px;font-size:15px}.tt-card dt{color:#a3a3ad}"
           ".tt-card dd{overflow-wrap:anywhere}.tt-ver,.tt-url{font-size:13px;color:#a3a3ad!important}.tt-card-rows{padding:0;list-style:none;margin:10px 0;border-top:1px solid #2a2a31}"
           ".tt-card-rows li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #2a2a31;font-size:15px}"
           ".tt-card-rows .stopped,.tt-card-rows .worked{color:#7fd8a0}.tt-card-rows .through,.tt-card-rows .blocked{color:#ff8a84}.tt-card-rows .notrun{color:#8a8a94}"
           "#tt-own label{display:block;font-weight:650;margin:16px 0 6px;color:var(--ink)}#tt-own input{width:100%;font:inherit;font-size:17px;padding:12px 14px;"
           "border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink)}.tt-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}"
           ".tt-clear{background:none;border:0;color:var(--muted);text-decoration:underline;font:inherit;font-size:15px;padding:0;cursor:pointer}</style>\n")
