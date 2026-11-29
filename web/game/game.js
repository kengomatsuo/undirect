// Tap Trap: the game engine. Every size, colour, time and word comes from spec.json; the screens
// are drawn by draw.js (shared with the design mock in docs/plans/app-store-growth/game/mock).
// The game never performs a trick for real: no window.open, no location change, no history calls,
// no requests. Every "tab" and "redirect" is an element inside the stage.
import {
  fill, times, pageCanvas, geometry, hud, browserBar, commandBand, reveal, startScreen,
  resultsScreen, drawCard, rankFor, icon,
} from "./draw.js";

const S = await (await fetch(new URL("spec.json", import.meta.url))).json();
const app = document.getElementById("app");
const T = S.timing;
const C = S.colors;
const PC = S.stage.pageCanvas;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- storage ----------
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
let soundOn = store.get(S.storage.sound) !== S.sound.toggle.off;
const parsePair = (v) => {
  const m = /^(\d+)-(\d+)$/.exec(v || "");
  if (!m) return null;
  const d = +m[1], sent = +m[2];
  return d <= S.links.hashDodgedMax && sent <= S.links.hashSentMax ? { d, sent } : null;
};
const challenge = parsePair(new URLSearchParams(location.hash.slice(1)).get(S.links.hashKey));
const best = () => parsePair(store.get(S.storage.best));
const better = (a, b) => !b || a.d > b.d || (a.d === b.d && a.sent < b.sent);

// ---------- clock: game time stops while paused ----------
let paused = false, pauseAt = 0, pausedFor = 0;
const now = () => (paused ? pauseAt : performance.now()) - pausedFor;
let timers = [];
const hooks = new Set();
function after(ms, fn) { const t = { at: now() + ms, fn }; timers.push(t); return t; }
function clearTimers() { timers = []; hooks.clear(); }
function tick() {
  if (!paused) {
    const t = now();
    const due = timers.filter((x) => x.at <= t).sort((a, b) => a.at - b.at);
    if (due.length) timers = timers.filter((x) => x.at > t);
    for (const x of due) x.fn();
    for (const h of [...hooks]) h(t);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---------- helpers ----------
const px = (v) => `${v}px`;
function el(tag, style, parent) {
  const d = document.createElement(tag);
  Object.assign(d.style, style || {});
  if (parent) parent.append(d);
  return d;
}
// With Reduce Motion every move becomes a cross-fade: the end transform is applied at once and
// only opacity changes over the same time.
function anim(node, frames, ms, easing = "linear", delay = 0) {
  if (!node) return null;
  if (reduce.matches && frames.some((f) => f.transform)) {
    const end = frames[frames.length - 1].transform;
    frames = frames.map((f) => ({ ...f, transform: end }));
    if (!frames.some((f) => f.opacity !== undefined)) frames = frames.map((f) => ({ transform: f.transform }));
  }
  return node.animate(frames, { duration: ms, easing: S.easing[easing] || easing, delay, fill: "both" });
}
function rectIn(node, host) {
  const a = node.getBoundingClientRect(), b = host.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
}
// cubic-bezier(x1, y1, x2, y2) as a function of progress, for the page's own scroll.
function bezier(str) {
  const [x1, y1, x2, y2] = str.match(/-?[\d.]+/g).map(Number);
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (at(x1, x2, m) < x) lo = m; else hi = m; }
    return at(y1, y2, (lo + hi) / 2);
  };
}

// ---------- sound: synthesised, no files ----------
let ac = null, master = null;
function unlockAudio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = S.sound.master;
      master.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
  } catch { ac = null; }
}
function tone(wave, hz, at, attack, decay, gain, vibrato) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = wave;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + attack / 1000);
  g.gain.exponentialRampToValueAtTime(0.0001, at + (attack + decay) / 1000);
  if (vibrato) {
    const l = ac.createOscillator(), lg = ac.createGain();
    l.frequency.value = vibrato.hz;
    lg.gain.value = vibrato.depth;
    l.connect(lg).connect(o.frequency);
    l.start(at); l.stop(at + (attack + decay) / 1000 + 0.05);
  }
  o.connect(g).connect(master);
  o.start(at); o.stop(at + (attack + decay) / 1000 + 0.05);
}
function play(name) {
  if (!soundOn || !ac || ac.state !== "running") return;
  const v = S.sound.voices[name];
  if (!v) return;
  const t0 = ac.currentTime + 0.005;
  if (v.wave === "noise") {
    const len = Math.ceil(ac.sampleRate * (v.attackMs + v.decayMs) / 1000) + 64;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; bp.type = "bandpass"; bp.frequency.value = v.bandpassHz; bp.Q.value = v.q;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(v.gain, t0 + v.attackMs / 1000);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (v.attackMs + v.decayMs) / 1000);
    src.connect(bp).connect(g).connect(master);
    src.start(t0);
    return;
  }
  if (v.durMs) { // prize fanfare: held notes with vibrato
    let at = t0;
    v.notesHz.forEach((hz, i) => {
      tone(v.wave, hz, at, v.attackMs, v.durMs[i], v.gain, { hz: v.vibratoHz, depth: v.vibratoDepthHz });
      at += v.durMs[i] / 1000;
    });
    return;
  }
  v.notesHz.forEach((hz, i) => {
    const at = t0 + (v.offsetsMs ? v.offsetsMs[i] : i * v.stepMs) / 1000;
    tone(v.wave, hz, at, v.attackMs, v.decayMs, v.gain);
    if (v.overtone) tone(v.overtone.wave, hz * v.overtone.ratio, at, v.attackMs, v.decayMs, v.overtone.gain);
  });
  if (v.coin) tone(v.coin.wave, v.coin.hz, t0 + v.coin.atMs / 1000, v.attackMs, v.coin.decayMs, v.coin.gain);
}

