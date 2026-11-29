// Draws Tap Trap screens and the receipt card from spec.json.
// Rule: every size, colour, time and word comes from the spec; the only bare numbers here are
// the spec's meta.codeConstants. check.mjs prints any number or colour found here that the spec lacks.

const px = (v) => (typeof v === "number" ? `${v}px` : v);
const deg = (v) => `${v}deg`;
const half = (v) => v / 2;
const RAD = (Math.PI * 2) / 360;

export function fill(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

export function times(S, n) {
  const t = S.copy.times;
  if (n === 0) return t["0"];
  if (n === 1) return t["1"];
  return fill(t.n, { n });
}

function el(tag, style, parent) {
  const d = document.createElement(tag);
  Object.assign(d.style, style || {});
  if (parent) parent.append(d);
  return d;
}

function fontCss(S, e) {
  const fam = S.fonts[e.font || "sys"];
  return `${e.italic ? "italic " : ""}${e.weight || "normal"} ${px(e.size)}/${px(e.lh || e.size)} ${fam}`;
}

function textStyle(S, d, e) {
  d.style.font = fontCss(S, e);
  if (e.color) d.style.color = e.color;
  if (e.align) d.style.textAlign = e.align;
  if (e.ls !== undefined) d.style.letterSpacing = px(e.ls);
  if (e.ws !== undefined) d.style.wordSpacing = px(e.ws);
  if (e.tt === "upper") d.style.textTransform = "uppercase";
  if (e.underline) d.style.textDecoration = "underline";
  if (e.tshadow) d.style.textShadow = e.tshadow;
  if (e.pre) d.style.whiteSpace = "pre-line";
}

// One element of a page, in page-canvas coordinates.
export function elementNode(S, e, state) {
  if (e.states && !e.states.includes(state)) return null;
  if (e.kind === "bulbs") {
    const row = el("div", { position: "absolute", left: px(e.x), top: px(e.y) });
    for (let i = 0; i < e.count; i++) {
      el("div", {
        position: "absolute", left: px(i * e.step), top: px(0), width: px(e.d), height: px(e.d),
        borderRadius: px(half(e.d)), background: i % 2 ? e.off : e.on,
      }, row);
    }
    row.dataset.id = e.id;
    return row;
  }
  if (e.kind === "flow") {
    const col = el("div", { position: "absolute", left: px(e.x), top: px(e.y), width: px(e.w), display: "flex", flexDirection: "column", gap: px(e.gap) });
    for (const p of e.paras) {
      const para = el("p", { margin: px(0) }, col);
      textStyle(S, para, e);
      para.textContent = p;
    }
    if (e.tail) {
      const t = e.tail;
      const card = el("div", { marginTop: px(t.gapBefore - e.gap), padding: px(t.pad), borderRadius: px(t.r), background: t.bg }, col);
      card.dataset.id = t.id;
      const h = el("div", { marginBottom: px(t.title.gapAfter) }, card);
      textStyle(S, h, t.title);
      h.textContent = t.title.text;
      const list = el("div", {}, card);
      textStyle(S, list, t.list);
      list.textContent = t.list.text;
    }
    col.dataset.id = e.id;
    return col;
  }
  const d = el("div", {
    position: "absolute", left: px(e.x), top: px(e.y), width: px(e.w), height: px(e.h), boxSizing: "border-box",
  });
  d.dataset.id = e.id;
  if (e.bg) d.style.background = e.bg;
  if (e.r !== undefined) d.style.borderRadius = px(e.r);
  if (e.border) d.style.border = e.border;
  if (e.borderBottom) d.style.borderBottom = e.borderBottom;
  if (e.shadow) d.style.boxShadow = e.shadow;
  if (e.clip) d.style.clipPath = e.clip;
  if (e.opacity !== undefined) d.style.opacity = e.opacity;
  const tf = [];
  if (e.rot) tf.push(`rotate(${deg(e.rot)})`);
  if (e.skew) tf.push(`skewX(${deg(e.skew)})`);
  if (tf.length) d.style.transform = tf.join(" ");
  if (e.pad) d.style.padding = e.pad;
  if (e.hitPad) d.dataset.hitPad = e.hitPad;
  if (e.valign === "bottom") { d.style.display = "flex"; d.style.alignItems = "flex-end"; }
  if (e.text !== undefined || e.spans) {
    textStyle(S, d, e);
    d.style.overflow = "hidden";
    if (e.spans) {
      for (const [t, c, style] of e.spans) {
        const s = el("span", { color: c, fontStyle: style === "italic" ? "italic" : "normal" }, d);
        s.textContent = t;
      }
    } else d.textContent = e.text;
  }
  if (e.grow && state === "success") d.style.width = px(e.w);
  return d;
}

export function allElements(S, layerNames) {
  const out = [];
  for (const n of layerNames) out.push(...(S.pages[n] || S.destinations[n]).elements);
  return out;
}

export function findElement(S, layers, id) {
  return allElements(S, layers).find((e) => e.id === id);
}

// A page canvas (390 x 600) holding the given layers.
export function pageCanvas(S, layers, opts = {}) {
  const pc = S.stage.pageCanvas;
  const first = S.pages[layers[0]] || S.destinations[layers[0]];
  const c = el("div", { position: "absolute", left: px(0), top: px(0), width: px(pc.w), height: px(pc.h), overflow: "hidden", background: first.bg });
  const inner = el("div", { position: "absolute", left: px(0), top: px(-(opts.scrollTop || 0)), width: px(pc.w) }, c);
  if (opts.scrollTo) inner.dataset.scrollTo = opts.scrollTo;
  for (const name of layers) {
    const page = S.pages[name] || S.destinations[name];
    for (const e of page.elements) {
      const node = elementNode(S, e, opts.state);
      if (node) inner.append(node);
    }
  }
  if (opts.dest) {
    const foot = el("div", {
      position: "absolute", left: px(0), top: px(S.stage.destFooter.y), width: px(pc.w), height: px(S.stage.destFooter.h),
      font: `${px(S.stage.destFooter.size)}/${px(S.stage.destFooter.h)} ${S.fonts.sys}`, textAlign: "center",
      color: first.footColor, opacity: S.stage.destFooter.opacity,
    }, c);
    foot.textContent = S.copy.destFooter;
  }
  return c;
}

export function icon(S, name, size, color) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const vb = S.stage.icons.viewBox;
  svg.setAttribute("viewBox", `0 0 ${vb} ${vb}`);
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", S.stage.icons[name]);
  p.setAttribute("fill", "none");
  p.setAttribute("stroke", color);
  p.setAttribute("stroke-width", S.stage.icons.strokeW);
  p.setAttribute("stroke-linecap", "round");
  p.setAttribute("stroke-linejoin", "round");
  svg.append(p);
  return svg;
}

