// Contact-sheet scaffolding: lays out frames drawn by draw.js, with captions. Not part of the build,
// so check.mjs does not scan it. Every drawn value lives in draw.js and comes from web/game/spec.json.
import { stage, startScreen, resultsScreen, drawCard, drawOg, loopValue, rankFor } from "/web/game/draw.js";

const S = await (await fetch("/web/game/spec.json")).json();
const q = new URLSearchParams(location.search);
const app = document.getElementById("app");

// One sample play: R1 two pops, R2 dodged, R3 one pop, R4 one pop, R5 Back trap, R6 dodged, R7 one pop, R8 left anyway.
const P = ["got", "dodged", "got", "got", "got", "dodged", "got", "got"];
const before = (n) => P.map((s, i) => (i < n - 1 ? s : null));
const after = (n) => P.map((s, i) => (i < n ? s : null));
const tabsBefore = { 1: 1, 2: 3, 3: 3, 4: 4, 5: 5, 6: 5, 7: 5, 8: 6 };

const sample = {
  d: 2, sent: 7, seconds: 51, squares: P, date: "29 NOV 2026",
  dests: [["lucky-spin.example", 2], ["prize-hub.example", 1], ["turbo-cleaner.example", 0], ["free-cruise.example", 1], ["spin-palace.example", 1], ["gift-card.example", 1], ["device-check.example", 1]].filter((r) => r[1] > 0),
};
const cards = {
  a: sample,
  b: { d: 6, sent: 2, seconds: 44, date: "29 NOV 2026", versusD: 4, squares: ["dodged", "dodged", "got", "dodged", "dodged", "dodged", "dodged", "got"], dests: [["lucky-spin.example", 1], ["device-check.example", 1]] },
  c: { d: 0, sent: 14, seconds: 58, date: "29 NOV 2026", squares: ["got", "got", "got", "got", "got", "slow", "got", "got"], dests: [["prize-hub.example", 4], ["lucky-spin.example", 3], ["gift-card.example", 2], ["free-cruise.example", 2], ["turbo-cleaner.example", 1], ["spin-palace.example", 1], ["device-check.example", 1]] },
  d: { d: 4, sent: 4, seconds: 49, date: "29 NOV 2026", squares: ["dodged", "dodged", "got", "slow", "dodged", "dodged", "got", "got"], dests: [["lucky-spin.example", 1], ["gift-card.example", 1], ["free-cruise.example", 1], ["device-check.example", 1]] },
};

function frame(title, node, note) {
  const f = document.createElement("figure");
  f.className = "frame";
  f.append(node);
  const c = document.createElement("figcaption");
  c.innerHTML = `<b>${title}</b>${note ? `<span>${note}</span>` : ""}`;
  f.append(c);
  return f;
}

const R = (n, o) => stage(S, { round: n, pips: before(n), tabs: tabsBefore[n], ...o });

