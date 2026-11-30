// The daily redirect log, on Cloudflare. A cron runs the probe (core.mjs) in Chrome through
// Browser Run and keeps the day in D1; the site's Worker (web-host) asks this one for the rows of
// /log/, for /log/feed.xml and for /log/log.json, so a new day shows with no site rebuild.
// The site list is the PROBE_SITES secret (copy in probe/.env); no row names a publisher.
import { launch } from "@cloudflare/playwright";
import { runProbe } from "./core.mjs";
import scams from "../web/_generator/scams.json";
import en from "../web/_generator/trap_strings/en-only.json";
import labels from "../web/_generator/trap_strings/en-GB.json";

interface Env {
  BROWSER: Fetcher;
  DB: D1Database;
  PROBE_SITES: string;
  RUN_KEY?: string;
  SELF: Fetcher;
}

type Row = { kind: string; trick: string; host: string | null; sister?: boolean; next: string[]; words: string | null; taps?: number };
type Day = { date: string; engine: string; sites: number; loaded: number; taps?: number; list?: string; rows: Row[]; hops: unknown[] };

const T: Record<string, string> = { ...labels, ...en };
const BASE = "https://undirect.matsuokengo.com";
const KINDS: Record<string, string> = { news: "kind_news", recipe: "kind_recipe", comic: "kind_comic", film: "kind_film", "app download": "kind_apps", "file host": "kind_files" };

const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// {n, plural, one {...} other {...}} for English, then {placeholders}, then <tag>…</tag> links.
function render(key: string, values: Record<string, unknown> = {}, links: Record<string, string> = {}): string {
  let text = T[key].replace(/\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/g, (_, name, one, other) =>
    (Number(values[name]) === 1 ? one : other).replace("#", String(values[name])));
  text = esc(text).replace(/\{(\w+)\}/g, (m, k) => (k in values ? esc(values[k]) : m));
  for (const [tag, href] of Object.entries(links)) text = text.replace(new RegExp(`&lt;${tag}&gt;(.*?)&lt;/${tag}&gt;`), `<a href="${href}">$1</a>`);
  return text;
}
const trick = (t: string) => T[`trick_${t}`] ?? t;
const kind = (k: string) => T[KINDS[k] ?? ""] ?? k;

async function days(env: Env): Promise<Day[]> {
  const { results } = await env.DB.prepare("SELECT json FROM days ORDER BY date").all<{ json: string }>();
  return results.map((r) => JSON.parse(r.json));
}

// Every date from the first day to the last; a day the job did not finish is null, never a quiet day.
function calendar(all: Day[]): [string, Day | null][] {
  if (!all.length) return [];
  const by = new Map(all.map((d) => [d.date, d]));
  const out: [string, Day | null][] = [];
  for (let d = new Date(all[0].date); d <= new Date(all[all.length - 1].date); d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    out.push([iso, by.get(iso) ?? null]);
  }
  return out;
}

// The rows of /log/, newest day first, with the intro's 30-day summary. Calm pages link by host.
function fragment(all: Day[], calm: Set<string>): string {
  const cal = calendar(all);
  const firsts = new Map<string, string>();
  for (const d of all) for (const r of d.rows) if (r.host && !firsts.has(r.host)) firsts.set(r.host, d.date);
  const changed = new Set(all.slice(1).filter((d, i) => d.list && all[i].list && d.list !== all[i].list).map((d) => d.date));
  const recent = cal.slice(-30).map(([, d]) => d).filter(Boolean) as Day[];
  const hosts30 = new Set(recent.flatMap((d) => d.rows.map((r) => r.host).filter(Boolean)));
  const out = recent.length ? [`<p>${render("log_summary", { count: hosts30.size })}</p>`] : [];
  for (const [date, day] of [...cal].reverse()) {
    out.push(`<h2 id="${date}" class="log-day"><time datetime="${date}">${date}</time></h2>`);
    if (changed.has(date)) out.push(`<p class="note">${render("log_row_changed")}</p>`);
    if (!day) { out.push(`<p>${render("log_row_notrun")}</p>`); continue; }
    if (!day.rows.length) { out.push(`<p>${render("log_row_empty", { sites: day.loaded, taps: day.taps ?? 0 })}</p>`); continue; }
    const th = (k: string) => `<th scope="col">${esc(T[k])}</th>`;
    const trs = day.rows.map((r) => {
      let cell = r.host ? `<bdi dir="ltr"><code>${esc(r.host)}</code></bdi>` : esc(T.log_sister);
      if (r.host && calm.has(r.host)) cell = `<a href="/what-is/${r.host.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}/">${cell}</a>`;
      if (r.host && firsts.get(r.host) === date) cell += ` <span class="new">${esc(T.log_new)}</span>`;
      const next = r.next.map((n) => `<bdi dir="ltr"><code>${esc(n)}</code></bdi>`).join(" ") || esc(T.log_next_unknown);
      const td = (k: string, v: string) => `<td data-l="${esc(T[k])}">${v}</td>`;
      return `<tr>${td("log_col_trick", esc(trick(r.trick)))}${td("log_col_host", cell)}${td("log_col_next", next)}${td("log_col_kind", esc(kind(r.kind)))}${td("log_col_taps", String(r.taps ?? 1))}</tr>`;
    }).join("");
    out.push(`<div class="table-wrap"><table class="compare log"><thead><tr>${th("log_col_trick")}${th("log_col_host")}${th("log_col_next")}${th("log_col_kind")}${th("log_col_taps")}</tr></thead><tbody>${trs}</tbody></table></div>`);
  }
  return out.join("\n");
}