// Geometry of the stage, shared by drawing and by the rings.
export function geometry(S, w, h) {
  const st = S.stage;
  const vpLeft = st.viewport.marginX;
  const vpW = w - 2 * st.viewport.marginX;
  const vpTop = st.hud.h + st.bar.h + st.viewport.marginTop;
  const availH = h - vpTop - st.fuse.gapTop - st.fuse.h - st.viewport.marginBottom;
  const s = Math.min(vpW / st.pageCanvas.w, availH / st.pageCanvas.h);
  const vpH = st.pageCanvas.h * s;
  const pageLeft = half(vpW - st.pageCanvas.w * s);
  return { vpLeft, vpW, vpTop, vpH, s, pageLeft, fuseTop: vpTop + vpH + st.fuse.gapTop };
}

export function hud(S, root, o) {
  const st = S.stage.hud;
  const c = S.colors;
  const bar = el("div", {
    position: "absolute", left: px(0), top: px(0), right: px(0), height: px(st.h), padding: `0 ${px(st.padX)}`,
    display: "flex", alignItems: "center", justifyContent: "space-between", boxSizing: "border-box",
  }, root);
  const pill = el("div", {
    height: px(st.pill.h), lineHeight: px(st.pill.h), borderRadius: px(st.pill.r), padding: `0 ${px(st.pill.padX)}`,
    background: c.accent, color: c.accentInk, font: `${st.pill.weight} ${px(st.pill.size)}/${px(st.pill.h)} ${S.fonts.sys}`,
    letterSpacing: st.pill.ls, textTransform: "uppercase", maxWidth: px(st.pill.maxW), overflow: "hidden",
    whiteSpace: "nowrap", textOverflow: "ellipsis", visibility: o.pill ? "visible" : "hidden",
  }, bar);
  pill.textContent = o.pill || "";
  const right = el("div", { display: "flex", alignItems: "center" }, bar);
  let pipsBox = null;
  if (o.pips) {
    pipsBox = el("div", { display: "flex", gap: px(st.pip.gap) }, right);
    for (const p of o.pips) {
      el("div", { width: px(st.pip.d), height: px(st.pip.d), borderRadius: px(half(st.pip.d)), background: p ? c[p] : c.pipEmpty }, pipsBox);
    }
  }
  const snd = el("button", { width: px(st.sound.w), height: px(st.sound.h), display: "grid", placeItems: "center" }, right);
  snd.dataset.act = "sound";
  snd.append(icon(S, o.soundOff ? "soundOff" : "soundOn", st.sound.icon, c.ink));
  return { bar, pill, pips: pipsBox, snd, right };
}

