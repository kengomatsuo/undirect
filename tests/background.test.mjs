// The background half, run against stub extension APIs.
//
// It exists for one reason: the navigation detector has to answer while Safari
// is still bringing this page back from being unloaded, and a browser harness
// cannot stage that moment. Run it with `bun tests/background.test.mjs`.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(dirname(new URL(import.meta.url).pathname), "..", "Extension", "Resources");
const read = (p) => readFileSync(join(root, p), "utf8");

const results = [];
const ok = (name, pass, detail) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${pass || !detail ? "" : ` -- ${detail}`}`);
};

// A world the background page can run in: storage that answers when we say so,
// so a navigation can be announced before the rules have been read.
//
// `watched` seeds storage directly rather than going through the
// undirect:watch message, because a slowStorage world cannot finish a
// message-driven write before the navigation it needs to stage is announced.
// It defaults to watching site.com, which is what every check below judges
// against, so the guard being off by default costs no existing check a line.
function world({ slowStorage = false, matchedRules = null, heldRules = [],
                 watched = { "site.com": true }, settings = {}, stored = {},
                 privateTabs = [], fromApp = [], appSilent = false, popupRefused = false } = {}) {
  const local = {
    settings: { enabled: true, policy: "block", mode: "watched", ...settings },
    watched,
    ...stored,
  };
  const session = {};
  const dynamicRules = new Map(heldRules.map((r) => [r.id, r]));
  let releaseStorage = null;
  const gate = slowStorage
    ? new Promise((resolve) => {
        releaseStorage = resolve;
      })
    : Promise.resolve();

  const calls = { goBack: [], removed: [], rules: [], badge: [], reloaded: [], native: [], told: [] };
  // Tabs that exist, by id; the private ones carry Safari's incognito flag.
  const tabs = new Map([7, 8, 9, ...privateTabs].map((id) => [id, { id, url: privateTabs.includes(id) ? "https://secret.com/" : "https://www.site.com/", incognito: privateTabs.includes(id) }]));
  // The Mac app's queue, handed over once, the way the native handler does.
  let queued = [...fromApp];
  const listeners = { message: [], before: [], committed: [], failed: [], created: [], updated: [], gone: [] };

  const api = {
    runtime: {
      onMessage: { addListener: (fn) => listeners.message.push(fn) },
      sendNativeMessage: async (_, msg) => {
        calls.native.push(msg);
        if (appSilent && msg?.collect) return new Promise(() => {});
        const changes = queued;
        queued = [];
        return { stored: true, changes };
      },
      connectNative: () => ({
        onMessage: { addListener() {} },
        onDisconnect: { addListener() {} },
      }),
      getURL: (p) => p,
    },
    storage: {
      local: {
        get: async (keys) => {
          await gate;
          const out = {};
          for (const k of [].concat(keys)) if (k in local) out[k] = local[k];
          return out;
        },
        set: async (patch) => {
          await gate;
          Object.assign(local, patch);
        },
      },
      session: {
        get: async () => {
          await gate;
          return session;
        },
        set: async (patch) => {
          Object.assign(session, patch);
        },
      },
    },
    declarativeNetRequest: {
      // Safari's dynamic rules, kept across calls the way Safari keeps them.
      updateDynamicRules: async (change) => {
        calls.rules.push(change);
        for (const id of change.removeRuleIds ?? []) dynamicRules.delete(id);
        for (const r of change.addRules ?? []) dynamicRules.set(r.id, r);
      },
      getDynamicRules: async () => [...dynamicRules.values()],
      ...(matchedRules
        ? { getMatchedRules: async () => ({ rulesMatchedInfo: matchedRules }) }
        : {}),
    },
    action: {
      setBadgeText: (t) => calls.badge.push(t.text),
      setBadgeBackgroundColor: () => {},
      // Safari refuses a popup it no longer counts a press for.
      openPopup: async () => { if (popupRefused) throw new Error("no gesture"); },
    },
    tabs: {
      goBack: async (id) => calls.goBack.push(id),
      remove: async (id) => calls.removed.push(id),
      sendMessage: async (id, msg, opts) => { calls.told.push({ id, ...msg, frameId: opts?.frameId }); },
      update: async () => {},
      reload: async (id) => calls.reloaded.push(id),
      get: async (id) => tabs.get(id),
      query: async () => [...tabs.values()],
      onRemoved: { addListener: (fn) => listeners.gone.push(fn) },
      onCreated: { addListener: (fn) => listeners.created.push(fn) },
      onUpdated: { addListener: (fn) => listeners.updated.push(fn) },
    },
    webNavigation: {
      onBeforeNavigate: { addListener: (fn) => listeners.before.push(fn) },
      onCommitted: { addListener: (fn) => listeners.committed.push(fn) },
      onErrorOccurred: { addListener: (fn) => listeners.failed.push(fn) },
    },
  };

  const scope = {
    chrome: api,
    browser: undefined,
    setTimeout,
    clearTimeout,
    Date,
    Promise,
    JSON,
    Set,
    Map,
    Object,
    Array,
    String,
    Number,
    Math,
    console,
  };
  const load = new Function(
    "globalThis",
    "chrome",
    `${read("lib/site.js")};${read("lib/navigation.js")};${read("background.js")}`
  );
  load(scope, api);

  const send = (msg, tabId) =>
    listeners.message.map((fn) => fn(msg, tabId === undefined ? {} : { tab: tabs.get(tabId) ?? { id: tabId } }));
  const emit = (which, ...args) => listeners[which].forEach((fn) => fn(...args));
  const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

  const close = (id) => {
    tabs.delete(id);
    listeners.gone.forEach((fn) => fn(id));
  };

  const queue = (change) => queued.push(change);

  return { api, calls, local, session, send, emit, settle, close, queue, releaseStorage, tabs, dynamicRules };
}

const main = (tabId, url) => ({ frameId: 0, tabId, url });

// ---------------------------------------------------------------- the checks

{
  // The ordinary case: a press on the page, then the page sends the tab to
  // another site. That is the press being taken.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.emit("committed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("a taken press is sent back", w.calls.goBack.includes(7), JSON.stringify(w.calls.goBack));
  ok("and the destination is blocked everywhere",
     w.local.everywhere?.["pop.example"] === "block", JSON.stringify(w.local.everywhere));
  ok("and a network rule carries it",
     w.calls.rules.some((c) => c.addRules?.some((r) => r.condition.urlFilter.includes("pop.example"))));
  ok("the stolen page is not told of the stop", w.calls.told.length === 0, JSON.stringify(w.calls.told));
  // The thief's page says hello first; only the page sent back to draws the stop.
  w.send({ type: "undirect:hello", site: "pop.example" }, 7);
  await w.settle();
  ok("nor is the thief's page", w.calls.told.length === 0, JSON.stringify(w.calls.told));
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  ok("the page it was sent back to is told, once",
     w.calls.told.length === 1 && w.calls.told[0].type === "undirect:stopped" && w.calls.told[0].kind === "redirect" &&
     w.calls.told[0].base === "pop.example" && w.calls.told[0].frameId === 0, JSON.stringify(w.calls.told));
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  ok("and not again on its next load", w.calls.told.length === 1, JSON.stringify(w.calls.told));
}

{
  // A destination already blocked: the rule refuses the request, the
  // navigation never commits, and Safari shows its error page in the tab with
  // the site one Back away (oploverz.ch to invl.me, 2026-11-23).
  const w = world();
  await w.settle();
  w.local.everywhere = { "pop.example": "block" };
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.tabs.get(7).url = "https://pop.example/x";
  w.emit("failed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("a refused redirect is walked back", w.calls.goBack.includes(7), JSON.stringify(w.calls.goBack));
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  ok("and the page it returns to draws the stop",
     w.calls.told.length === 1 && w.calls.told[0].kind === "redirect" && w.calls.told[0].base === "pop.example",
     JSON.stringify(w.calls.told));
}

{
  // The same refusal with Safari keeping the tab on the page: nothing to walk
  // back, so the page is told straight away.
  const w = world();
  await w.settle();
  w.local.everywhere = { "pop.example": "block" };
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.emit("failed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("a refusal that left the page in place is not walked back", w.calls.goBack.length === 0,
     JSON.stringify(w.calls.goBack));
  ok("and the page is told at once",
     w.calls.told.length === 1 && w.calls.told[0].kind === "redirect", JSON.stringify(w.calls.told));
}

{
  // A failed load the guard let through is the network's business, not a stop.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "elsewhere.example" }, 7);
  w.emit("before", main(7, "https://elsewhere.example/x"));
  w.emit("failed", main(7, "https://elsewhere.example/x"));
  await w.settle();
  ok("a failed load nobody stole stays quiet",
     w.calls.goBack.length === 0 && w.calls.told.length === 0, JSON.stringify(w.calls));
}

{
  // The same theft, but Safari had unloaded this page and the navigation is
  // what woke it: the rules are still being read when the navigation is
  // announced. This is the case that let a theft through.
  const w = world({ slowStorage: true });
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.releaseStorage();
  await w.settle();
  w.emit("committed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("a theft during the wake is still caught", w.calls.goBack.includes(7),
     JSON.stringify(w.calls.goBack));
}

{
  // A press aimed off-site is the user going somewhere, not a theft.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "elsewhere.example" }, 7);
  w.emit("before", main(7, "https://elsewhere.example/x"));
  w.emit("committed", main(7, "https://elsewhere.example/x"));
  await w.settle();
  ok("a press aimed off-site is left alone", w.calls.goBack.length === 0,
     JSON.stringify(w.calls.goBack));
}

{
  // No press at all: an address typed in the bar, a bookmark, going back.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.emit("before", main(7, "https://elsewhere.example/x"));
  w.emit("committed", main(7, "https://elsewhere.example/x"));
  await w.settle();
  ok("a navigation nobody pressed is left alone", w.calls.goBack.length === 0,
     JSON.stringify(w.calls.goBack));
}

{
  // A chain of server redirects answers for the address the user asked for,
  // not for wherever it ended up.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "site.com" }, 7);
  w.emit("before", main(7, "https://site.com/out?to=partner"));
  w.emit("committed", main(7, "https://partner.example/landing"));
  await w.settle();
  ok("a redirect from a link the user followed is left alone",
     w.calls.goBack.length === 0, JSON.stringify(w.calls.goBack));
}

{
  // A tab opened behind the press, which is the pop-under.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("created", { id: 9, openerTabId: 7, url: "about:blank" });
  w.emit("updated", 9, { url: "https://pop.example/under" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("a tab opened behind the press is closed", w.calls.removed.includes(9),
     JSON.stringify(w.calls.removed));
  ok("and the page that was pressed is told, so it can draw the stop",
     w.calls.told.some((m) => m.id === 7 && m.type === "undirect:stopped" && m.kind === "pop-tab" && m.base === "pop.example" && m.frameId === 0),
     JSON.stringify(w.calls.told));
}

{
  // A sign-in window: the page asked for it at a size, which is the page
  // vouching for a window the user is meant to work in.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  // The base domain, which is what the guard works out before it reports.
  w.send({ type: "undirect:seen", kind: "window-open", base: "google.com",
           host: "accounts.google.com", url: "https://accounts.google.com/o/oauth2",
           blocked: false, learn: false, sized: true, site: "site.com" }, 7);
  await w.settle();
  w.emit("created", { id: 9, openerTabId: 7, url: "https://accounts.google.com/o/oauth2" });
  w.emit("updated", 9, { url: "https://accounts.google.com/o/oauth2" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("a window asked for at a size is left alone", w.calls.removed.length === 0,
     JSON.stringify(w.calls.removed));
}

{
  // The same window, asked for as a bare tab. Being the page's own code buys
  // nothing: that is how the pop on lunarx.to arrives.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.send({ type: "undirect:seen", kind: "window-open", base: "pop.example",
           host: "pop.example", url: "https://pop.example/x",
           blocked: false, learn: false, sized: false, site: "site.com" }, 7);
  await w.settle();
  w.emit("created", { id: 9, openerTabId: 7, url: "https://pop.example/x" });
  w.emit("updated", 9, { url: "https://pop.example/x" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("a bare tab the page opened is still closed", w.calls.removed.includes(9),
     JSON.stringify(w.calls.removed));
}

{
  // iOS Safari gives a pop tab no openerTabId. The press a moment before
  // names the tab it came from.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("created", { id: 9, url: "" });
  w.emit("updated", 9, { url: "https://pop.example/x" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("a pop tab with no opener is traced to the press and closed", w.calls.removed.includes(9),
     JSON.stringify(w.calls.removed));
}

{
  // The same, but the press named that destination: a link the user opened.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "elsewhere.example" }, 7);
  w.emit("created", { id: 9, url: "" });
  w.emit("updated", 9, { url: "https://elsewhere.example/page" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("a link opened in a new tab with no opener is left alone", w.calls.removed.length === 0,
     JSON.stringify(w.calls.removed));
}

{
  // A tab the user opened themselves has no opener.
  const w = world();
  await w.settle();
  w.emit("created", { id: 9, url: "https://elsewhere.example/" });
  w.emit("updated", 9, { url: "https://elsewhere.example/" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("a tab with no opener is left alone", w.calls.removed.length === 0,
     JSON.stringify(w.calls.removed));
}

{
  // The record survives Safari unloading this page: the popup asked for it
  // before the restore had finished and got a blank page back.
  const w = world({ slowStorage: true });
  w.api.storage.session.set({
    sessionBlocked: 3,
    tabs: [[7, { site: "site.com", url: "", blocked: 2, seen: 4,
                 rows: [["pop.example", { base: "pop.example", kinds: ["redirect"], count: 2, blocked: 2, url: "" }]],
                 recipe: null, expected: [], undos: [] }]],
  });
  const answer = w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  w.releaseStorage();
  const state = await answer;
  ok("the popup waits for the record instead of inventing a blank one",
     state.rows.length === 1 && state.counts.seen === 4,
     JSON.stringify({ rows: state.rows.length, seen: state.counts.seen }));
}

{
  // What the network layer refused, which the page never sees. A learned
  // rule's id is in `ruleIds`, so the row can name a host.
  const w = world({
    stored: { ruleIds: { "llvpn.com": 1000 } },
    matchedRules: [{ rule: { ruleId: 1000, rulesetId: "_dynamic" }, timeStamp: 1000 }],
  });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  const answer = w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  const state = await answer;
  const row = state.rows.find((r) => r.kinds.includes("network-rule"));
  ok("a stop at the request is listed and named",
     !!row && row.base === "llvpn.com", JSON.stringify(state.rows));
  // Pre-existing gap, unrelated to watching: the popup response carries
  // {page, seen}, not {session, lifetime}. Fixed here since it was found
  // while widening this suite, not part of the opt-in change itself.
  ok("and it is counted", state.counts.page >= 1, String(state.counts.page));
}

{
  // Safari's shape, seen on iOS 26: the request, no rule.
  const w = world({
    stored: { ruleIds: { "llvpn.com": 1000 } },
    matchedRules: [{ request: { url: "https://llvpn.com/tag.min.js" }, tabId: 7, timeStamp: 1000 }],
  });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  const state = await w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  ok("a Safari match with no rule id is named from its URL",
     state.rows.some((r) => r.base === "llvpn.com"), JSON.stringify(state.rows));
}

// ------------------------------------------------------- off by default

{
  // The Bing/Teams regression: an unwatched site is left alone, and - the
  // half that actually matters - nothing is learned from it. This is the
  // whole point of opt-in: a misjudged press on a site nobody turned the
  // guard on for must never reach the permanent, global `everywhere` block.
  const w = world({ watched: {} });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.emit("committed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("an unwatched site is left alone", w.calls.goBack.length === 0,
     JSON.stringify(w.calls.goBack));
  ok("and learns nothing", w.local.everywhere === undefined,
     JSON.stringify(w.local.everywhere));
}

{
  const w = world({ watched: {} });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("created", { id: 9, openerTabId: 7, url: "about:blank" });
  w.emit("updated", 9, { url: "https://pop.example/under" });
  await new Promise((resolve) => setTimeout(resolve, 400));
  ok("an unwatched pop tab survives", w.calls.removed.length === 0,
     JSON.stringify(w.calls.removed));
}

{
  // "Every site" restores today's always-on behavior without naming any site.
  const w = world({ watched: {}, settings: { mode: "everywhere" } });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.emit("committed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("everywhere mode still guards every site", w.calls.goBack.includes(7),
     JSON.stringify(w.calls.goBack));
}

{
  // The master switch beats the watch list, even for a site on it.
  const w = world({ watched: { "site.com": true }, settings: { enabled: false } });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.emit("committed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("the master switch beats a watched site", w.calls.goBack.length === 0,
     JSON.stringify(w.calls.goBack));
}

{
  // Turning watch on has to refresh `cached` itself - announced() judges
  // synchronously and cannot wait for pushSnapshot to happen to do it - and
  // the reload is what makes the page-world hooks actually take effect.
  const w = world({ watched: {} });
  await w.settle();
  await Promise.all(w.send({ type: "undirect:watch", site: "site.com", on: true, tabId: 7 }));
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:tap", site: "site.com", expect: "" }, 7);
  w.emit("before", main(7, "https://pop.example/x"));
  w.emit("committed", main(7, "https://pop.example/x"));
  await w.settle();
  ok("turning watch on arms the very next navigation", w.calls.goBack.includes(7),
     JSON.stringify(w.calls.goBack));
  ok("and reloads the tab", w.calls.reloaded.includes(7),
     JSON.stringify(w.calls.reloaded));
}

{
  // Off deletes the key rather than storing false, so a watched site is
  // exactly the keys of the map - the app's watchedSites list depends on it.
  const w = world({ watched: { "site.com": true } });
  await w.settle();
  await Promise.all(w.send({ type: "undirect:watch", site: "site.com", on: false, tabId: 7 }));
  await w.settle();
  ok("turning watch off deletes the key", !("site.com" in (w.local.watched ?? {})),
     JSON.stringify(w.local.watched));
}

{
  // A site switched on from a private window is guarded there, and the
  // app's snapshot never names it (the owner's report, 2026-10-01).
  const w = world({ watched: {}, privateTabs: [9] });
  await w.settle();
  await Promise.all(w.send({ type: "undirect:watch", site: "secret.com", on: true, tabId: 9 }));
  await w.settle();
  const pushed = w.calls.native.filter((m) => m.snapshot).at(-1)?.snapshot;
  ok("a private-window guard stays out of the snapshot", pushed && !("secret.com" in pushed.watched),
     JSON.stringify(pushed?.watched));
  ok("and out of local storage", !("secret.com" in (w.local.watched ?? {})), JSON.stringify(w.local.watched));
  const inPrivate = await w.send({ type: "undirect:popup", tabId: 9, url: "https://secret.com/" }).find(Boolean);
  ok("the private tab is guarded", inPrivate.guarding === true, String(inPrivate.guarding));
  const ordinary = await w.send({ type: "undirect:popup", tabId: 7, url: "https://secret.com/" }).find(Boolean);
  ok("an ordinary tab on the same site is not", ordinary.guarding === false, String(ordinary.guarding));

  await Promise.all(w.send({ type: "undirect:rule", base: "ad.example", verdict: "allow",
                             scope: "here", site: "secret.com", tabId: 9 }));
  await w.settle();
  const after = w.calls.native.filter((m) => m.snapshot).at(-1)?.snapshot;
  ok("a private-window rule for the site stays out of the snapshot", !("secret.com" in after.perSite),
     JSON.stringify(after.perSite));

  // The page's own guard cannot read storage.session, so it asks.
  const asked = await w.send({ type: "undirect:active" }, 9).find(Boolean);
  ok("a private tab's page is told it is guarded", asked?.active === true, JSON.stringify(asked));
  ok("and gets the site's private rules", asked?.here?.["ad.example"] === "allow", JSON.stringify(asked?.here));
  const plain = await w.send({ type: "undirect:active" }, 7).find(Boolean);
  ok("an ordinary tab is told it is not", plain?.active === false, JSON.stringify(plain));

  // A destination stopped there, or ruled on everywhere, is named nowhere the
  // app reads, and in no rule Safari keeps after the window.
  w.send({ type: "undirect:seen", base: "pop.example", site: "secret.com", blocked: true, learn: true }, 9);
  await Promise.all(w.send({ type: "undirect:rule", base: "cdn.example", verdict: "block",
                             scope: "everywhere", site: "secret.com", tabId: 9 }));
  await w.settle();
  const kept = JSON.stringify([w.local, w.calls.native, [...w.dynamicRules.values()]]);
  ok("a private window's everywhere blocks stay out of the app's reach",
     !/pop\.example|cdn\.example/.test(kept), kept);
  ok("and hold in the private window",
     w.session.privateEverywhere?.["pop.example"] === "block" && w.session.privateEverywhere?.["cdn.example"] === "block",
     JSON.stringify(w.session.privateEverywhere));

  // An allow there puts an ordinary block's network rule aside, and only
  // until the window closes.
  const rule = (base, verdict, scope, tabId) =>
    Promise.all(w.send({ type: "undirect:rule", base, verdict, scope, site: "secret.com", tabId }));
  for (const [base, scope] of [["net-a.example", "everywhere"], ["net-b.example", "here"]]) {
    await rule(base, "block", "everywhere", 7);
    await rule(base, "allow", scope, 9);
  }
  ok("a private allow puts the network rule aside", w.dynamicRules.size === 0, JSON.stringify([...w.dynamicRules.values()]));

  w.close(9);
  await w.settle();
  ok("the ordinary block's network rule is back once the window closes", w.dynamicRules.size === 2,
     JSON.stringify([...w.dynamicRules.values()]));
  ok("the last private tab closing forgets the site",
     !/secret\.com|example/.test(JSON.stringify(w.session.privateWatched) + JSON.stringify(w.session.privateEverywhere)),
     JSON.stringify(w.session));
}

{
  // Safari does not wake the background page for the app's message, so a
  // Stop pressed in the app waits in the queue. Collected on waking, it has
  // to land before the site's first page asks whether it is guarded.
  const w = world({ watched: { "site.com": true },
                    fromApp: [{ action: "watch", site: "site.com", on: false }] });
  const control = world({ watched: { "site.com": true } });
  const before = await control.send({ type: "undirect:active" }, 7).find(Boolean);
  ok("with nothing queued the site is guarded", before?.active === true, JSON.stringify(before));
  const answer = await w.send({ type: "undirect:active" }, 7).find(Boolean);
  ok("a queued Stop is applied before the first page is judged", answer?.active === false,
     JSON.stringify(answer));
  ok("and the site leaves storage", !("site.com" in (w.local.watched ?? {})), JSON.stringify(w.local.watched));
}

{
  // Safari dropped the app's live message even while this page was awake,
  // so a change queued then is collected on the next page load.
  const w = world({ watched: { "site.com": true } });
  await w.settle();
  w.queue({ action: "watch", site: "site.com", on: false });
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  ok("a Stop queued while awake lands on the next page load",
     !("site.com" in (w.local.watched ?? {})), JSON.stringify(w.local.watched));
}

{
  // A popup opened right after Safari woke the background page has no
  // entry.site yet - hello() hasn't run - so the site falls back to the URL.
  const w = world({ watched: {} });
  await w.settle();
  const answer = w.send({ type: "undirect:popup", tabId: 7, url: "https://www.site.com/x" }).find(Boolean);
  const state = await answer;
  ok("the popup resolves the site from the tab URL", state.site === "site.com", state.site);
  ok("and reports guarding false for it", state.guarding === false, String(state.guarding));
}

{
  // A stale content script - loaded before the site was switched off, or
  // just never entitled in the first place - cannot buy a row on its own say.
  const w = world({ watched: {} });
  await w.settle();
  w.send({ type: "undirect:seen", kind: "window-open", base: "pop.example",
           host: "pop.example", url: "https://pop.example/x",
           blocked: true, learn: true, site: "site.com" }, 7);
  await w.settle();
  const answer = w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  const state = await answer;
  ok("a report from an unwatched page is dropped", state.rows.length === 0,
     JSON.stringify(state.rows));
  ok("and nothing is learned from it", w.local.everywhere === undefined,
     JSON.stringify(w.local.everywhere));
}

{
  // The network-rule exemption: a silent stop is the one thing still worth
  // reporting on a site nobody turned the guard on for.
  const w = world({
    watched: {},
    stored: { ruleIds: { "llvpn.com": 1000 } },
    matchedRules: [{ rule: { ruleId: 1000, rulesetId: "_dynamic" }, timeStamp: 1000 }],
  });
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  const answer = w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  const state = await answer;
  const row = state.rows.find((r) => r.kinds.includes("network-rule"));
  ok("a network stop is reported even on an unwatched site",
     !!row && row.base === "llvpn.com", JSON.stringify(state.rows));
}

{
  // A trap with no other site behind it is listed under the page's own
  // site, and never learned: that would block the site itself.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  w.send({ type: "undirect:seen", kind: "overlay", base: "site.com", local: true,
           host: "", url: "", blocked: true, learn: true, site: "site.com" }, 7);
  await w.settle();
  const state = await w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  const row = state.rows.find((r) => r.base === "site.com");
  ok("a trap on the page itself gets a row", !!row && row.local === true, JSON.stringify(state.rows));
  ok("and counts as stopped", state.counts.page === 1, String(state.counts.page));
  ok("and blocks nothing", w.local.everywhere === undefined && w.local.ruleIds === undefined,
     JSON.stringify([w.local.everywhere, w.local.ruleIds]));
}

{
  // Every address a destination reached for is kept, newest first, once each.
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com" }, 7);
  await w.settle();
  for (const url of ["https://pop.example/a", "https://pop.example/b", "https://pop.example/a"]) {
    w.send({ type: "undirect:seen", kind: "window-open", base: "pop.example", host: "pop.example",
             url, blocked: true, learn: false, site: "site.com" }, 7);
    await w.settle();
  }
  const state = await w.send({ type: "undirect:popup", tabId: 7 }).find(Boolean);
  const row = state.rows.find((r) => r.base === "pop.example");
  ok("a row lists every address it reached for, newest first, once each",
     JSON.stringify(row?.urls) === JSON.stringify(["https://pop.example/a", "https://pop.example/b"]),
     JSON.stringify(row?.urls));
}

// A trip the page started with no press: the judgement content/guard.js asks
// for each `navigate` event the address bar could not have raised.
{
  const N = new Function(`${read("lib/site.js")};${read("lib/navigation.js")}; return globalThis.UndirectNavigation;`)();
  const table = { policy: "block", everywhere: {}, here: {} };
  const page = "https://www.site.com/article";
  const cases = [
    ["a scam page on load is stopped", { url: "https://iphone-risk.example/scan", pageUrl: page, table }, "steal", "no tap"],
    ["a trip in reply to Back is stopped and says so", { url: "https://ad.example/", pageUrl: page, table, afterBack: true }, "steal", "answered Back"],
    ["the same site is let through", { url: "https://cdn.site.com/next", pageUrl: page, table }, "allow"],
    ["a sign-in naming its way back is let through",
     { url: "https://accounts.google.com/o?redirect_uri=" + encodeURIComponent("https://www.site.com/cb"), pageUrl: page, table }, "allow"],
    ["a link shim naming where it goes is let through",
     { url: "https://news.example/story", pageUrl: "https://www.site.com/url?q=" + encodeURIComponent("https://news.example/story"), table }, "allow"],
    ["a destination the user allowed is let through",
     { url: "https://partner.example/", pageUrl: page, table: { ...table, here: { "partner.example": "allow" } } }, "allow"],
    ["allow as the default turns it off", { url: "https://ad.example/", pageUrl: page, table: { ...table, policy: "allow" } }, "allow"],
    ["a blocked destination is stopped by its rule", { url: "https://ad.example/", pageUrl: page,
      table: { ...table, policy: "allow", everywhere: { "ad.example": "block" } } }, "steal", "a rule says so"],
    ["an app link is not a web trip", { url: "itms-apps://apps.apple.com/app/id1", pageUrl: page, table }, "allow"],
  ];
  const wrong = cases.filter(([, args, ruling, because]) => {
    const v = N.judgeUnasked(args);
    return v.ruling !== ruling || (because && v.because !== because);
  });
  ok("a trip nobody pressed for is told from an honest one", wrong.length === 0,
     wrong.map(([name, args]) => `${name}: got ${JSON.stringify(N.judgeUnasked(args))}`).join("; "));
}

// No container app answering (a temporary extension in Safari's Developer
// settings): the background still has to answer a page within a few seconds.
{
  const w = world({ appSilent: true });
  const answer = await Promise.race([
    w.send({ type: "undirect:active" }, 7).find(Boolean),
    new Promise((r) => setTimeout(() => r("no answer"), 4000)),
  ]);
  ok("a silent app does not stop the background answering a page", answer !== "no answer" && answer?.active === true,
     JSON.stringify(answer));
}

// 1.1.0 turned the page note on. A stored false from before is the old
// default and flips once; a false set after that (the note's own "Don't show
// again") stays.
{
  const w = world({ settings: { banner: false } });
  await Promise.all(w.send({ type: "undirect:set", settings: { veto: true } }, 7));
  ok("an old install sees the note once 1.1.0 lands", w.local.settings.banner === true && w.local.noteDefaultOn === true,
     JSON.stringify(w.local.settings));
  await Promise.all(w.send({ type: "undirect:set", settings: { banner: false } }, 7));
  await Promise.all(w.send({ type: "undirect:set", settings: { veto: true } }, 7));
  ok("and turning it off afterwards sticks", w.local.settings.banner === false, JSON.stringify(w.local.settings));
}

// A note still up when the person's own navigation takes its page away is
// drawn again by the next page in the tab, with its count and its gear.
{
  const w = world();
  await w.settle();
  w.send({ type: "undirect:hello", site: "site.com", doc: "a" }, 7);
  await w.settle();
  w.send({ type: "undirect:noteUp", doc: "a", kind: "href-swap", base: "prize-hub.example", count: 2, offer: true }, 7);
  w.send({ type: "undirect:hello", site: "site.com", doc: "a" }, 7);
  await w.settle();
  ok("the page that drew the note is not told it again", w.calls.told.length === 0, JSON.stringify(w.calls.told));
  w.send({ type: "undirect:hello", site: "site.com", doc: "b" }, 7);
  await w.settle();
  const m = w.calls.told[0];
  ok("the page the person landed on draws it, with its count and gear",
     w.calls.told.length === 1 && m.type === "undirect:stopped" && m.carried === true && m.kind === "href-swap" &&
     m.base === "prize-hub.example" && m.count === 2 && m.offer === true && m.frameId === 0, JSON.stringify(w.calls.told));
  w.send({ type: "undirect:hello", site: "site.com", doc: "c" }, 7);
  await w.settle();
  ok("and only that page", w.calls.told.length === 1, JSON.stringify(w.calls.told));

  w.send({ type: "undirect:noteUp", doc: "c", kind: "href-swap", base: "prize-hub.example", count: 1, offer: false }, 7);
  w.send({ type: "undirect:noteGone", doc: "c" }, 7);
  w.send({ type: "undirect:hello", site: "other.example", doc: "d" }, 7);
  await w.settle();
  ok("a note that already went is not drawn again", w.calls.told.length === 1, JSON.stringify(w.calls.told));
}

// The note's Settings button asks the background to open the popup.
{
  const yes = await world().send({ type: "undirect:openPopup" }, 7).find(Boolean);
  const no = await world({ popupRefused: true }).send({ type: "undirect:openPopup" }, 7).find(Boolean);
  ok("the note's Settings button opens the popup, and says so when Safari will not",
     yes?.opened === true && no?.opened === false, JSON.stringify({ yes, no }));
}

// Guard off takes every block rule out of Safari, Guard on puts them back,
// and the record of what was blocked stays through both.
{
  const w = world({ stored: { everywhere: { "prize-hub.localhost": "block" } } });
  await w.settle();
  await w.send({ type: "undirect:rule", scope: "everywhere", base: "prize-hub.localhost", verdict: "block" }, 7)[0];
  await w.settle();
  const id = w.local.ruleIds?.["prize-hub.localhost"];
  ok("a block everywhere is a rule Safari holds", id !== undefined && w.dynamicRules.has(id),
     JSON.stringify([w.local.ruleIds, [...w.dynamicRules.keys()]]));
  await w.send({ type: "undirect:set", settings: { enabled: false } }, 7)[0];
  await w.settle();
  ok("Guard off leaves Safari holding no rule", w.dynamicRules.size === 0, JSON.stringify([...w.dynamicRules.keys()]));
  ok("and keeps the record", w.local.everywhere["prize-hub.localhost"] === "block" &&
     w.local.ruleIds["prize-hub.localhost"] === id, JSON.stringify([w.local.everywhere, w.local.ruleIds]));
  await w.send({ type: "undirect:set", settings: { enabled: true } }, 7)[0];
  await w.settle();
  ok("Guard on puts the same rule back",
     w.dynamicRules.get(id)?.condition.urlFilter === "||prize-hub.localhost", JSON.stringify([...w.dynamicRules.values()]));
}

{
  // Rules left in Safari while the Guard was off are cleared when the page
  // wakes; with the Guard on, a rule missing from Safari is restored.
  const stale = { id: 1000, priority: 1, action: { type: "block" }, condition: { urlFilter: "||prize-hub.localhost" } };
  const off = world({ settings: { enabled: false }, heldRules: [stale], stored: { ruleIds: { "prize-hub.localhost": 1000 } } });
  await off.settle();
  ok("waking with the Guard off clears a rule Safari kept", off.dynamicRules.size === 0, JSON.stringify([...off.dynamicRules.keys()]));
  const on = world({ stored: { ruleIds: { "prize-hub.localhost": 1000, "other.example": 1001 } }, heldRules: [stale] });
  await on.settle();
  ok("waking with the Guard on restores a missing one",
     on.dynamicRules.has(1000) && on.dynamicRules.get(1001)?.condition.urlFilter === "||other.example",
     JSON.stringify([...on.dynamicRules.keys()]));
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length} checks, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
