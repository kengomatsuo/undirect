// The daily tap log's probe. Opens each site on a fixed list in WebKit with an
// iPhone profile, taps blank spots and one link on the page, presses Back, and
// writes down every address on another site that the page sent a tab to.
// It also revisits the ad addresses the site already has a calm page for, to
// see where they forward today and what they show.
//
//   PROBE_SITES='[{"kind":"news","url":"https://…"}]' bun probe/probe.mjs [--date 2026-11-30]
//
// The list of sites is a repository variable, never a file in git, and nothing
// here prints or writes a site's address: the log names the kind of site, the
// trick and the destination, never the publisher whose page carried it.
// Writes web/_generator/log/<date>.json.
import { webkit, devices } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import "../Extension/Resources/lib/site.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { baseDomain, sameSite } = globalThis.UndirectSite;
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const DATE = arg("--date") || new Date().toISOString().slice(0, 10);
const DEVICE = devices["iPhone 15"];

// Words a fake alert uses, in the languages such pages are written in. A page
// whose title, heading or dialog matches is recorded with those words.
const ALERT = /virus|infect|hack|malware|trojan|spyware|damaged|security (alert|warning|breach)|phishing|your (iphone|phone|device|apple id|ios)|battery|clean(er)? now|scan now|cleanup|mcafee|norton|avast|terinfeksi|virus|diretas|ウイルス|感染|ハッキング|病毒|感染|바이러스|вирус|заражен|infectado|infizier|infecté|infetto|zainfekowan|فيروس|مخترق|ไวรัส/i;

// Tricks, by the keys web/_generator/trap_strings names them with:
// no_tap, tap_new_tab, tap_same_tab, link_swap, back, tab_under.

const sites = (() => {
  try { return JSON.parse((process.env.PROBE_SITES || "[]").trim().replace(/^'|'$/g, "")); } catch { return []; }
})();
const scams = JSON.parse(readFileSync(join(ROOT, "web/_generator/scams.json"), "utf8"));

const hostOf = (u) => { try { return new URL(u).hostname; } catch { return ""; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Recorded in the page: the address under each press and the same link's address
// at the click, so a link changed between the two is seen.
const INIT = () => {
  const log = (window.__udSwaps = []);
  const at = new WeakMap();
  const press = (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (a && !at.has(a)) at.set(a, a.href);
  };
  addEventListener("pointerdown", press, true);
  addEventListener("touchstart", press, true);
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (a && at.has(a) && new URL(at.get(a)).host !== new URL(a.href, location.href).host) log.push({ from: at.get(a), to: a.href });
  }, true);
};

// What a destination page shows: its title, its first heading and any dialog,
// kept only when they read as a fake alert.
async function words(page, dialogs) {
  const seen = [...dialogs];
  try {
    const t = await page.evaluate(() => [document.title, document.querySelector("h1, h2")?.innerText || ""]);
    seen.push(...t);
  } catch {}
  return seen.map((s) => (s || "").replace(/\s+/g, " ").trim()).filter((s) => s && s.length <= 200 && ALERT.test(s))[0] || null;
}

// A destination as the log records it. A host that shares the publisher's own
// name (a sister address) would name the publisher, so it is left out.
function destination(sourceHost, url) {
  const host = hostOf(url);
  if (!host || sameSite(host, sourceHost)) return null;
  const label = (h) => baseDomain(h).split(".")[0];
  if (label(host) === label(sourceHost)) return { host: null, sister: true };
  return { host };
}

// Points on the page where a tap lands on nothing a person would tap on purpose.
async function blankPoints(page) {
  return page.evaluate(() => {
    const out = [];
    const W = innerWidth, H = innerHeight;
    for (const fy of [0.35, 0.55, 0.75, 0.45, 0.65]) for (const fx of [0.5, 0.2, 0.8]) {
      const x = Math.round(W * fx), y = Math.round(H * fy);
      const el = document.elementFromPoint(x, y);
      if (!el) continue;
      if (el.closest("a, button, input, select, textarea, label, iframe, video, [onclick], [role=button]")) continue;
      const style = getComputedStyle(el);
      if (style.cursor === "pointer") continue;
      out.push([x, y]);
      if (out.length === 2) return out;
    }
    return out;
  });
}