export function browserBar(S, root, o) {
  const b = S.stage.bar;
  const c = S.colors;
  const bar = el("div", {
    position: "absolute", left: px(b.marginX), right: px(b.marginX), top: px(S.stage.hud.h), height: px(b.h),
    borderRadius: px(b.r), background: c.bar, display: "flex", alignItems: "center", gap: px(b.gap), overflow: "hidden",
  }, root);
  const back = el("button", { width: px(b.back.w), height: px(b.back.h), display: "grid", placeItems: "center", flex: "none" }, bar);
  back.dataset.id = "barBack";
  back.append(icon(S, "back", b.back.size, c.ink));
  const addr = el("div", {
    flex: "1", height: px(b.address.h), lineHeight: px(b.address.h), borderRadius: px(b.address.r), background: c.address,
    padding: `0 ${px(b.address.padX)}`, color: c.ink, font: `${b.address.weight} ${px(b.address.size)}/${px(b.address.h)} ${S.fonts.sys}`,
    textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  }, bar);
  addr.textContent = o.address || "";
  const tabsArea = el("div", { width: px(b.tabsAreaW), display: "grid", placeItems: "center", flex: "none" }, bar);
  const tabs = el("div", {
    width: px(b.tabs.w), height: px(b.tabs.h), borderRadius: px(b.tabs.r), border: `${px(b.tabs.border)} solid ${c.ink}`,
    boxSizing: "border-box", display: "grid", placeItems: "center", color: c.ink,
    font: `${b.tabs.weight} ${px(b.tabs.size)}/1 ${S.fonts.sys}`,
  }, tabsArea);
  tabs.textContent = String(o.tabs ?? b.tabs.start);
  const load = el("div", { position: "absolute", left: px(0), bottom: px(0), height: px(b.load.h), width: `${(o.loading || 0) * 100}%`, background: c.accent }, bar);
  return { bar, back, addr, tabs, load };
}

// The whole play stage for one moment of a round.
export function stage(S, o) {
  const c = S.colors;
  const w = o.w || S.stage.refW;
  const h = o.h || S.stage.refH;
  const root = el("div", { position: "relative", width: px(w), height: px(h), background: c.stage, overflow: "hidden", fontFamily: S.fonts.sys });
  const R = o.round ? S.rounds[o.round - 1] : null;
  const g = geometry(S, w, h);
  hud(S, root, { pill: o.phase === "command" || !R ? "" : S.copy.commands[R.id], pips: o.pips, soundOff: o.soundOff });
  const dest = o.dest ? S.destinations[o.dest] : null;
  browserBar(S, root, { address: o.address || (dest && o.phase !== "pop-half" ? dest.address : R && R.address), tabs: o.tabs, loading: o.loading });

  const vp = el("div", {
    position: "absolute", left: px(g.vpLeft), top: px(g.vpTop), width: px(g.vpW), height: px(g.vpH),
    borderRadius: px(S.stage.viewport.r), overflow: "hidden", background: c.sunken,
  }, root);
  const isReveal = o.phase && o.phase.startsWith("reveal");
  const k = isReveal ? S.reveal.shrink : 1;
  const holder = el("div", {
    position: "absolute", left: px(g.pageLeft + half(S.stage.pageCanvas.w * g.s * (1 - k))), top: px(0), width: px(S.stage.pageCanvas.w), height: px(S.stage.pageCanvas.h),
    transform: `scale(${g.s * k})`, transformOrigin: "0 0",
  }, vp);
  const layers = o.layers || (R && R.layers);
  if (o.phase !== "redirect") holder.append(pageCanvas(S, layers, { state: o.state, scrollTop: o.scrollTop, scrollTo: o.scrollTo }));
  if (o.linkStatus) {
    const ls = S.stage.linkStatus;
    const pill = el("div", {
      position: "absolute", left: px(ls.x), top: px(ls.y), height: px(ls.h), maxWidth: px(ls.maxW), borderRadius: px(ls.r),
      padding: `0 ${px(ls.padX)}`, background: c.linkStatus, color: o.linkStatus.flipped ? c.linkStatusFlip : c.linkStatusInk,
      font: `${px(ls.size)}/${px(ls.h)} ${S.fonts.mono}`, whiteSpace: "nowrap", overflow: "hidden",
    }, holder);
    pill.textContent = o.linkStatus.text;
  }
  if (dest && (o.phase === "pop" || o.phase === "pop-half" || o.phase === "redirect")) {
    const dc = pageCanvas(S, [o.dest], { dest: true });
    if (o.phase === "pop-half") dc.style.transform = `translateX(${o.popX}px)`;
    holder.append(dc);
  }
  if (o.phase === "command") {
    el("div", { position: "absolute", inset: px(0), background: `rgba(0,0,0,${S.timing.command.pageDim})` }, vp);
    commandBand(S, root, w, g, R);
  }
  if (isReveal) reveal(S, root, holder, g, R, o, w);
  fuse(S, root, g, o.fuseLeft ?? (o.phase === "command" ? 1 : 0), R);
  return root;
}

export function fuse(S, root, g, left, R) {
  const f = S.stage.fuse;
  const c = S.colors;
  const track = el("div", { position: "absolute", left: px(g.vpLeft), top: px(g.fuseTop), width: px(g.vpW), height: px(f.h), borderRadius: px(f.r), background: c.fuseTrack }, root);
  const leftMs = R ? left * R.fuseMs : 0;
  const color = leftMs < f.endMs ? c.fuseEnd : c.fuse;
  const fillEl = el("div", { position: "absolute", left: px(0), top: px(0), height: px(f.h), width: px(g.vpW * left), borderRadius: px(f.r), background: color }, track);
  let spark = null;
  if (left > 0 && left < 1) {
    spark = el("div", {
      position: "absolute", left: px(g.vpW * left - half(f.sparkD)), top: px(half(f.h) - half(f.sparkD)), width: px(f.sparkD), height: px(f.sparkD),
      borderRadius: px(half(f.sparkD)), background: c.spark, boxShadow: f.sparkGlow,
    }, track);
  }
  return { track, fillEl, spark };
}

