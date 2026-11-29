// Prints design.md's value tables from spec.json, so the tables and the data file cannot disagree.
// Run: node docs/plans/app-store-growth/game/mock/tables.mjs > /tmp/tables.md, then paste each block.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const game = join(here, "..", "..", "..", "..", "..", "web", "game");
const S = JSON.parse(readFileSync(join(game, "spec.json"), "utf8"));
const out = [];
const t = (head, rows) => {
  out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`);
  for (const r of rows) out.push(`| ${r.map((c) => String(c).replace(/\|/g, "\\|").replace(/\n/g, " / ")).join(" | ")} |`);
  out.push("");
};
const sec = (name) => out.push(`#### ${name}`, "");

sec("rounds");
t(["Page", "Order (shown upper case)", "Site address", "Fuse ms", "Trick", "Trap element", "Honest element", "Sends to", "Can be dodged"],
  S.rounds.map((r) => [r.n, S.copy.commands[r.id], r.address, r.fuseMs, r.effect, r.trap, r.honest ?? "none", S.destinations[r.dest].address, r.dodgeable ? "yes" : "no"]));

sec("captions");
t(["Page", "Dodged", "Got you", "Too slow"], S.rounds.map((r) => {
  const c = S.copy.captions[r.id];
  return [r.n, c.dodged ?? "(cannot happen)", c.got + (c.gotTouched ? ` / if touched first: ${c.gotTouched}` : ""), c.slow ?? "(cannot happen)"];
}));

sec("labels");
t(["Page", "Trap label", "Trap label side", "Honest label", "Honest label side"], S.rounds.map((r) => [r.n, r.labels.trap, `${r.labelSide.trap} ${r.labelAlign.trap}`, r.labels.honest ?? "none", r.labelSide.honest ? `${r.labelSide.honest} ${r.labelAlign.honest}` : "none"]));

sec("timing");
const T = S.timing;
t(["Moment", "Value"], [
  ["Command card, total (input closed)", `${T.command.totalMs} ms`],
  ["Command slam in", `${T.command.slamMs} ms, ${S.easing.slam}, scale ${S.command.fromScale} to 1, rotate ${S.command.fromRot} to ${S.command.rot} deg`],
  ["Command holds until", `${T.command.holdUntilMs} ms, page dimmed to ${T.command.pageDim} black`],
  ["Command flies into the top-left pill", `${T.command.toPillMs} ms, ${S.easing.standard}`],
  ["Fuse starts and input opens", `${T.inputOpensAtMs} ms after the card appears`],
  ["Fuse turns red", `last ${S.stage.fuse.endMs} ms`],
  ["Pop tab slides in", `${T.pop.inMs} ms, ${S.easing.popIn}`],
  ["Pop tab holds", `${T.pop.holdMs} ms`],
  ["Pop tab flies into the tab counter", `${T.pop.outMs} ms, ${S.easing.popOut}, to scale ${T.pop.flyToScale}`],
  ["Tab counter bump", `${T.pop.counterPopMs} ms, scale 1 to ${T.pop.counterPopScale} to 1`],
  ["Redirect: address load bar", `${T.redirect.loadMs} ms linear`],
  ["Redirect: page swap", `${T.redirect.swapMs} ms cross-fade, new page scale ${T.redirect.swapFromScale} to 1`],
  ["Redirect: destination held", `${T.redirect.holdMs} ms`],
  ["Download button delay before redirect", `${S.pages.quickpatch.elements.find((e) => e.id === "qp-dl").delayMs} ms`],
  ["Link swap after press", `${S.stage.linkStatus.flipAfterMs} ms`],
  ["Scroll that trips page 6", `more than ${S.pages.saltpanSoup.scroll.trapAfterPx} px`],
  ["Jump to recipe", `${S.pages.saltpanSoup.scroll.jumpMs} ms, ${S.easing.standard}`],
  ["Page 8 leaves by itself", `${S.rounds[7].leaveAtMs} ms after its fuse starts`],
  ["Result beat: page shrinks into replay frame", `${S.reveal.shrinkMs} ms to scale ${S.reveal.shrink}, ${S.easing.standard}`],
  ["Result beat: ring", `starts ${T.ring.delayMs} ms, draws ${T.ring.drawMs} ms; label at ${T.ring.labelAtMs} ms over ${T.ring.labelMs} ms`],
  ["Result beat: caption", `at ${T.caption.atMs} ms, ${T.caption.ms} ms, rises ${T.caption.risePx} px`],
  ["Result beat: stamp", `starts with the caption, takes ${T.stamp.ms} ms, ${S.easing.stamp}, scale ${T.stamp.fromScale} to 1, rotate ${T.stamp.fromRot} to ${T.stamp.rot} deg; stage shakes ${T.stamp.shakePx} px, ${T.stamp.shakeSteps} steps over ${T.stamp.shakeMs} ms`],
  ["Result beat length", `dodged ${T.result.dodgedMs} ms, got you ${T.result.gotMs} ms, too slow ${T.result.slowMs} ms; a tap after ${T.result.skipAfterMs} ms skips`],
  ["In-site page change (pages 4, 5)", `${T.pageNav.ms} ms slide, ${S.easing.out}`],
  ["End: blank beat", `${T.end.blankMs} ms`],
  ["End: receipt prints", `${S.results.print.steps} steps of ${S.results.print.stepMs} ms`],
  ["End: buttons appear", `${T.end.buttonsMs} ms`],
  ["Back pressed on pages other than 5", `shakes ${S.stage.bar.back.shakePx} px, ${S.stage.bar.back.shakeSteps} steps over ${S.stage.bar.back.shakeMs} ms; nothing else`],
]);

sec("loops");
t(["Loop", "Kind", "Period or step", "What moves", "Seam"], Object.entries(S.loops).filter(([k]) => k !== "reduceMotion").map(([k, L]) => [k, L.kind, L.periodMs ? `${L.periodMs} ms` : `${L.stepMs} ms per step`, L.kind === "sine" ? `${L.property} ${L.base} ± ${L.amp}` : L.kind === "constant" ? `rotate ${L.degPerPeriod} deg per period` : L.property, L.seam]));

sec("destinations");
t(["Id", "Address shown", "Voice", "Headline", "Button"], Object.entries(S.destinations).map(([id, d]) => {
  const texts = d.elements.filter((e) => e.text);
  const head = texts.find((e) => /-(h|title)$/.test(e.id)) || texts[0];
  const btn = texts.find((e) => /-btn$/.test(e.id));
  return [id, d.address, d.voice, head.text, btn ? btn.text : ""];
}));

sec("sound");
t(["Voice", "Wave", "Notes (Hz)", "Timing", "Envelope", "Gain"], Object.entries(S.sound.voices).map(([k, v]) => [
  k, v.wave, v.notesHz ? v.notesHz.join(", ") : `band-pass ${v.bandpassHz}, Q ${v.q}`,
  v.offsetsMs ? `at ${v.offsetsMs.join(", ")} ms` : v.stepMs ? `every ${v.stepMs} ms` : v.durMs ? `lengths ${v.durMs.join(", ")} ms, vibrato ${v.vibratoHz} Hz ± ${v.vibratoDepthHz} Hz` : "",
  `attack ${v.attackMs} ms${v.decayMs ? `, decay ${v.decayMs} ms` : ""}${v.overtone ? `; plus ${v.overtone.wave} at x${v.overtone.ratio}, gain ${v.overtone.gain}` : ""}${v.coin ? `; coin ${v.coin.wave} ${v.coin.hz} Hz at ${v.coin.atMs} ms, ${v.coin.decayMs} ms, gain ${v.coin.gain}` : ""}${v.everyMs ? `; every ${v.everyMs} ms` : ""}`,
  v.gain]));

sec("haptics");
t(["Event", "Android navigator.vibrate pattern (ms)"], Object.entries(S.haptics.android).filter(([k]) => k !== "api").map(([k, v]) => [k, `[${v.join(", ")}]`]));

sec("ranks");
t(["Dodged", "Title", "Line under it"], S.ranks.map((r) => [r.d, r.title, r.line]));

sec("card");
const K = S.card;
t(["Part", "Position (canvas px)", "Type", "Colour", "Words"], [
  ["Background", `0, 0, ${K.w} x ${K.h}`, "", K.bg, ""],
  ["Mark", `x ${K.mark.x}, y ${K.mark.y}, ${K.mark.size} square, radius ${K.mark.r}`, "favicon path", `${K.mark.bg} tile, ${K.mark.fill} arrow`, ""],
  ["Brand", `x ${K.brand.x}, baseline ${K.brand.base}`, `${K.brand.font} ${K.brand.weight} ${K.brand.size}`, K.brand.color, S.copy.card.brand],
  ["Tag", `right edge ${K.tag.right}, baseline ${K.tag.base}, spacing ${K.tag.lsPx}`, `${K.tag.font} ${K.tag.weight} ${K.tag.size}, upper case`, K.tag.color, S.copy.card.tag],
  ["Paper", `x ${K.paper.x}, y ${K.paper.y}, ${K.paper.w} x ${K.paper.h}, turned ${K.paper.rot} deg about its centre; torn foot, teeth ${K.paper.toothW} wide, ${K.paper.toothH} deep`, `shadow blur ${K.paper.shadowBlur}, y ${K.paper.shadowY}`, `${K.paper.bg}, shadow ${K.paper.shadow}`, ""],
  ["Head", `x ${K.content.left}, baseline ${K.head.base}`, `${K.head.font} ${K.head.weight} ${K.head.size}, upper case`, K.head.color, S.copy.card.head],
  ["Date", `right edge ${K.content.right}, baseline ${K.date.base}`, `${K.date.font} ${K.date.weight} ${K.date.size}`, K.date.color, "device date, e.g. 29 NOV 2026"],
  ["Meta", `x ${K.content.left}, baseline ${K.meta.base}`, `${K.meta.font} ${K.meta.weight} ${K.meta.size}, upper case`, K.meta.color, S.copy.card.meta],
  ["Friend (challenge only)", `right edge ${K.content.right}, baseline ${K.versus.base}`, `${K.versus.font} ${K.versus.weight} ${K.versus.size}, upper case`, K.versus.color, S.copy.card.versus],
  ["Rules", `y ${K.rule1.y} and ${K.rule2.y}, from ${K.content.left} to ${K.content.right}`, `dash ${K.rule1.dash}, gap ${K.rule1.gap}, width ${K.rule1.width}`, K.rule1.color, ""],
  ["Score", `x ${K.content.left}, baseline ${K.score.base}, spacing ${K.score.lsPx}`, `${K.score.font} ${K.score.weight} ${K.score.size}`, K.score.color, S.copy.card.score],
  ["dodged", `score's right edge + ${K.score.gap}, baseline ${K.dodgedWord.base}`, `${K.dodgedWord.font} ${K.dodgedWord.weight} ${K.dodgedWord.size}`, K.dodgedWord.color, S.copy.card.dodged],
  ["sent away", `same x, baseline ${K.sentWord.base}`, `${K.sentWord.font} ${K.sentWord.weight} ${K.sentWord.size}`, K.sentWord.color, S.copy.card.sent],
  ["Rank", `x ${K.content.left}, baseline ${K.rank.base}, max width ${K.rank.maxW} (shrink by 2 down to ${K.rank.minSize})`, `${K.rank.font} ${K.rank.weight} ${K.rank.size}`, K.rank.color, "rank title"],
  ["Rank line", `x ${K.content.left}, baseline ${K.rankLine.base}`, `${K.rankLine.font} ${K.rankLine.weight} ${K.rankLine.size}`, K.rankLine.color, "rank line"],
  ["Squares", `x ${K.content.left}, y ${K.squares.y}, ${K.squares.size} square, gap ${K.squares.gap}, radius ${K.squares.r}`, `mark ${K.squares.markFont} ${K.squares.markWeight} ${K.squares.markSize} on pages nobody can dodge, ${K.squares.markRise} below centre`, `dodged ${K.squares.dodged}, got ${K.squares.got}, slow ${K.squares.slow}, mark ${K.squares.markColor}`, K.squares.mark],
  ["Where heading", `x ${K.content.left}, baseline ${K.where.base}`, `${K.where.font} ${K.where.weight} ${K.where.size}, upper case`, K.where.color, S.copy.card.where],
  ["Rows", `baseline ${K.rows.base} + row x ${K.rows.step}, at most ${K.rows.max}`, `${K.rows.font} ${K.rows.weight} ${K.rows.size}; count ${K.rows.countWeight}; dot leader ${K.rows.leaderDot} dots every ${K.rows.leaderDot + K.rows.leaderGap}, ${K.rows.leaderRise} above baseline, ${K.rows.leaderPad} clear of the words`, `${K.rows.color}, leader ${K.rows.leaderColor}`, `address ... ×count; past ${K.rows.max} rows the last row is "${S.copy.card.more}"`],
  ["Footnote", `x ${K.content.left}, baseline ${K.footnote.base}`, `${K.footnote.font} italic ${K.footnote.weight} ${K.footnote.size}`, K.footnote.color, S.copy.card.footnote],
  ["Beat line", `x ${K.beat.x}, baseline ${K.beat.base}`, `${K.beat.font} ${K.beat.weight} ${K.beat.size}`, K.beat.color, S.copy.card.beat],
  ["Address", `x ${K.host.x}, baseline ${K.host.base}`, `${K.host.font} ${K.host.weight} ${K.host.size}`, K.host.color, S.copy.card.host],
  ["Sticker", `centre ${K.sticker.cx}, ${K.sticker.cy}; diameter ${K.sticker.d}; turned ${K.sticker.rot} deg`, `${K.sticker.weight} ${K.sticker.size}, raised ${K.sticker.glyphRise}`, `${K.sticker.bg} disc, ${K.sticker.color} glyph`, K.sticker.glyph],
]);

sec("copy");
const rows = [];
(function walk(v, key) {
  if (typeof v === "string") rows.push([key, v]);
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, key ? `${key}.${k}` : k);
})(S.copy, "");
t(["Key", "Words"], rows);

sec("pagewords");
const pw = [];
for (const [name, page] of [...Object.entries(S.pages), ...Object.entries(S.destinations)]) {
  for (const e of page.elements) {
    if (e.text !== undefined) pw.push([name, e.id, e.text]);
    if (e.spans) pw.push([name, e.id, e.spans.map((s) => s[0]).join("")]);
    if (e.paras) e.paras.forEach((p, i) => pw.push([name, `${e.id} paragraph ${i + 1}`, p]));
    if (e.tail) { pw.push([name, `${e.tail.id} title`, e.tail.title.text]); pw.push([name, `${e.tail.id} list`, e.tail.list.text]); }
  }
}
t(["Page", "Element", "Words"], pw);

console.log(out.join("\n"));