let tapsMade = 0;

async function probeSite(browser, site) {
  const rows = [];
  const context = await browser.newContext({ ...DEVICE, locale: "en-US" });
  await context.addInitScript(INIT);
  const page = await context.newPage();
  const source = hostOf(site.url);
  let phase = "no_tap";
  const dialogs = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); d.dismiss().catch(() => {}); });
  const popups = [];
  context.on("page", (p) => {
    if (p === page) return;
    const entry = { phase, page: p, urls: [], dialogs: [] };
    p.on("dialog", (d) => { entry.dialogs.push(d.message()); d.dismiss().catch(() => {}); });
    p.on("framenavigated", (f) => { if (f === p.mainFrame()) entry.urls.push(f.url()); });
    popups.push(entry);
  });
  const mainNavs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) mainNavs.push({ phase, url: f.url(), popupsOpen: popups.length }); });

  const add = async (trick, url, chain, p, dl) => {
    const d = destination(source, url);
    if (!d) return;
    // The publisher's own other domain with no tap is its own country or mirror redirect, not a trap.
    if (d.sister && trick === "no_tap") return;
    // Nothing after it may name the publisher either.
    const next = [...new Set(chain.map(hostOf).filter((h) => h && h !== d.host && !sameSite(h, source) && !destination(source, "https://" + h)?.sister))];
    rows.push({ kind: site.kind, trick, ...d, next: next.slice(0, 4), words: p ? await words(p, dl || []) : null });
  };

  try {
    await page.goto(site.url, { waitUntil: "domcontentloaded", timeout: 45000 });
  } catch {
    await context.close();
    return { loaded: false, rows };
  }
  await wait(7000);
  const leftSite = () => !sameSite(hostOf(page.url()), source);
  const recordMain = async (trick, since) => {
    const navs = mainNavs.slice(since).filter((n) => !sameSite(hostOf(n.url), source));
    if (navs.length) await add(trick, navs[0].url, navs.map((n) => n.url), page, dialogs);
  };
  const reopen = async () => {
    try { await page.goto(site.url, { waitUntil: "domcontentloaded", timeout: 45000 }); await wait(4000); } catch {}
  };

  if (leftSite()) { await recordMain("no_tap", 0); await reopen(); }

  // A slow scroll with no tap.
  {
    const since = mainNavs.length;
    for (let i = 0; i < 6; i++) { await page.evaluate(() => scrollBy(0, 600)).catch(() => {}); await wait(700); }
    await wait(2500);
    if (leftSite()) { await recordMain("no_tap", since); await reopen(); }
    else await page.evaluate(() => scrollTo(0, 0)).catch(() => {});
  }

  // Two taps on blank spots.
  for (let i = 0; i < 2; i++) {
    phase = i === 0 ? "tap" : "tap2";
    const pts = await blankPoints(page).catch(() => []);
    if (!pts[i] && !pts[0]) break;
    const [x, y] = pts[i] || pts[0];
    const since = mainNavs.length, popupsBefore = popups.length;
    await page.touchscreen.tap(x, y).catch(() => {});
    tapsMade++;
    await wait(4000);
    for (const pop of popups.slice(popupsBefore)) await add("tap_new_tab", pop.urls.at(-1) || pop.page.url(), pop.urls, pop.page, pop.dialogs);
    if (leftSite()) {
      await recordMain(popups.length > popupsBefore ? "tab_under" : "tap_same_tab", since);
      await reopen();
    }
  }

  // One link to another page of the same site, then Back three times.
  phase = "link";
  const link = await page.evaluate(() => {
    const here = location.hostname.split(".").slice(-2).join(".");
    for (const a of document.querySelectorAll("a[href]")) {
      const r = a.getBoundingClientRect();
      if (r.width < 40 || r.height < 12 || r.top < 60 || r.bottom > innerHeight - 20) continue;
      try { if (new URL(a.href).hostname.endsWith(here) && !a.href.includes("#")) return [r.left + r.width / 2, r.top + r.height / 2]; } catch {}
    }
    return null;
  }).catch(() => null);
  if (link) {
    const since = mainNavs.length, popupsBefore = popups.length;
    await page.touchscreen.tap(link[0], link[1]).catch(() => {});
    tapsMade++;
    await wait(4000);
    const swaps = await page.evaluate(() => window.__udSwaps || []).catch(() => []);
    for (const s of swaps) {
      const d = destination(source, s.to);
      if (d) rows.push({ kind: site.kind, trick: "link_swap", ...d, next: [], words: null });
    }
    for (const pop of popups.slice(popupsBefore)) await add("tap_new_tab", pop.urls.at(-1) || pop.page.url(), pop.urls, pop.page, pop.dialogs);
    if (leftSite() && !swaps.length) { await recordMain(popups.length > popupsBefore ? "tab_under" : "tap_same_tab", since); await reopen(); }
  }
  phase = "back";
  for (let i = 0; i < 3; i++) {
    const since = mainNavs.length;
    await page.goBack({ timeout: 15000 }).catch(() => {});
    await wait(2500);
    if (leftSite()) {
      const navs = mainNavs.slice(since).filter((n) => !sameSite(hostOf(n.url), source));
      // Back to the page before the site is the person's own trip, not a trap.
      if (navs.length && hostOf(navs[0].url) && !navs[0].url.startsWith("about:")) await add("back", navs[0].url, navs.map((n) => n.url), page, dialogs);
      break;
    }
  }
  await context.close();
  return { loaded: true, rows };
}