// ---------- haptics: Android vibrate; Safari's switch tick where it exists ----------
let tickLabel = null;
function haptic(name) {
  const pattern = S.haptics.android[name];
  try { if (pattern && navigator.vibrate) { navigator.vibrate(pattern); return; } } catch {}
  if (!S.haptics.ios.events.includes(name)) return;
  try {
    if (!tickLabel) {
      tickLabel = el("label", { position: "fixed", left: "-100px", top: "0", opacity: "0", pointerEvents: "none" }, document.body);
      const i = el("input", {}, tickLabel);
      i.type = "checkbox";
      i.setAttribute("switch", "");
      tickLabel.setAttribute("aria-hidden", "true");
    }
    tickLabel.click();
  } catch {}
}

// ---------- the stage ----------
let W = 0, H = 0, g = null;
let root, hudR, barR, vp, holder, fuseR, statusPill;
let phase = "start"; // start | play | end
let game = null, R = null, rs = null;

function size() {
  W = app.clientWidth;
  H = app.clientHeight;
  g = geometry(S, W, H);
}

function pipStates() { return S.rounds.map((_, i) => (game && game.results[i]) || null); }

function soundButton(btn) {
  btn.setAttribute("aria-label", soundOn ? S.copy.hud.soundOn : S.copy.hud.soundOff);
  btn.replaceChildren(icon(S, soundOn ? "soundOn" : "soundOff", S.stage.hud.sound.icon, C.ink));
  btn.onclick = (e) => {
    e.stopPropagation();
    soundOn = !soundOn;
    store.set(S.storage.sound, soundOn ? S.sound.toggle.on : S.sound.toggle.off);
    if (soundOn) unlockAudio();
    soundButton(btn);
  };
}

function updatePips() {
  if (!hudR || !hudR.pips) return;
  [...hudR.pips.children].forEach((p, i) => {
    const st = game.results[i];
    p.style.background = st ? C[st] : C.pipEmpty;
    p.setAttribute("aria-label", fill(S.copy.hud.pip, { n: i + 1, state: S.copy.hud.pipStates[st || "todo"] }));
    p.setAttribute("role", "img");
  });
}

function buildStage() {
  size();
  app.replaceChildren();
  root = el("div", { position: "relative", width: px(W), height: px(H), background: C.stage, overflow: "hidden", fontFamily: S.fonts.sys, color: C.ink }, app);
  hudR = hud(S, root, { pill: "", pips: pipStates(), soundOff: !soundOn });
  soundButton(hudR.snd);
  updatePips();
  barR = browserBar(S, root, { address: "", tabs: game.tabs, loading: 0 });
  barR.back.setAttribute("aria-label", "Back");
  barR.back.onclick = onBack;
  barR.addr.setAttribute("aria-live", "polite");
  vp = el("div", { position: "absolute", borderRadius: px(S.stage.viewport.r), overflow: "hidden", background: C.sunken }, root);
  holder = el("div", { position: "absolute", left: px(0), top: px(0), width: px(PC.w), height: px(PC.h), transformOrigin: "0 0" }, vp);
  const f = S.stage.fuse;
  const track = el("div", { position: "absolute", height: px(f.h), borderRadius: px(f.r), background: C.fuseTrack }, root);
  const fillEl = el("div", { position: "absolute", left: px(0), top: px(0), height: px(f.h), borderRadius: px(f.r), background: C.fuse }, track);
  const spark = el("div", {
    position: "absolute", top: px(f.h / 2 - f.sparkD / 2), width: px(f.sparkD), height: px(f.sparkD),
    borderRadius: px(f.sparkD / 2), background: C.spark, boxShadow: f.sparkGlow, display: "none",
  }, track);
  fuseR = { track, fillEl, spark };
  root.addEventListener("pointerdown", onStageDown, true);
  root.addEventListener("click", onStageClick);
  layout();
}

function layout() {
  vp.style.left = px(g.vpLeft); vp.style.top = px(g.vpTop); vp.style.width = px(g.vpW); vp.style.height = px(g.vpH);
  holder.style.left = px(g.pageLeft);
  holder.style.transform = `scale(${g.s})`;
  Object.assign(fuseR.track.style, { left: px(g.vpLeft), top: px(g.fuseTop), width: px(g.vpW) });
  setFuse(rs && rs.fuseLeft !== undefined ? rs.fuseLeft : 1);
}

function setFuse(left) {
  const f = S.stage.fuse;
  fuseR.fillEl.style.width = px(g.vpW * left);
  fuseR.fillEl.style.background = R && left * R.fuseMs < f.endMs ? C.fuseEnd : C.fuse;
  const show = left > 0 && left < 1;
  fuseR.spark.style.display = show ? "block" : "none";
  if (show) {
    fuseR.spark.style.left = px(g.vpW * left - f.sparkD / 2);
    if (!reduce.matches) {
      const L = S.loops.spark;
      fuseR.spark.style.opacity = L.base + L.amp * Math.sin((now() / L.periodMs) * Math.PI * 2);
    }
  }
}