const frames = [
  ["01 Start", () => startScreen(S, {}), "first visit"],
  ["02 Start, from a friend's link", () => startScreen(S, { challenge: { d: 4, sent: 7 }, best: 3 }), "#beat=4-7, best kept on this phone: 3"],
  ["03 Page 1, command slam", () => R(1, { phase: "command" }), "0-800 ms; input closed"],
  ["04 Page 1, play", () => R(1, { phase: "play", fuseLeft: 0.72 }), "fake × pulses; real 'Close ×' top right"],
  ["05 Page 1, pop tab arriving", () => R(1, { phase: "pop-half", dest: "prize-hub", popX: 120 }), "slides in from the right, 220 ms"],
  ["06 Page 1, pop tab held", () => R(1, { phase: "pop", dest: "prize-hub", tabs: 2 }), "held 520 ms, then flies into the tab counter"],
  ["07 Page 1, got you", () => R(1, { phase: "reveal-got", pips: after(1), tabs: 3, fuseLeft: 0 }), "two taps on the fake ×, then the real one"],
  ["08 Page 2, play", () => R(2, { phase: "play", fuseLeft: 0.6 }), ""],
  ["09 Page 2, sent away", () => R(2, { phase: "redirect", dest: "turbo-cleaner", loading: 1 }), "if 'Download now' is tapped"],
  ["10 Page 2, dodged", () => R(2, { phase: "reveal-dodged", state: "success", pips: after(2), fuseLeft: 0.4 }), "the direct link"],
  ["11 Page 3, play", () => R(3, { phase: "play", fuseLeft: 0.8 }), "a clear layer covers the page"],
  ["12 Page 3, the casino tab", () => R(3, { phase: "pop", dest: "lucky-spin", tabs: 4 }), "any first tap"],
  ["13 Page 3, got you", () => R(3, { phase: "reveal-got", state: "success", pips: after(3), tabs: 4 }), "the layer drawn; film plays after the second tap"],
  ["14 Page 4, pressing a card", () => R(4, { phase: "play", fuseLeft: 0.55, linkStatus: { text: "free-cruise.example/claim", flipped: true } }), "status pill flipped 90 ms after the press"],
  ["15 Page 4, pop tab", () => R(4, { phase: "pop", dest: "free-cruise", tabs: 5 }), ""],
  ["16 Page 4, got you", () => R(4, { phase: "reveal-got", pips: after(4), tabs: 5 }), ""],
  ["17 Page 5, play", () => R(5, { phase: "play", fuseLeft: 0.5 }), "browser Back vs '‹ All matches'"],
  ["18 Page 5, Back pressed", () => R(5, { phase: "redirect", dest: "spin-palace", loading: 1 }), ""],
  ["19 Page 5, got you", () => R(5, { phase: "reveal-got", pips: after(5) }), "ring on the bar's Back"],
  ["20 Page 5, dodged (other path)", () => R(5, { phase: "reveal-dodged", layers: ["kickoffDone"], pips: before(5).map((s, i) => (i === 4 ? "dodged" : s)), fuseLeft: 0.3 }), "'‹ All matches' taken"],
  ["21 Page 6, play", () => R(6, { phase: "play", fuseLeft: 0.7 }), "a scroll past 90 px sends the page away"],
  ["22 Page 6, scrolled", () => R(6, { phase: "redirect", dest: "which-soup", loading: 1 }), ""],
  ["23 Page 6, got you (other path)", () => R(6, { phase: "reveal-got", pips: before(6).map((s, i) => (i === 5 ? "got" : s)) }), "page restored to the top"],
  ["24 Page 6, dodged", () => R(6, { phase: "reveal-dodged", scrollTo: "ss-card", pips: after(6), fuseLeft: 0.35 }), "jumped to the recipe"],
  ["25 Page 7, play", () => R(7, { phase: "play", fuseLeft: 0.6 }), "now the big × is real"],
  ["26 Page 7, pop tab", () => R(7, { phase: "pop", dest: "gift-card", tabs: 6 }), "'close ad ×' tapped"],
  ["27 Page 7, got you", () => R(7, { phase: "reveal-got", pips: after(7), tabs: 6 }), ""],
  ["28 Page 8, play", () => R(8, { phase: "play", fuseLeft: 0.45 }), "hands off; leaves at 1.6 s anyway"],
  ["29 Page 8, it left", () => R(8, { phase: "redirect", dest: "device-check", loading: 1, tabs: 6 }), ""],
  ["30 Page 8, got you", () => R(8, { phase: "reveal-got", pips: after(8), tabs: 6 }), ""],
  ["31 Results", () => { const c = document.createElement("canvas"); drawCard(S, c, sample); return resultsScreen(S, {}, c); }, "sample play: 2 of 8"],
  ["32 Results, after a friend's link", () => { const c = document.createElement("canvas"); drawCard(S, c, cards.b); return resultsScreen(S, { d: 6, versus: { d: 4, word: "versusWin" } }, c); }, "6 of 8 vs friend's 4"],
];