function feed(all: Day[]): string {
  const items = calendar(all).slice(-60).reverse().map(([date, day]) => {
    let title: string, lines: string[];
    if (!day) { title = render("log_feed_item_title_notrun", { date }); lines = [T.log_row_notrun]; }
    else if (!day.rows.length) { title = render("log_feed_item_title_empty", { date }); lines = [render("log_row_empty", { sites: day.loaded, taps: day.taps ?? 0 })]; }
    else {
      title = render("log_feed_item_title", { date, count: day.rows.length });
      lines = day.rows.map((r) => render(r.next.length ? "log_feed_row" : "log_feed_row_no_next",
        { kind: kind(r.kind), trick: trick(r.trick), host: r.host ?? T.log_sister, next_host: r.next.join(", ") }));
    }
    const pub = new Date(`${date}T03:00:00Z`).toUTCString().replace("GMT", "+0000");
    return `<item>\n<title>${title}</title>\n<link>${BASE}/log/#${date}</link>\n<guid isPermaLink="false">undirect-tap-log-${date}</guid>\n<pubDate>${pub}</pubDate>\n<description>${esc(`<ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul>`)}</description>\n</item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>${esc(T.log_feed_title)}</title>\n<link>${BASE}/log/</link>\n<atom:link href="${BASE}/log/feed.xml" rel="self" type="application/rss+xml"/>\n<description>${esc(T.log_feed_description)}</description>\n<language>en</language>\n${items.join("\n")}\n</channel>\n</rss>\n`;
}

async function probe(env: Env, date: string, via: string): Promise<Day> {
  const sites = JSON.parse(env.PROBE_SITES.trim().replace(/^'|'$/g, ""));
  const browser = await launch(env.BROWSER as never, { keep_alive: 600000 } as never);
  try {
    const day = (await runProbe({ browser, sites, scams, date, parallel: 2, engine: `Chrome ${browser.version()} with the iPhone 15 profile` })) as Day;
    // Every run is noted, so a scheduled run that reached few sites can be seen even when the day kept another.
    await env.DB.prepare("INSERT INTO runs (at, via, loaded, rows) VALUES (?, ?, ?, ?)").bind(new Date().toISOString(), via, day.loaded, day.rows.length).run();
    // A second run the same day keeps whichever reached more sites.
    const had = await env.DB.prepare("SELECT json FROM days WHERE date = ?").bind(date).first<{ json: string }>();
    if (!had || (JSON.parse(had.json) as Day).loaded <= day.loaded)
      await env.DB.prepare("INSERT OR REPLACE INTO days (date, json) VALUES (?, ?)").bind(date, JSON.stringify(day)).run();
    return day;
  } finally {
    await browser.close();
  }
}

const cache = { "cache-control": "public, max-age=600" };

export default {
  // Run inside a scheduled invocation, the probe reached 4 of 21 sites where the same probe run
  // through a request reached 17 to 19 (2026-11-30), so the cron asks this Worker's own /run.
  // A second cron half an hour later runs again; the day keeps whichever run reached more sites.
  async scheduled(_event: ScheduledController, env: Env) {
    await env.SELF.fetch("https://tap-log/run", { method: "POST", headers: { "x-run-key": env.RUN_KEY ?? "", "x-run-via": "cron" } });
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // A run by hand, for a check after a deploy: POST /run with the RUN_KEY secret.
    if (url.pathname === "/run" && request.method === "POST" && env.RUN_KEY && request.headers.get("x-run-key") === env.RUN_KEY) {
      try {
        const day = await probe(env, new Date().toISOString().slice(0, 10), request.headers.get("x-run-via") ?? "hand");
        return Response.json({ date: day.date, sites: day.sites, loaded: day.loaded, rows: day.rows, hops: day.hops });
      } catch (e) {
        // The message names no site: core.mjs catches every per-site error itself.
        return Response.json({ error: String((e as Error)?.message ?? e).slice(0, 300) }, { status: 500 });
      }
    }
    if (url.pathname === "/log/log.json") return Response.json(await days(env), { headers: { ...cache, "access-control-allow-origin": "*" } });
    if (url.pathname === "/log/feed.xml") return new Response(feed(await days(env)), { headers: { ...cache, "content-type": "application/rss+xml; charset=utf-8" } });
    if (url.pathname === "/log/fragment") {
      const calm = new Set((scams as { host: string }[]).map((s) => s.host));
      return new Response(fragment(await days(env), calm), { headers: { ...cache, "content-type": "text/html; charset=utf-8" } });
    }
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