// ---------- a page in the holder ----------
let elById = new Map();
const loopHooks = new Set();

function startLoops(canvas, layers) {
  if (reduce.matches) return;
  for (const name of layers) {
    const page = S.pages[name] || S.destinations[name];
    for (const e of page.elements) {
      if (!e.loop) continue;
      const node = canvas.querySelector(`[data-id="${e.id}"]`);
      if (!node) continue;
      const L = S.loops[e.loop];
      const base = node.style.transform || "";
      if (L.kind === "sine" && L.property === "scale") {
        const hi = L.base + L.amp, lo = L.base - L.amp;
        node.animate([{ transform: `${base} scale(${L.base})` }, { transform: `${base} scale(${hi})` }, { transform: `${base} scale(${L.base})` }, { transform: `${base} scale(${lo})` }, { transform: `${base} scale(${L.base})` }],
          { duration: L.periodMs, iterations: Infinity, easing: "linear" });
      } else if (L.kind === "constant") {
        node.animate([{ transform: `${base} rotate(0deg)` }, { transform: `${base} rotate(${L.degPerPeriod}deg)` }], { duration: L.periodMs, iterations: Infinity });
      } else if (e.loop === "bulbs") {
        const h = (t) => {
          if (!node.isConnected) { hooks.delete(h); return; }
          const odd = Math.floor(t / L.stepMs) % 2;
          [...node.children].forEach((b, i) => { b.style.background = (i + odd) % 2 ? e.off : e.on; });
        };
        hooks.add(h);
      } else if (e.loop === "blink") {
        const h = (t) => {
          if (!node.isConnected) { hooks.delete(h); return; }
          node.style.opacity = Math.floor(t / L.stepMs) % 2 ? L.low : 1;
        };
        hooks.add(h);
      }
    }
  }
}

function makePage(layers, opts = {}) {
  const c = pageCanvas(S, layers, opts);
  const inner = c.firstChild;
  for (const name of layers) {
    const page = S.pages[name] || S.destinations[name];
    for (const e of page.elements) {
      if (opts.removed && opts.removed.has(e.id)) inner.querySelector(`[data-id="${e.id}"]`)?.remove();
      const node = inner.querySelector(`[data-id="${e.id}"]`);
      if (!node) continue;
      if (e.role === "trap" || e.role === "trap2" || e.role === "honest") {
        node.setAttribute("role", e.href ? "link" : "button");
        if (e.aria) node.setAttribute("aria-label", e.aria);
      }
      if (e.hitPad && !(opts.removed && opts.removed.has(e.id))) {
        const p = el("div", { position: "absolute", left: px(e.x - e.hitPad), top: px(e.y - e.hitPad), width: px(e.w + 2 * e.hitPad), height: px(e.h + 2 * e.hitPad) }, inner);
        p.dataset.id = e.id;
        p.dataset.layer = name;
      }
      node.dataset.layer = name;
    }
  }
  startLoops(c, layers);
  return c;
}

function showPage(layers, opts) {
  const c = makePage(layers, opts);
  holder.querySelectorAll("[data-page]").forEach((n) => n.remove());
  c.dataset.page = "1";
  holder.prepend(c);
  elById = new Map();
  for (const name of layers) for (const e of (S.pages[name] || S.destinations[name]).elements) elById.set(e.id, e);
  return c;
}

function destCanvas(id) {
  const c = makePage([id], { dest: true });
  c.dataset.dest = id;
  return c;
}

function showStatus(text, flipped) {
  hideStatus();
  const ls = S.stage.linkStatus;
  statusPill = el("div", {
    position: "absolute", left: px(ls.x), top: px(ls.y), height: px(ls.h), maxWidth: px(ls.maxW), borderRadius: px(ls.r),
    padding: `0 ${px(ls.padX)}`, background: C.linkStatus, color: flipped ? C.linkStatusFlip : C.linkStatusInk,
    font: `${px(ls.size)}/${px(ls.h)} ${S.fonts.mono}`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", pointerEvents: "none",
  }, holder);
  statusPill.textContent = text;
}
function hideStatus() { if (statusPill) { statusPill.remove(); statusPill = null; } }

// ---------- the game ----------
function newGame() {
  game = { results: [], sent: 0, tabs: S.stage.bar.tabs.start, trips: new Map(), lastPop: null, t0: 0, seconds: 0 };
}

function startGame() {
  unlockAudio();
  newGame();
  phase = "play";
  buildStage();
  game.t0 = now();
  startRound(0);
}

