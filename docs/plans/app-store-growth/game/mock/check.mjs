// Prints every number, colour or line of copy in the mock's drawing code (and in design.md's
// value tables) that spec.json does not hold. A value that lives only in drawing code is one
// the builder would have to guess. Exit code 1 when anything is missing.
//
// Scanned: web/game/draw.js (all drawing), design.md table rows (lines starting with "|").
// Not scanned: mock/sheet.js and mock/mock.css, which only lay frames out on the contact sheet
// and hold the sample play's made-up scores.
//
// Run: node docs/plans/app-store-growth/game/mock/check.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const game = join(here, "..", "..", "..", "..", "..", "web", "game");
const spec = JSON.parse(readFileSync(join(game, "spec.json"), "utf8"));

const nums = new Set();
const colors = new Set();
const strings = new Set();
const addNum = (n) => nums.add(String(Number(n)));
(function walk(v) {
  if (typeof v === "number") addNum(v);
  else if (typeof v === "string") {
    strings.add(v);
    for (const m of v.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) colors.add(m[0].toLowerCase());
    for (const m of v.replace(/#[0-9a-fA-F]{3,8}\b/g, " ").matchAll(/-?\d+(?:\.\d+)?/g)) { addNum(m[0]); addNum(Math.abs(Number(m[0]))); }
  } else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") { Object.keys(v).forEach((k) => strings.add(k)); Object.values(v).forEach(walk); }
})(spec);
for (const c of spec.meta.codeConstants.values) addNum(c);

const problems = [];
const ignored = [];

function scanCode(file) {
  const src = readFileSync(join(game, file), "utf8");
  src.split("\n").forEach((raw, i) => {
    let line = raw.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
    if (line.includes("http://www.w3.org/2000/svg")) { ignored.push(`${file}:${i + 1} SVG namespace URL`); line = line.replaceAll("http://www.w3.org/2000/svg", ""); }
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) if (!colors.has(m[0].toLowerCase())) problems.push(`${file}:${i + 1} colour ${m[0]} is not in spec.json`);
    line = line.replace(/#[0-9a-fA-F]{3,8}\b/g, " ");
    for (const m of line.matchAll(/"([^"\\]*)"|'([^'\\]*)'|`([^`\\$]*)`/g)) {
      const s = m[1] ?? m[2] ?? m[3];
      if (/^[A-Z][a-z’']+( [a-z’']+)+[.!?]?$/.test(s) && !strings.has(s)) problems.push(`${file}:${i + 1} copy "${s}" is not in spec.json`);
    }
    const code = line.replace(/"[^"]*"|'[^']*'/g, '""');
    for (const m of code.matchAll(/(?<![\w$.])(\d+(?:\.\d+)?(?:e-?\d+)?)(?![\w.])/g)) {
      if (!nums.has(String(Number(m[1])))) problems.push(`${file}:${i + 1} number ${m[1]} is not in spec.json`);
    }
  });
}

function scanTables(file) {
  const src = readFileSync(join(here, "..", file), "utf8");
  let inTable = false;
  src.split("\n").forEach((raw, i) => {
    if (raw.startsWith("<!-- values:")) inTable = true;
    if (raw.startsWith("<!-- /values")) inTable = false;
    if (!inTable || !raw.startsWith("|") || /^\|[\s|:-]+\|?$/.test(raw)) return;
    const line = raw.replace(/`[^`]*`/g, (s) => s); // code spans count too
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) if (!colors.has(m[0].toLowerCase())) problems.push(`${file}:${i + 1} colour ${m[0]} is not in spec.json`);
    for (const m of line.replace(/#[0-9a-fA-F]{3,8}\b/g, " ").matchAll(/(?<![\w.])-?(\d+(?:\.\d+)?)(?![\w])/g)) {
      if (!nums.has(String(Number(m[1])))) problems.push(`${file}:${i + 1} number ${m[1]} is not in spec.json`);
    }
  });
}

scanCode("draw.js");
scanTables("design.md");

console.log(`spec.json holds ${nums.size} distinct numbers, ${colors.size} colours, ${strings.size} strings.`);
console.log(`Scanned: web/game/draw.js, design.md value tables (between <!-- values --> markers).`);
for (const g of ignored) console.log(`ignored: ${g}`);
if (problems.length) {
  for (const p of problems) console.log(p);
  console.log(`${problems.length} value(s) missing from spec.json.`);
  process.exit(1);
}
console.log("0 values missing from spec.json.");