export function commandBand(S, root, w, g, R) {
  const k = S.command;
  const c = S.colors;
  const band = el("div", {
    position: "absolute", left: px(-k.padX), width: px(w + 2 * k.padX), top: px(g.vpTop + half(g.vpH) - half(k.bandH)), height: px(k.bandH),
    background: c.accent, transform: `rotate(${deg(k.rot)})`, boxShadow: k.shadow, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", gap: px(k.label.gap), color: c.accentInk, textAlign: "center",
  }, root);
  const label = el("div", { font: `${k.label.weight} ${px(k.label.size)}/1 ${S.fonts.sys}`, letterSpacing: k.label.ls, textTransform: "uppercase", opacity: k.label.opacity }, band);
  label.textContent = fill(S.copy.commandLabel, { n: R.n });
  const cmd = el("div", { font: `${k.weight} ${px(k.size)}/${px(k.lh)} ${S.fonts.sys}`, letterSpacing: k.ls, textTransform: "uppercase", padding: `0 ${px(k.padX * 2)}` }, band);
  cmd.textContent = S.copy.commands[R.id];
  return band;
}

function ringRect(S, R, id, which) {
  const pc = S.stage.pageCanvas;
  if (id === "barBack") return { stage: true, x: S.stage.bar.marginX, y: S.stage.hud.h, w: S.stage.bar.back.w, h: S.stage.bar.h, r: S.stage.bar.r };
  if (which === "trap" && R.trapRect) return { ...R.trapRect, inset: true };
  const e = findElement(S, R.layers, id);
  return { x: e.x, y: e.y, w: e.w, h: e.h, r: typeof e.r === "number" ? e.r : 0 };
}

function placeLabel(S, lab, x, y, w, h, side, align, hostW) {
  const L = S.reveal.label;
  if (side === "inside") { lab.style.left = px(x + L.inset); lab.style.top = px(y + L.inset); return; }
  if (side === "right") { lab.style.left = px(x + w + L.gap); lab.style.top = px(y + half(h) - half(L.h)); return; }
  lab.style.top = px(side === "above" ? y - L.gap - L.h : y + h + L.gap);
  if (align === "end") lab.style.right = px(hostW - (x + w));
  else lab.style.left = px(x);
}

export function reveal(S, root, holder, g, R, o, w) {
  const made = { scrim: null, rings: [] };
  const c = S.colors;
  const rv = S.reveal;
  const verdict = o.phase.split("-")[1];
  const pc = S.stage.pageCanvas;
  const rings = [];
  if (verdict !== "dodged") {
    made.scrim = el("div", { position: "absolute", inset: px(0), background: c.scrim }, holder);
    if (R.trap === "mt-layer") {
      made.hatch = el("div", { position: "absolute", inset: px(rv.pad), background: rv.hatch, border: rv.hatchBorder, borderRadius: px(rv.minR) }, holder);
      rings.push({ rect: { x: rv.pad, y: rv.pad, w: pc.w - 2 * rv.pad, h: pc.h - 2 * rv.pad, r: rv.minR, inset: true }, which: "trap", noStroke: true });
    } else if (R.trap) rings.push({ rect: ringRect(S, R, R.trap, "trap"), which: "trap" });
    if (R.honest) rings.push({ rect: ringRect(S, R, R.honest, "honest"), which: "honest" });
  }
  for (const ring of rings) {
    const r = ring.rect;
    const trap = ring.which === "trap";
    const host = r.stage ? root : holder;
    const pad = r.inset ? 0 : rv.pad;
    const x = r.x - pad, y = r.y - pad, rw = r.w + 2 * pad, rh = r.h + 2 * pad;
    let ringEl = null;
    if (!ring.noStroke) {
      ringEl = el("div", {
        position: "absolute", left: px(x), top: px(y), width: px(rw), height: px(rh), boxSizing: "border-box",
        border: `${px(rv.stroke)} ${trap ? "dashed" : "solid"} ${trap ? c.trapRing : c.honestRing}`,
        borderRadius: px(Math.max(rv.minR, r.r + pad)),
      }, host);
    }
    const lab = el("div", {
      position: "absolute", height: px(rv.label.h), lineHeight: px(rv.label.h), borderRadius: px(rv.label.r),
      padding: `0 ${px(rv.label.padX)}`, background: trap ? c.trapRing : c.honestRing, color: trap ? c.trapRingInk : c.honestRingInk,
      font: `${rv.label.weight} ${px(rv.label.size)}/${px(rv.label.h)} ${S.fonts.sys}`, letterSpacing: rv.label.ls, textTransform: "uppercase", whiteSpace: "nowrap",
    }, host);
    placeLabel(S, lab, x, y, rw, rh, R.labelSide[ring.which], R.labelAlign[ring.which], r.stage ? w : pc.w);
    lab.textContent = R.labels[ring.which];
    made.rings.push({ ring: ringEl, label: lab, which: ring.which });
  }
  // Caption panel at the bottom of the viewport, with the verdict stamp sitting on its top edge.
  const k = S.caption;
  const cap = el("div", {
    position: "absolute", left: px(g.vpLeft + k.marginX), width: px(g.vpW - 2 * k.marginX), boxSizing: "border-box",
    top: px(g.vpTop + g.vpH - k.bottom), transform: `translateY(-${100}%)`,
    padding: `${px(k.padTop)} ${px(k.padX)} ${px(k.padY)}`, borderRadius: px(k.r), background: c.captionPanel, color: c.ink,
    font: `${k.weight} ${px(k.size)}/${px(k.lh)} ${S.fonts.sys}`,
  }, root);
  cap.textContent = S.copy.captions[R.id][o.captionKey || verdict];
  const v = S.verdict;
  const stamp = el("div", {
    position: "absolute", left: px(v.insetX), top: px(-v.h * v.overlap), height: px(v.h), padding: `0 ${px(v.padX)}`, borderRadius: px(v.r),
    background: v.colors[verdict], border: `${px(v.border)} solid ${v.borderColor}`, boxSizing: "border-box", color: c.accentInk,
    font: `${v.weight} ${px(v.size)}/${px(v.h - 2 * v.border)} ${S.fonts.sys}`, letterSpacing: v.ls, textTransform: "uppercase",
    whiteSpace: "nowrap", transform: `rotate(${deg(S.timing.stamp.rot)})`,
  }, cap);
  stamp.textContent = S.copy.verdicts[verdict];
  made.cap = cap;
  made.stamp = stamp;
  return made;
}