function startRound(i) {
  R = S.rounds[i];
  rs = { i, pops: 0, sent: false, ended: false, input: false, busy: false, fuseLeft: 1, swapped: new Set(), removed: new Set(), left: false, press: null };
  hudR.pill.style.visibility = "hidden";
  hudR.pill.textContent = S.copy.commands[R.id];
  barR.addr.textContent = R.address;
  const page = showPage(R.layers);
  if (R.id === "scroll") setupScroll(page);
  holder.style.touchAction = R.id === "scroll" ? "pan-y" : "none";
  setFuse(1);

  // The order card slams in, holds, then flies into the HUD's pill.
  const dim = el("div", { position: "absolute", inset: px(0), background: `rgba(0,0,0,${T.command.pageDim})` }, vp);
  const band = commandBand(S, root, W, g, R);
  band.setAttribute("role", "status");
  play("command");
  anim(band, [{ transform: `rotate(${S.command.fromRot}deg) scale(${S.command.fromScale})` }, { transform: `rotate(${S.command.rot}deg) scale(1)` }], T.command.slamMs, "slam");
  after(T.command.holdUntilMs, () => {
    const p = rectIn(hudR.pill, root);
    const bx = W / 2, by = g.vpTop + g.vpH / 2;
    const dx = p.x + p.w / 2 - bx, dy = p.y + p.h / 2 - by;
    anim(band, [{ transform: `rotate(${S.command.rot}deg) scale(1)`, opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(${p.h / S.command.bandH})`, opacity: 0 }], T.command.toPillMs, "standard");
    anim(dim, [{ opacity: 1 }, { opacity: 0 }], T.command.toPillMs, "standard");
  });
  after(T.inputOpensAtMs, () => {
    band.remove(); dim.remove();
    hudR.pill.style.visibility = "visible";
    rs.input = true;
    if (R.id === "scroll") page.style.overflowY = "auto";
    startFuse();
    if (R.effect === "selfRedirect") after(R.leaveAtMs, () => leaveBySelf(false));
  });
}

function startFuse() {
  const start = now();
  let nextTick = R.fuseMs - S.stage.fuse.endMs;
  rs.fuseOn = true;
  const h = (t) => {
    if (!rs.fuseOn) { hooks.delete(h); return; }
    const elapsed = t - start;
    rs.fuseLeft = Math.max(0, 1 - elapsed / R.fuseMs);
    setFuse(rs.fuseLeft);
    if (elapsed >= nextTick && rs.fuseLeft > 0) { play("fuseTick"); nextTick += S.sound.voices.fuseTick.everyMs; }
    if (elapsed >= R.fuseMs) { rs.fuseOn = false; hooks.delete(h); fuseOut(); }
  };
  hooks.add(h);
}
function stopFuse() { rs.fuseOn = false; }

function fuseOut() {
  if (rs.ended || rs.redirecting) return;
  endRound(rs.pops ? "got" : "slow");
}

function trip(destId) {
  const addr = S.destinations[destId].address;
  game.sent++;
  game.trips.set(addr, (game.trips.get(addr) || 0) + 1);
}

function nextPopDest() {
  if (rs.pops === 1) return R.dest;
  const pool = S.popPool;
  let k = (pool.indexOf(game.lastPop) + 1) % pool.length;
  return pool[k];
}

function pop() {
  rs.pops++;
  const id = nextPopDest();
  game.lastPop = id;
  trip(id);
  rs.busy = true;
  const dest = S.destinations[id];
  const dc = destCanvas(id);
  holder.append(dc);
  barR.addr.textContent = dest.address;
  play(dest.voice);
  haptic("pop");
  anim(dc, [{ transform: `translateX(${PC.w}px)` }, { transform: "translateX(0)" }], T.pop.inMs, "popIn");
  after(T.pop.inMs + T.pop.holdMs, () => {
    const tb = rectIn(barR.tabs, root);
    const hb = rectIn(holder, root);
    const k = hb.w / PC.w;
    const tx = (tb.x + tb.w / 2 - hb.x) / k - PC.w / 2;
    const ty = (tb.y + tb.h / 2 - hb.y) / k - PC.h / 2;
    dc.style.transformOrigin = "50% 50%";
    anim(dc, [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${tx}px, ${ty}px) scale(${T.pop.flyToScale})` }], T.pop.outMs, "popOut");
  });
  after(T.pop.inMs + T.pop.holdMs + T.pop.outMs, () => {
    dc.remove();
    if (!rs.redirecting) barR.addr.textContent = R.address;
    game.tabs++;
    barR.tabs.textContent = String(game.tabs);
    barR.tabs.animate([{ transform: "scale(1)" }, { transform: `scale(${T.pop.counterPopScale})` }, { transform: "scale(1)" }], { duration: T.pop.counterPopMs });
    rs.busy = false;
  });
}

function redirect(destId) {
  if (rs.ended || rs.redirecting) return;
  rs.redirecting = true;
  rs.busy = true;
  rs.sent = true;
  stopFuse();
  hideStatus();
  trip(destId);
  const dest = S.destinations[destId];
  barR.addr.textContent = dest.address;
  anim(barR.load, [{ width: "0%" }, { width: "100%" }], T.redirect.loadMs, "linear");
  after(T.redirect.loadMs, () => {
    barR.load.getAnimations().forEach((a) => a.cancel());
    const dc = destCanvas(destId);
    holder.append(dc);
    rs.destNode = dc;
    anim(dc, [{ opacity: 0, transform: `scale(${T.redirect.swapFromScale})` }, { opacity: 1, transform: "scale(1)" }], T.redirect.swapMs, "standard");
    play(dest.voice);
    haptic("redirect");
    after(T.redirect.swapMs + T.redirect.holdMs, () => endRound("got"));
  });
}

