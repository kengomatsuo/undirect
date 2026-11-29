// The Tap Test runner, shared by every trap page in /demo/tap/ and by /tap-test/.
//
// A trap that gets through lands on a stand-in page on its own site
// (taptest-<key>.pages.dev). That page tells the recorder it loaded, and this
// script asks the recorder, so the score never depends on what the blocker
// shows or on the person saying what happened. Each trap has its own
// destination site, so a block learned on one trap cannot answer for the next.
// The recorder keeps the key, the time and the run's random code, nothing else
// (tap-test/recorder/src/index.ts). Words come from words.js, which the site
// build writes from web/_generator/trap_strings/en-only.json.
(() => {
  const RECORDER = "https://tap-record.kennethfang1000.workers.dev";
  const STORE = "undirect-tap-test";
  const VERSION = "1.0";
  const KEYS = ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "c1", "c2"];
  const AD = { t1: "popunder", t2: "overlay", t4: "linkswap", t5: "scrollredirect", t6: "backtrap", t7: "fakeclose", t8: "tabunder" };
  // A real tab-under landed about 20 s after the tap (docs/research/real-trap-sites.md).
  const WAIT = { t8: 30000 };
  const W = () => window.TAP_WORDS || {};

  const read = () => {
    try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch { return null; }
  };
  const write = (state) => localStorage.setItem(STORE, JSON.stringify(state));
  const code = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join("");
  const fresh = () => ({ run: code(), started: new Date().toISOString(), results: {}, times: {}, pending: null, blocker: "" });
  const state = () => {
    const s = read();
    if (s) return s;
    const n = fresh();
    write(n);
    return n;
  };
  const reset = () => { const n = fresh(); write(n); return n; };
  // Running one trap again gets a new run code, so the recorder's earlier hit cannot answer for it.
  const forget = (key) => {
    const s = state();
    delete s.results[key];
    delete s.times[key];
    s.pending = null;
    s.run = code();
    write(s);
  };

  const pagePath = (key) => `/demo/tap/${KEYS.indexOf(key) + 1}/`;
  const number = (key) => (key.startsWith("c") ? Number(key[1]) : Number(key[1]));
  const dest = (key) => `https://taptest-${key}.pages.dev/?s=${state().run}&k=${key}&o=${encodeURIComponent(location.origin)}`;

  const hits = async (run) => {
    try {
      const r = await fetch(`${RECORDER}/s/${run}`, { cache: "no-store" });
      return (await r.json()).hits || {};
    } catch {
      return null;
    }
  };

  // Polls the recorder until the key shows up or the wait runs out. Returns the
  // time it landed, false if it never did, or null if the recorder is out of reach.
  const landed = async (key, waitMs) => {
    const run = state().run;
    const until = Date.now() + waitMs;
    for (;;) {
      const h = await hits(run);
      if (h && key in h) return h[key];
      if (Date.now() >= until) return h === null ? null : false;
      await new Promise((r) => setTimeout(r, 900));
    }
  };

  const verdict = (key, at) => (key.startsWith("c") ? (at ? "worked" : "blocked") : at ? "through" : "stopped");

  const save = (key, result, at) => {
    const s = state();
    s.results[key] = result;
    if (at) s.times[key] = at;
    if (s.pending && s.pending.key === key) s.pending = null;
    write(s);
  };

  // A trap left waiting by a page that unloaded (the tab was sent away, or Back
  // left the page) is judged on the next Tap Test page that loads.
  const settlePending = async (exceptKey) => {
    const s = read();
    if (!s || !s.pending || s.pending.key === exceptKey) return;
    const key = s.pending.key;
    const at = await landed(key, 2500);
    if (at !== null) save(key, verdict(key, at), at);
  };

  const nextKey = (key) => {
    const s = state();
    return KEYS.find((k) => k !== key && !s.results[k]) || null;
  };

  const bar = () => {
    let el = document.getElementById("tap-bar");
    if (el) return el;
    el = document.createElement("aside");
    el.id = "tap-bar";
    el.setAttribute("aria-live", "polite");
    document.body.prepend(el);
    return el;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const label = (key) => {
    const w = W();
    return key.startsWith("c") ? w.tap_bar_control.replace("{n}", number(key)) : w.tap_bar_trap.replace("{n}", number(key));
  };
  const doText = (key) => (key.startsWith("c") ? W()[`tap_control${number(key)}_do`] : W()[`tap_trap${number(key)}_do`]);
  const time = (at) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const showVerdict = (key, result, at) => {
    const w = W();
    const detail = result === "through" && at ? w.tap_state_through_detail.replace("{time}", time(at)) : result === "blocked" ? w.tap_state_blocked_detail : "";
    const nk = nextKey(key);
    const next = nk ? `<a class="tap-go" href="${pagePath(nk)}">${esc(w.tap_next)}</a>` : "";
    bar().className = result;
    bar().innerHTML = `<p class="tap-head">${esc(label(key))}</p><p class="tap-verdict">${esc(w[`tap_state_${result}`])}</p>`
      + (detail ? `<p class="tap-detail">${esc(detail)}</p>` : "")
      + `<p class="tap-links"><a class="tap-back" href="/tap-test/">${esc(w.tap_bar_back)}</a>${next}</p>`;
  };

  const judge = async (key) => {
    const w = W();
    bar().className = "checking";
    bar().innerHTML = `<p class="tap-head">${esc(label(key))}</p><p class="tap-verdict">${esc(w.tap_state_checking)}</p><p class="tap-detail">${esc(w.tap_state_checking_detail)}</p>`;
    const at = await landed(key, WAIT[key] || 8000);
    if (at === null) {
      bar().innerHTML = `<p class="tap-head">${esc(label(key))}</p><p class="tap-verdict">${esc(w.tap_state_notrun)}</p><p class="tap-links"><a class="tap-back" href="/tap-test/">${esc(w.tap_bar_back)}</a></p>`;
      return;
    }
    const result = verdict(key, at);
    save(key, result, at);
    showVerdict(key, result, at);
  };

  let judging = false;
  // Called by a trap page once its trap has had its chance.
  const attempted = (key) => {
    const s = state();
    if (s.results[key] || judging) return;
    judging = true;
    s.pending = { key, at: Date.now() };
    write(s);
    judge(key);
  };

  // Marks a trap as started without judging it yet: the Back trap is judged
  // when Back is pressed, or on the next page if Back left this one.
  const pend = (key) => {
    const s = state();
    if (s.results[key] || s.pending) return;
    s.pending = { key, at: Date.now() };
    write(s);
  };

  // Called by each trap page with its key.
  const run = async ({ key }) => {
    const foot = document.querySelector(".fiction[data-site]");
    if (foot) foot.textContent = W().tap_site_footer.replace("{site}", foot.dataset.site);
    await settlePending(key);
    const s = state();
    if (s.pending && s.pending.key === key && new URLSearchParams(location.search).has("back")) {
      judge(key);
      return;
    }
    if (s.results[key]) {
      showVerdict(key, s.results[key], s.times[key]);
      return;
    }
    bar().className = "waiting";
    bar().innerHTML = `<p class="tap-head">${esc(label(key))}</p><p class="tap-do">${esc(doText(key))}</p>`;
    if (AD[key]) DEMO.loadAd(AD[key], dest(key));
  };

  window.TAP = { KEYS, VERSION, RECORDER, state, read, write, reset, forget, dest, hits, run, attempted, pend, settlePending, pagePath, landed };
})();