// Start screen.
export function startScreen(S, o) {
  const c = S.colors;
  const k = S.start;
  const w = o.w || S.stage.refW;
  const h = o.h || S.stage.refH;
  const root = el("div", { position: "relative", width: px(w), height: px(h), background: c.stage, color: c.ink, overflow: "hidden", fontFamily: S.fonts.sys });
  hud(S, root, {});
  const col = el("div", { position: "absolute", left: px(k.padX), right: px(k.padX), top: px(k.padTop), bottom: px(0), display: "flex", flexDirection: "column" }, root);
  const pr = el("div", { display: "flex", alignItems: "center", gap: px(k.presents.gap), color: c.muted, font: `${k.presents.weight} ${px(k.presents.size)}/${px(k.presents.lh)} ${S.fonts.sys}` }, col);
  pr.append(markNode(S, k.presents.icon, k.presents.iconR));
  pr.append(document.createTextNode(S.copy.start.presents));
  const t = el("div", { marginTop: px(k.title.marginTop), font: `${k.title.weight} ${px(k.title.size)}/${px(k.title.lh)} ${S.fonts.sys}`, letterSpacing: k.title.ls, textTransform: "uppercase" }, col);
  el("div", {}, t).textContent = S.copy.start.title1;
  const t2 = el("div", { color: c.accent }, t);
  t2.textContent = S.copy.start.title2;
  el("div", { marginTop: px(k.lede.marginTop), maxWidth: px(k.lede.maxW), font: `${k.lede.weight} ${px(k.lede.size)}/${px(k.lede.lh)} ${S.fonts.sys}` }, col).textContent = S.copy.start.lede;
  el("div", { marginTop: px(k.rule.marginTop), color: c.muted, font: `${k.rule.weight} ${px(k.rule.size)}/${px(k.rule.lh)} ${S.fonts.sys}` }, col).textContent = S.copy.start.rule;
  if (o.challenge) {
    const tk = el("div", { marginTop: px(k.ticket.marginTop), padding: px(k.ticket.pad), borderRadius: px(k.ticket.r), border: k.ticket.border, background: c.surface, font: `${px(k.ticket.size)}/${px(k.ticket.lh)} ${S.fonts.sys}` }, col);
    tk.append(document.createTextNode(fill(S.copy.challenge.ticket, { d: o.challenge.d, sent: times(S, o.challenge.sent) }) + " "));
    el("b", {}, tk).textContent = S.copy.challenge.ticketTurn;
  }
  if (o.best) el("div", { marginTop: px(k.best.marginTop), color: c.muted, font: `${px(k.best.size)}/${px(k.best.lh)} ${S.fonts.sys}` }, col).textContent = fill(S.copy.start.best, { d: o.best });
  el("div", { flex: "1" }, col);
  const btn = el("button", {
    height: px(k.button.h), lineHeight: px(k.button.h), borderRadius: px(k.button.r), background: c.accent, color: c.accentInk, textAlign: "center",
    font: `${k.button.weight} ${px(k.button.size)}/${px(k.button.h)} ${S.fonts.sys}`, marginBottom: px(k.button.marginBottom),
  }, col);
  btn.dataset.act = "start";
  btn.textContent = o.challenge ? fill(S.copy.challenge.button, { d: o.challenge.d }) : S.copy.start.button;
  el("div", { textAlign: "center", color: c.muted, font: `${px(k.pretend.size)}/${px(k.pretend.lh)} ${S.fonts.sys}`, marginBottom: px(k.pretend.marginBottom) }, col).textContent = S.copy.start.pretend;
  return root;
}