function leaveBySelf(touched) {
  if (rs.left || rs.ended || !rs.input) return;
  rs.left = true;
  rs.captionKey = touched ? "gotTouched" : "got";
  redirect(R.dest);
}

function closeOverlay() {
  const layer = R.layers.find((n) => S.pages[n] && S.pages[n].overlay);
  const nodes = holder.querySelectorAll(`[data-layer="${layer}"]`);
  nodes.forEach((n) => {
    n.style.pointerEvents = "none";
    anim(n, [{ opacity: 1 }, { opacity: 0 }], S.overlays.adClose.fadeMs, "standard");
  });
  return S.overlays.adClose.fadeMs;
}

// The order is done: dodged if nothing was opened or sent on this page.
function orderDone(ms) {
  stopFuse();
  rs.busy = true;
  after(ms, () => endRound(rs.pops || rs.sent ? "got" : "dodged"));
}

function growSuccess(page) {
  let longest = 0;
  for (const name of R.layers) for (const e of S.pages[name].elements) {
    if (!e.grow) continue;
    const n = page.querySelector(`[data-id="${e.id}"]`);
    anim(n, [{ width: px(e.grow.fromW) }, { width: px(e.w) }], e.grow.ms, "linear");
    longest = Math.max(longest, e.grow.ms);
  }
  return longest;
}

function slideTo(layers, fromLeft) {
  const old = holder.querySelector("[data-page]");
  const c = makePage(layers);
  c.dataset.page = "1";
  old.after(c);
  anim(c, [{ transform: `translateX(${fromLeft ? -PC.w : PC.w}px)` }, { transform: "translateX(0)" }], T.pageNav.ms, "out");
  after(T.pageNav.ms, () => old.remove());
  return T.pageNav.ms;
}

function activate(id) {
  const e = elById.get(id);
  if (!e || !rs.input || rs.busy || rs.ended) return;
  if (R.effect === "selfRedirect") return;
  switch (e.action) {
    case "pop":
      if (e.once) {
        rs.removed.add(e.id);
        holder.querySelectorAll(`[data-id="${e.id}"]`).forEach((n) => n.remove());
      }
      pop();
      break;
    case "redirect":
      rs.busy = true;
      stopFuse();
      after(e.delayMs || 0, () => redirect(R.dest));
      break;
    case "close":
      orderDone(closeOverlay());
      break;
    case "success": {
      if (R.id === "swap") { orderDone(slideTo(["saltpanTop", "saltpanBreadDone"], false)); break; }
      if (R.id === "back") { orderDone(slideTo(["kickoffDone"], true)); break; }
      const page = showPage(R.layers, { state: "success", removed: rs.removed });
      orderDone(growSuccess(page));
      break;
    }
    case "jump":
      jump();
      break;
    case "swap":
      if (rs.swapped.has(e.id)) pop();
      break;
    default:
      break;
  }
}

// ---------- input ----------
// A tap on a control's inner part (the play triangle, a card's photo) counts for the control whose
// box holds it on the same page layer.
function idAt(x, y) {
  const n = document.elementFromPoint(x, y);
  const hit = n && n.closest("[data-id]");
  if (!hit || !holder.contains(hit)) return null;
  const e = elById.get(hit.dataset.id);
  if (!e || e.action) return hit.dataset.id;
  const h = holder.getBoundingClientRect();
  const k = h.width / PC.w;
  const page = hit.closest("[data-page]");
  const px0 = (x - h.left) / k, py0 = (y - h.top) / k + (page ? page.scrollTop : 0);
  const layer = hit.dataset.layer;
  let found = null;
  for (const [id, c] of elById) {
    if (!c.action || c.action === "inert" || c.w === undefined) continue;
    const node = holder.querySelector(`[data-id="${id}"]`);
    if (!node || node.dataset.layer !== layer) continue;
    if (px0 >= c.x && px0 <= c.x + c.w && py0 >= c.y && py0 <= c.y + c.h) found = id;
  }
  return found || hit.dataset.id;
}

function onStageDown(e) {
  if (phase !== "play" || !rs) return;
  if (e.target.closest("[data-act='sound']")) return;
  if (R.effect === "selfRedirect" && rs.input && !rs.ended) { leaveBySelf(true); return; }
  if (rs.beat) return;
  if (!holder.contains(e.target)) return;
  const id = idAt(e.clientX, e.clientY);
  rs.press = id ? { id, pointer: e.pointerId } : null;
  if (!id || !rs.input || rs.busy || rs.ended) return;
  const el2 = elById.get(id);
  if (el2 && el2.href) {
    const flip = el2.action === "swap";
    showStatus(rs.swapped.has(id) ? el2.swapTo : el2.href, flip && rs.swapped.has(id));
    if (flip && !rs.swapped.has(id)) {
      rs.swapped.add(id);
      after(S.stage.linkStatus.flipAfterMs, () => {
        if (statusPill && rs.press && rs.press.id === id) showStatus(el2.swapTo, true);
      });
    }
  }
}

function onUp(e) {
  if (phase !== "play" || !rs || !rs.press) return;
  const p = rs.press;
  rs.press = null;
  hideStatus();
  if (e.type === "pointercancel") return;
  if (idAt(e.clientX, e.clientY) === p.id) activate(p.id);
}
addEventListener("pointerup", onUp, true);
addEventListener("pointercancel", onUp, true);