// An ad address the site already has a page for: where it forwards today.
async function probeHop(browser, entry) {
  const context = await browser.newContext({ ...DEVICE, locale: "en-US" });
  // Counts history entries the address pushes for itself: the copies that fill Back.
  await context.addInitScript(() => {
    window.__udPushes = 0;
    const push = history.pushState.bind(history);
    history.pushState = (...a) => { window.__udPushes++; return push(...a); };
  });
  const page = await context.newPage();
  const dialogs = [], urls = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); d.dismiss().catch(() => {}); });
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) urls.push(f.url()); });
  let loaded = true;
  try {
    await page.goto(entry.entry, { waitUntil: "domcontentloaded", timeout: 45000 });
    await wait(8000);
  } catch { loaded = urls.length > 0; }
  const hosts = [...new Set(urls.map(hostOf).filter((h) => h && h !== entry.host))];
  const w = loaded ? await words(page, dialogs) : null;
  const pushes = loaded ? await page.evaluate(() => window.__udPushes || 0).catch(() => 0) : 0;
  await context.close();
  return { host: entry.host, loaded, next: hosts.slice(0, 4), words: w, fillsBack: pushes > 0 };
}

const browser = await webkit.launch();
const rows = [];
let loaded = 0;
for (const site of sites) {
  const r = await probeSite(browser, site).catch(() => ({ loaded: false, rows: [] }));
  if (r.loaded) loaded++;
  rows.push(...r.rows);
}
const hops = [];
for (const entry of scams.filter((s) => s.entry)) hops.push(await probeHop(browser, entry).catch(() => ({ host: entry.host, loaded: false, next: [], words: null })));
const version = browser.version();
await browser.close();

// One row per kind, trick and destination: a host seen twice the same way is one finding.
const byKey = new Map();
for (const r of rows) {
  const k = [r.kind, r.trick, r.host, r.sister].join("|");
  const had = byKey.get(k);
  if (had) { had.taps++; for (const n of r.next) if (!had.next.includes(n)) had.next.push(n); had.words ||= r.words; }
  else byKey.set(k, { ...r, next: [...r.next], taps: 1 });
}
const unique = [...byKey.values()];

const out = {
  date: DATE,
  engine: `WebKit ${version} with the iPhone 15 profile`,
  sites: sites.length,
  loaded,
  kinds: [...new Set(sites.map((s) => s.kind))].sort(),
  // Changes when the list of sites changes, without saying which site it holds.
  list: createHash("sha256").update(JSON.stringify(sites.map((s) => s.url).sort())).digest("hex").slice(0, 12),
  taps: tapsMade,
  rows: unique,
  hops,
};
const file = join(ROOT, "web/_generator/log", `${DATE}.json`);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
console.log(`${DATE}: ${loaded} of ${sites.length} sites loaded, ${unique.length} rows, ${hops.length} hops`);