export function markNode(S, size, r) {
  const m = S.card.mark;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${m.viewBox} ${m.viewBox}`);
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.style.borderRadius = px(r);
  svg.style.background = m.bg;
  svg.style.flex = "none";
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", m.path);
  p.setAttribute("transform", m.transform);
  p.setAttribute("fill", m.fill);
  svg.append(p);
  return svg;
}

// Results screen; `card` is a canvas from drawCard.
export function resultsScreen(S, o, card) {
  const c = S.colors;
  const k = S.results;
  const w = o.w || S.stage.refW;
  const h = o.h || S.stage.refH;
  const root = el("div", { position: "relative", width: px(w), height: px(h), background: c.stage, color: c.ink, overflow: "hidden", fontFamily: S.fonts.sys });
  const col = el("div", { position: "absolute", top: px(k.padTop), display: "flex", flexDirection: "column", alignItems: "stretch" }, root);
  const colW = Math.min(w - 2 * k.padX, S.stage.maxW - 2 * k.padX);
  col.style.width = px(colW);
  col.style.left = px(half(w - colW));
  const rw = Math.min(k.receipt.maxW, colW);
  card.style.width = px(rw);
  card.style.height = px((rw * S.card.h) / S.card.w);
  card.style.borderRadius = px(k.receipt.r);
  card.style.boxShadow = k.receipt.shadow;
  card.style.alignSelf = "center";
  col.append(card);
  if (o.versus) {
    const v = el("div", { marginTop: px(k.versus.marginTop), textAlign: "center", font: `${k.versus.weight} ${px(k.versus.size)}/${px(k.versus.lh)} ${S.fonts.sys}` }, col);
    v.textContent = `${fill(S.copy.results.versus, { d: o.d, fd: o.versus.d })}. ${S.copy.results[o.versus.word]}`;
  }
  const share = el("button", { marginTop: px(k.share.marginTop), height: px(k.share.h), borderRadius: px(k.share.r), background: c.accent, color: c.accentInk, textAlign: "center", font: `${k.share.weight} ${px(k.share.size)}/${px(k.share.h)} ${S.fonts.sys}` }, col);
  share.textContent = S.copy.results.share;
  share.dataset.act = "share";
  el("button", { marginTop: px(k.again.marginTop), height: px(k.again.h), textAlign: "center", font: `${k.again.weight} ${px(k.again.size)}/${px(k.again.h)} ${S.fonts.sys}` }, col).textContent = S.copy.results.again;
  col.lastChild.dataset.act = "again";
  el("div", { marginTop: px(k.divider.marginTop), height: px(k.divider.h), background: c.line }, col);
  el("div", { marginTop: px(k.pitch.marginTop), textAlign: "center", textWrap: k.pitch.wrap, font: `${k.pitch.weight} ${px(k.pitch.size)}/${px(k.pitch.lh)} ${S.fonts.sys}` }, col).textContent = S.copy.results.pitch;
  const store = el("a", { marginTop: px(k.store.marginTop), textDecoration: "none", height: px(k.store.h), borderRadius: px(k.store.r), background: c.ink, color: c.stage, display: "flex", alignItems: "center", justifyContent: "center", gap: px(k.store.gap), font: `${k.store.weight} ${px(k.store.size)}/${px(k.store.h)} ${S.fonts.sys}` }, col);
  store.dataset.act = "store";
  store.href = S.links.store;
  store.append(markNode(S, k.store.icon, k.store.iconR));
  store.append(document.createTextNode(S.copy.results.store));
  el("div", { marginTop: px(k.storeSub.marginTop), textAlign: "center", color: c.muted, font: `${px(k.storeSub.size)}/${px(k.storeSub.lh)} ${S.fonts.sys}`, marginBottom: px(k.storeSub.marginBottom) }, col).textContent = S.copy.results.storeSub;
  return root;
}

// ---------- Canvas: the receipt card ----------

function setFont(ctx, S, f, size) {
  ctx.font = `${f.italic ? "italic " : ""}${f.weight} ${px(size || f.size)} ${S.fonts[f.font || "sys"]}`;
}

function spacedText(ctx, text, x, y, ls, align) {
  // Draws text with letter spacing one character at a time, so it matches on every browser.
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + ls * (chars.length - 1);
  let cx = align === "right" ? x - total : x;
  ctx.textAlign = "left";
  chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i] + ls; });
  return total;
}

function upper(f, t) { return f.tt === "upper" ? t.toUpperCase() : t; }

function markPath(S, ctx, x, y, size, r) {
  const m = S.card.mark;
  ctx.save();
  ctx.fillStyle = m.bg;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, r);
  ctx.fill();
  ctx.translate(x, y);
  ctx.scale(size / m.viewBox, size / m.viewBox);
  const nums = m.transform.match(/-?[\d.]+/g).map(Number);
  ctx.translate(nums[0], nums[1]);
  ctx.scale(nums[2], nums[2]);
  ctx.translate(nums[3], nums[4]);
  ctx.fillStyle = m.fill;
  ctx.fill(new Path2D(m.path));
  ctx.restore();
}

function dashed(ctx, k, x0, x1, y, rule) {
  ctx.save();
  ctx.strokeStyle = rule.color;
  ctx.lineWidth = rule.width;
  ctx.setLineDash([rule.dash, rule.gap]);
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
  ctx.restore();
}

function sticker(S, ctx, cx, cy, d, rot, size, rise) {
  const k = S.card.sticker;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot * RAD);
  ctx.fillStyle = k.bg;
  ctx.beginPath();
  ctx.arc(0, 0, half(d), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = k.color;
  ctx.font = `${k.weight} ${px(size)} ${S.fonts.sys}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(k.glyph, 0, -rise);
  ctx.restore();
}