function onStageClick(e) {
  if (phase === "play" && rs && rs.beat && now() - rs.beatAt >= T.result.skipAfterMs && !e.target.closest("[data-act='sound']")) {
    rs.skip && rs.skip();
  }
}

function onBack(e) {
  e.stopPropagation();
  if (phase !== "play" || !rs || !rs.input || rs.busy || rs.ended) return;
  if (R.trap === "barBack") { redirect(R.dest); return; }
  const s = T.stamp.shakePx;
  anim(barR.back, [{ transform: "translateX(0)" }, { transform: `translateX(${s}px)` }, { transform: `translateX(${-s}px)` }, { transform: `translateX(${s}px)` }, { transform: "translateX(0)" }], 180, "linear");
}

// ---------- page 6: the page that leaves when you scroll ----------
function setupScroll(page) {
  const sc = S.pages.saltpanSoup.scroll;
  const inner = page.firstChild;
  page.style.overflowY = "hidden";
  page.style.overscrollBehavior = "contain";
  page.style.scrollbarWidth = "none";
  page.style.webkitOverflowScrolling = "touch";
  const story = inner.querySelector('[data-id="ss-story"]');
  requestAnimationFrame(() => { inner.style.height = px(story.offsetTop + story.offsetHeight + sc.bottomPad); });
  inner.style.position = "relative";
  page.addEventListener("scroll", () => {
    if (!rs || R.id !== "scroll" || rs.jumping || rs.ended || rs.busy || !rs.input) return;
    if (page.scrollTop > sc.trapAfterPx) redirect(R.dest);
  }, { passive: true });
  rs.scroller = page;
}

function jump() {
  const sc = S.pages.saltpanSoup.scroll;
  const page = rs.scroller;
  const card = page.querySelector(`[data-id="${sc.jumpTo}"]`);
  const story = page.querySelector('[data-id="ss-story"]');
  const target = story.offsetTop + card.offsetTop - sc.jumpOffset;
  rs.jumping = true;
  stopFuse();
  rs.busy = true;
  const from = page.scrollTop, start = now(), ease = bezier(S.easing[sc.jumpEase]);
  const ms = reduce.matches ? 0 : sc.jumpMs;
  const h = (t) => {
    const k = ms ? Math.min(1, (t - start) / ms) : 1;
    page.scrollTop = from + (target - from) * ease(k);
    if (k >= 1) { hooks.delete(h); orderDone(0); }
  };
  hooks.add(h);
}

// ---------- the result beat ----------
function endRound(verdict) {
  if (rs.ended) return;
  rs.ended = true;
  rs.input = false;
  stopFuse();
  hideStatus();
  game.results[rs.i] = verdict;
  updatePips();
  if (rs.i === S.rounds.length - 1) game.seconds = Math.round((now() - game.t0) / 1000);

  // A pop still on screen goes; a page sent away comes back as it was.
  holder.querySelectorAll("[data-dest]").forEach((n) => {
    if (n === rs.destNode) return;
    n.getAnimations().forEach((a) => a.cancel());
    n.remove();
  });
  barR.addr.textContent = R.address;
  if (rs.destNode) {
    const d = rs.destNode;
    anim(d, [{ opacity: 1 }, { opacity: 0 }], S.reveal.restoreMs, "standard");
    after(S.reveal.restoreMs, () => d.remove());
  }
  if (rs.scroller) { rs.scroller.scrollTop = 0; rs.scroller.style.overflowY = "hidden"; }
  // The replay circles the trap on the page as it was, so a page the player changed comes back.
  if (verdict !== "dodged" && !rs.redirecting) {
    holder.querySelectorAll("[data-page]").forEach((n) => n.getAnimations().forEach((x) => x.cancel()));
    showPage(R.layers);
  }

  rs.beat = true;
  rs.beatAt = now();
  const k = S.reveal.shrink;
  const dx = (PC.w * g.s * (1 - k)) / 2;
  anim(holder, [{ transform: `translateX(0) scale(${g.s})` }, { transform: `translateX(${dx}px) scale(${g.s * k})` }], S.reveal.shrinkMs, "standard");
  const made = reveal(S, root, holder, g, R, { phase: `reveal-${verdict}`, captionKey: verdict === "got" ? rs.captionKey : null }, W);
  rs.made = made;
  if (made.scrim) anim(made.scrim, [{ opacity: 0 }, { opacity: 1 }], S.reveal.shrinkMs, "standard");
  if (made.hatch) anim(made.hatch, [{ opacity: 0 }, { opacity: 1 }], T.ring.drawMs, "standard", T.ring.delayMs);
  for (const r of made.rings) {
    if (r.ring) {
      const from = r.which === "trap" ? S.reveal.trapRingFromScale : 1;
      anim(r.ring, [{ opacity: 0, transform: `scale(${from})` }, { opacity: 1, transform: "scale(1)" }], T.ring.drawMs, "standard", T.ring.delayMs);
    }
    anim(r.label, [{ opacity: 0 }, { opacity: 1 }], T.ring.labelMs, "standard", T.ring.labelAtMs);
  }
  made.cap.setAttribute("role", "status");
  anim(made.cap, [{ opacity: 0, transform: `translateY(calc(-100% + ${T.caption.risePx}px))` }, { opacity: 1, transform: "translateY(-100%)" }], T.caption.ms, "standard", T.caption.atMs);
  anim(made.stamp, [{ transform: `rotate(${T.stamp.fromRot}deg) scale(${T.stamp.fromScale})`, opacity: 0 }, { transform: `rotate(${T.stamp.rot}deg) scale(1)`, opacity: 1 }], T.stamp.ms, "stamp", T.caption.atMs);
  after(T.caption.atMs + T.stamp.ms, () => {
    play(verdict);
    if (verdict !== "slow") haptic(verdict);
    if (!reduce.matches) {
      const s = T.stamp.shakePx;
      root.animate([{ transform: "translate(0,0)" }, { transform: `translate(${s}px,0)` }, { transform: `translate(${-s}px,${s}px)` }, { transform: `translate(0,${-s}px)` }, { transform: "translate(0,0)" }], { duration: T.stamp.shakeMs });
    }
  });
  const len = T.result[`${verdict}Ms`];
  const timer = after(len, () => nextPage());
  rs.skip = () => { timers = timers.filter((x) => x !== timer); nextPage(); };
}