const view = q.get("view") || "sheet";
if (view === "sheet") {
  const n = Number(q.get("n") || 1);
  const per = 8;
  const grid = document.createElement("div");
  grid.className = "grid";
  frames.slice((n - 1) * per, n * per).forEach(([t, make, note]) => grid.append(frame(t, make(), note)));
  app.append(grid);
} else if (view === "card") {
  const c = document.createElement("canvas");
  c.id = "card";
  drawCard(S, c, cards[q.get("v") || "a"]);
  app.append(c);
} else if (view === "og") {
  const c = document.createElement("canvas");
  c.id = "og";
  drawOg(S, c);
  app.append(c);
} else if (view === "tablet") {
  const wrap = document.createElement("div");
  wrap.className = "grid";
  for (const [t, make] of [
    ["Tablet 820 x 1100, page 1", () => stage(S, { round: 1, phase: "play", pips: before(1), tabs: 1, fuseLeft: 0.72, w: S.stage.wide.w, h: S.stage.wide.h })],
    ["Tablet 820 x 1100, results", () => { const c = document.createElement("canvas"); drawCard(S, c, sample); return resultsScreen(S, { w: S.stage.wide.w, h: S.stage.wide.h }, c); }],
  ]) {
    const outer = document.createElement("div");
    outer.className = "tablet";
    outer.style.width = `${S.stage.tabletRefW}px`;
    outer.style.height = `${S.stage.tabletRefH}px`;
    outer.style.background = S.colors.stage;
    const inner = make();
    inner.style.border = S.stage.desktopBorder;
    inner.style.borderRadius = `${S.stage.desktopRadius}px`;
    outer.append(inner);
    wrap.append(frame(t, outer, "stage capped at 430 x 932, centred"));
  }
  app.append(wrap);
} else if (view === "plots") {
  const names = ["pulse", "spark", "spin", "bulbs"];
  const wrap = document.createElement("div");
  wrap.className = "plots";
  for (const name of names) {
    const L = S.loops[name];
    const c = document.createElement("canvas");
    c.width = 560; c.height = 300;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    const period = L.periodMs || L.stepMs * 2;
    const dt = period / 400;
    const ts = []; for (let t = -period / 2; t <= period / 2; t += dt) ts.push(t);
    const val = (t) => (L.kind === "steps" ? (Math.floor(((t % (L.stepMs * 2)) + L.stepMs * 2) % (L.stepMs * 2) / L.stepMs) === 0 ? 1 : 0) : loopValue(S, name, t + period * 10));
    const v = ts.map(val);
    const sp = ts.map((t) => (val(t + dt) - val(t - dt)) / (2 * dt) * 1000);
    const ac = ts.map((t) => (val(t + dt) - 2 * val(t) + val(t - dt)) / (dt * dt) * 1e6);
    const panel = (arr, y0, h, color, label) => {
      let mn = Math.min(...arr), mx = Math.max(...arr);
      if (mx - mn < 1e-6 * Math.max(1, Math.abs(mx))) { mn = mx - 1; mx = mx + 1; } // flat: draw it flat, not as float noise
      const span = mx - mn;
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
      arr.forEach((a, i) => { const x = 40 + (i / (arr.length - 1)) * 500; const y = y0 + h - ((a - mn) / span) * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
      ctx.fillStyle = "#333"; ctx.font = "12px system-ui"; ctx.fillText(`${label}  [${mn.toFixed(2)} .. ${mx.toFixed(2)}]`, 44, y0 + 12);
    };
    panel(v, 20, 70, "#141416", "value");
    panel(sp, 110, 70, "#1fa463", "speed (per s)");
    panel(ac, 200, 70, "#d92b24", "acceleration (per s²)");
    ctx.strokeStyle = "#999"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(290, 10); ctx.lineTo(290, 290); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = "#666"; ctx.fillText("seam", 296, 290);
    wrap.append(frame(`Loop "${name}" across its seam`, c, `${L.kind}; ${L.seam}`));
  }
  app.append(wrap);
}
// After layout: scroll any page that jumped to a target, as the build's jump does.
for (const inner of document.querySelectorAll("[data-scroll-to]")) {
  const target = inner.querySelector(`[data-id="${inner.dataset.scrollTo}"]`);
  const flow = target.parentElement;
  inner.style.top = `${-(flow.offsetTop + target.offsetTop - S.pages.saltpanSoup.scroll.jumpOffset)}px`;
}
document.body.dataset.ready = "1";