export function rankFor(S, d) {
  return S.ranks.reduce((best, r) => (r.d <= d ? r : best), S.ranks[0]);
}

// result: { d, sent, seconds, squares: ["dodged"|"got"|"slow" x8], dests: [[address, count], ...] sorted, versusD, date }
export function drawCard(S, canvas, result) {
  const K = S.card;
  canvas.width = K.w;
  canvas.height = K.h;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = K.bg;
  ctx.fillRect(0, 0, K.w, K.h);

  // Header band
  markPath(S, ctx, K.mark.x, K.mark.y, K.mark.size, K.mark.r);
  setFont(ctx, S, K.brand);
  ctx.fillStyle = K.brand.color;
  ctx.textAlign = "left";
  ctx.fillText(S.copy.card.brand, K.brand.x, K.brand.base);
  setFont(ctx, S, K.tag);
  ctx.fillStyle = K.tag.color;
  spacedText(ctx, upper(K.tag, S.copy.card.tag), K.tag.right, K.tag.base, K.tag.lsPx, "right");

  // Paper, turned by paper.rot around its centre
  const P = K.paper;
  ctx.save();
  ctx.translate(P.x + half(P.w), P.y + half(P.h));
  ctx.rotate(P.rot * RAD);
  ctx.translate(-(P.x + half(P.w)), -(P.y + half(P.h)));
  ctx.save();
  ctx.shadowColor = P.shadow;
  ctx.shadowBlur = P.shadowBlur;
  ctx.shadowOffsetY = P.shadowY;
  ctx.fillStyle = P.bg;
  ctx.beginPath();
  ctx.moveTo(P.x, P.y);
  ctx.lineTo(P.x + P.w, P.y);
  ctx.lineTo(P.x + P.w, P.y + P.h - P.toothH);
  const teeth = Math.floor(P.w / P.toothW);
  for (let i = teeth; i > 0; i--) {
    ctx.lineTo(P.x + i * P.toothW - half(P.toothW), P.y + P.h);
    ctx.lineTo(P.x + (i - 1) * P.toothW, P.y + P.h - P.toothH);
  }
  ctx.lineTo(P.x, P.y + P.h - P.toothH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const L = K.content.left;
  const Rt = K.content.right;
  ctx.fillStyle = K.head.color;
  setFont(ctx, S, K.head);
  ctx.fillText(upper(K.head, S.copy.card.head), L, K.head.base);
  setFont(ctx, S, K.date);
  ctx.fillStyle = K.date.color;
  ctx.textAlign = "right";
  ctx.fillText(result.date, Rt, K.date.base);
  ctx.textAlign = "left";
  setFont(ctx, S, K.meta);
  ctx.fillStyle = K.meta.color;
  ctx.fillText(upper(K.meta, fill(S.copy.card.meta, { s: result.seconds })), L, K.meta.base);
  if (result.versusD !== undefined && result.versusD !== null) {
    setFont(ctx, S, K.versus);
    ctx.fillStyle = K.versus.color;
    ctx.textAlign = "right";
    ctx.fillText(upper(K.versus, fill(S.copy.card.versus, { fd: result.versusD })), Rt, K.versus.base);
    ctx.textAlign = "left";
  }
  dashed(ctx, K, L, Rt, K.rule1.y, K.rule1);

  // Score
  setFont(ctx, S, K.score);
  ctx.fillStyle = K.score.color;
  const sw = spacedText(ctx, fill(S.copy.card.score, { d: result.d }), L, K.score.base, K.score.lsPx, "left");
  const rx = L + sw + K.score.gap;
  setFont(ctx, S, K.dodgedWord);
  ctx.fillStyle = K.dodgedWord.color;
  ctx.fillText(S.copy.card.dodged, rx, K.dodgedWord.base);
  setFont(ctx, S, K.sentWord);
  ctx.fillStyle = K.sentWord.color;
  ctx.fillText(fill(S.copy.card.sent, { sent: times(S, result.sent) }), rx, K.sentWord.base);

  // Rank
  const rank = rankFor(S, result.d);
  let size = K.rank.size;
  ctx.fillStyle = K.rank.color;
  setFont(ctx, S, K.rank, size);
  while (ctx.measureText(rank.title).width > K.rank.maxW && size > K.rank.minSize) { size -= 2; setFont(ctx, S, K.rank, size); }
  ctx.fillText(rank.title, L, K.rank.base);
  setFont(ctx, S, K.rankLine);
  ctx.fillStyle = K.rankLine.color;
  ctx.fillText(rank.line, L, K.rankLine.base, K.rankLine.maxW);

  // Squares
  const Q = K.squares;
  result.squares.forEach((st, i) => {
    ctx.fillStyle = Q[st];
    ctx.beginPath();
    ctx.roundRect(L + i * (Q.size + Q.gap), Q.y, Q.size, Q.size, Q.r);
    ctx.fill();
    if (!S.rounds[i].dodgeable) {
      ctx.fillStyle = Q.markColor;
      ctx.font = `${Q.markWeight} ${px(Q.markSize)} ${S.fonts[Q.markFont]}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(Q.mark, L + i * (Q.size + Q.gap) + half(Q.size), Q.y + half(Q.size) + Q.markRise);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    }
  });
  dashed(ctx, K, L, Rt, K.rule2.y, K.rule1);

  // Where my taps went
  setFont(ctx, S, K.where);
  ctx.fillStyle = K.where.color;
  ctx.fillText(upper(K.where, S.copy.card.where), L, K.where.base);
  const W = K.rows;
  let rows = result.dests.slice();
  if (rows.length > W.max) {
    const kept = rows.slice(0, W.max - 1);
    const rest = rows.slice(W.max - 1);
    kept.push([fill(S.copy.card.more, { k: rest.length }), rest.reduce((a, r) => a + r[1], 0)]);
    rows = kept;
  }
  rows.forEach(([addr, n], i) => {
    const y = W.base + i * W.step;
    ctx.fillStyle = W.color;
    ctx.font = `${W.weight} ${px(W.size)} ${S.fonts[W.font]}`;
    ctx.textAlign = "left";
    ctx.fillText(addr, L, y);
    const aw = ctx.measureText(addr).width;
    ctx.font = `${W.countWeight} ${px(W.size)} ${S.fonts[W.font]}`;
    ctx.textAlign = "right";
    const label = `×${n}`;
    ctx.fillText(label, Rt, y);
    const cw = ctx.measureText(label).width;
    ctx.fillStyle = W.leaderColor;
    for (let x = L + aw + W.leaderPad; x < Rt - cw - W.leaderPad; x += W.leaderDot + W.leaderGap) {
      ctx.beginPath();
      ctx.arc(x, y - W.leaderRise, half(W.leaderDot), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.textAlign = "left";
  setFont(ctx, S, K.footnote);
  ctx.fillStyle = K.footnote.color;
  ctx.fillText(S.copy.card.footnote, L, K.footnote.base);
  ctx.restore();

  // Footer on red
  setFont(ctx, S, K.beat);
  ctx.fillStyle = K.beat.color;
  ctx.fillText(fill(S.copy.card.beat, { d: result.d }), K.beat.x, K.beat.base);
  setFont(ctx, S, K.host);
  ctx.fillStyle = K.host.color;
  ctx.fillText(S.copy.card.host, K.host.x, K.host.base);
  sticker(S, ctx, K.sticker.cx, K.sticker.cy, K.sticker.d, K.sticker.rot, K.sticker.size, K.sticker.glyphRise);
  return canvas;
}

export function drawOg(S, canvas) {
  const O = S.og;
  canvas.width = O.w;
  canvas.height = O.h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = O.bg;
  ctx.fillRect(0, 0, O.w, O.h);
  for (const t of [O.title1, O.title2]) {
    ctx.fillStyle = t.color;
    ctx.font = `${t.weight} ${px(t.size)} ${S.fonts.sys}`;
    spacedText(ctx, t.text.toUpperCase(), t.x, t.base, t.lsPx, "left");
  }
  ctx.fillStyle = O.sub.color;
  ctx.font = `${O.sub.weight} ${px(O.sub.size)} ${S.fonts.sys}`;
  ctx.fillText(O.sub.text, O.sub.x, O.sub.base);
  markPath(S, ctx, O.mark.x, O.mark.y, O.mark.size, O.mark.r);
  sticker(S, ctx, O.sticker.cx, O.sticker.cy, O.sticker.d, O.sticker.rot, O.sticker.size, O.sticker.glyphRise);
  ctx.fillStyle = O.tease.color;
  ctx.font = `${O.tease.weight} ${px(O.tease.size)} ${S.fonts.sys}`;
  ctx.textAlign = "center";
  ctx.fillText(O.tease.text, O.tease.cx, O.tease.base);
  return canvas;
}

// Loops: value at time t (ms), for the seam plots.
export function loopValue(S, name, t) {
  const L = S.loops[name];
  const ph = ((t % L.periodMs) + L.periodMs) % L.periodMs / L.periodMs;
  if (L.kind === "sine") return L.base + L.amp * Math.sin(ph * Math.PI * 2);
  if (L.kind === "constant") return ph * L.degPerPeriod + Math.floor(t / L.periodMs) * L.degPerPeriod;
  return 0;
}