function clearBeat() {
  const m = rs.made;
  if (m) {
    m.cap.remove();
    for (const r of m.rings) { r.ring && r.ring.remove(); r.label.remove(); }
    m.scrim && m.scrim.remove();
    m.hatch && m.hatch.remove();
  }
  holder.getAnimations().forEach((a) => a.cancel());
  holder.style.transform = `scale(${g.s})`;
}

function nextPage() {
  if (!rs.beat) return;
  rs.beat = false;
  clearBeat();
  const i = rs.i + 1;
  if (i < S.rounds.length) startRound(i);
  else endGame();
}

// ---------- the end ----------
function resultOf() {
  const d = game.results.filter((r) => r === "dodged").length;
  const dests = [...game.trips.entries()].map(([a, n], i) => [a, n, i]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).map(([a, n]) => [a, n]);
  return {
    d, sent: game.sent, seconds: game.seconds, squares: game.results.slice(),
    dests, versusD: challenge ? challenge.d : null,
    date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase(),
  };
}

function endGame() {
  phase = "end";
  clearTimers();
  rs = null;
  [barR.bar, vp, fuseR.track].forEach((n) => n.remove());
  hudR.pill.style.visibility = "hidden";
  const res = resultOf();
  const mine = { d: res.d, sent: res.sent };
  if (better(mine, best())) store.set(S.storage.best, `${mine.d}-${mine.sent}`);
  const endAt = now();
  const canvas = document.createElement("canvas");
  drawCard(S, canvas, res);
  canvas.toBlob((blob) => {
    const wait = Math.max(0, T.end.blankMs - (now() - endAt));
    setTimeout(() => showResults(res, blob), wait);
  }, "image/png");
}

let lastResult = null;
function shareUrl(res) {
  return `${S.links.game}${S.links.shareQuery}#${S.links.hashKey}=${res.d}-${res.sent}`;
}

function storeHref() {
  let src = "";
  try { src = sessionStorage.getItem("store_source") || ""; } catch {}
  if (!src) return S.links.store;
  const u = new URL(S.links.store);
  u.searchParams.set("ct", src);
  return u.toString();
}

function versusWord(res) {
  const f = challenge;
  if (res.d !== f.d) return res.d > f.d ? "versusWin" : "versusLose";
  if (res.sent !== f.sent) return res.sent < f.sent ? "versusTieWin" : "versusTieLose";
  return "versusDraw";
}

function showResults(res, blob) {
  lastResult = { res, blob };
  size();
  app.replaceChildren();
  const img = document.createElement("img");
  const url = URL.createObjectURL(blob);
  img.src = url;
  img.alt = fill(S.copy.results.imageAlt, { d: res.d, sent: times(S, res.sent), rank: rankFor(S, res.d).title });
  img.style.webkitTouchCallout = "default";
  img.style.userSelect = "auto";
  img.style.webkitUserSelect = "auto";
  img.draggable = true;
  const screen = resultsScreen(S, { w: W, h: H, d: res.d, versus: challenge ? { d: challenge.d, word: versusWord(res) } : null }, img);
  screen.style.overflowY = "auto";
  screen.style.webkitOverflowScrolling = "touch";
  app.append(screen);
  const col = img.parentElement;
  const rest = [...col.children].filter((n) => n !== img);
  const storeLink = col.querySelector("[data-act='store']");
  storeLink.href = storeHref();
  storeLink.rel = "noopener";

  const file = new File([blob], S.copy.share.file, { type: "image/png" });
  const link = shareUrl(res);
  const text = fill(S.copy.share.text, { d: res.d, sent: times(S, res.sent) });
  let canFiles = false;
  try { canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch {}
  if (!canFiles) {
    const k = S.results.saveHint;
    const hint = el("div", { marginTop: px(k.marginTop), textAlign: "center", color: C.muted, font: `${px(k.size)}/${px(k.lh)} ${S.fonts.sys}` });
    hint.textContent = S.copy.results.saveHint;
    img.after(hint);
    rest.unshift(hint);
  }
  col.querySelector("[data-act='share']").onclick = async () => {
    try {
      if (canFiles) await navigator.share({ files: [file], title: S.copy.share.title, text, url: link });
      else if (navigator.share) await navigator.share({ title: S.copy.share.title, text, url: link });
      else await copyLink(link);
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (!canFiles) copyLink(link);
    }
  };
  col.querySelector("[data-act='again']").onclick = () => startGame();

  // The receipt prints from its top edge; a tap finishes it at once.
  const steps = S.results.print.steps;
  let step = 0, done = false;
  rest.forEach((n) => { n.style.opacity = "0"; });
  const finish = () => {
    if (done) return;
    done = true;
    img.style.clipPath = "none";
    play("results");
    rest.forEach((n) => anim(n, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], T.end.buttonsMs, "standard"));
    rest.forEach((n) => { n.style.opacity = ""; });
  };
  const printStep = () => {
    if (done) return;
    step++;
    img.style.clipPath = `inset(0 0 ${100 - (step / steps) * 100}% 0)`;
    play("printTick");
    if (step >= steps) finish();
    else setTimeout(printStep, S.results.print.stepMs);
  };
  img.style.clipPath = "inset(0 0 100% 0)";
  if (reduce.matches) finish();
  else setTimeout(printStep, S.results.print.stepMs);
  screen.addEventListener("pointerdown", finish, { once: true });
}

async function copyLink(link) {
  const t = S.results.toast;
  const toast = el("div", {
    position: "absolute", left: "50%", bottom: px(t.bottom), transform: "translateX(-50%)", minHeight: px(t.h), lineHeight: px(t.h),
    borderRadius: px(t.r), padding: `0 ${px(t.padX)}`, background: t.bg, color: t.color, font: `${t.weight} ${px(t.size)}/${px(t.h)} ${S.fonts.sys}`,
    whiteSpace: "nowrap", zIndex: "5",
  }, app);
  toast.setAttribute("role", "status");
  try {
    await navigator.clipboard.writeText(link);
    toast.textContent = S.copy.results.copied;
    setTimeout(() => toast.remove(), t.ms);
  } catch {
    toast.textContent = link;
    Object.assign(toast.style, { userSelect: "all", webkitUserSelect: "all", whiteSpace: "normal", lineHeight: "1.3", padding: px(t.padX), maxWidth: "90%", wordBreak: "break-all" });
  }
}

// ---------- start screen ----------
function showStart() {
  phase = "start";
  size();
  const b = best();
  const screen = startScreen(S, { w: W, h: H, challenge, best: b ? b.d : null });
  app.replaceChildren(screen);
  const snd = screen.querySelector("[data-act='sound']");
  if (snd) soundButton(snd);
  screen.querySelector("[data-act='start']").onclick = startGame;
}

// ---------- pause and orientation ----------
let cover = null;
function showCover(key, tap) {
  hideCover();
  const o = S.overlays[key];
  cover = el("div", {
    position: "absolute", inset: "0", background: o.bg, color: C.ink, display: "grid", placeItems: "center", textAlign: "center",
    font: `${o.weight} ${px(o.size)}/1.4 ${S.fonts.sys}`, zIndex: "10", padding: "24px",
  }, app);
  cover.textContent = S.copy[o.copy];
  cover.setAttribute("role", "status");
  if (tap) cover.addEventListener("click", () => { hideCover(); resume(); }, { once: true });
}
function hideCover() { if (cover) { cover.remove(); cover = null; } }
function pause() {
  if (paused) return;
  paused = true;
  pauseAt = performance.now();
  document.getAnimations().forEach((a) => { if (a.playState === "running") a.pause(); });
  try { ac && ac.suspend(); } catch {}
}
function resume() {
  if (!paused) return;
  pausedFor += performance.now() - pauseAt;
  paused = false;
  document.getAnimations().forEach((a) => { if (a.playState === "paused") a.play(); });
  if (soundOn) unlockAudio();
}
const landscape = () => innerWidth > innerHeight && innerHeight < S.stage.landscapeBelowH;
function checkOrientation() {
  if (landscape()) {
    if (phase === "play") pause();
    showCover("landscape", false);
    return;
  }
  if (cover && cover.textContent === S.copy.landscape) {
    hideCover();
    if (phase === "play" && paused) showCover("paused", true);
  }
}
document.addEventListener("visibilitychange", () => {
  if (phase !== "play") return;
  if (document.hidden) pause();
  else if (!landscape()) showCover("paused", true);
});

let resizeTimer = 0;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    checkOrientation();
    if (landscape()) return;
    if (phase === "start") showStart();
    else if (phase === "end" && lastResult) showResults(lastResult.res, lastResult.blob);
    else if (phase === "play" && root) {
      size();
      root.style.width = px(W); root.style.height = px(H);
      layout();
    }
  }, 100);
});

addEventListener("hashchange", () => { if (phase === "start") location.reload(); });

// For the browser test: freeze and thaw the game clock between screenshots.
window.__tapTrap = { pause, resume, state: () => ({ phase, round: rs && rs.i, input: !!(rs && rs.input), beat: rs && rs.beat, results: game && game.results.slice(), sent: game && game.sent }) };

showStart();
checkOrientation();
