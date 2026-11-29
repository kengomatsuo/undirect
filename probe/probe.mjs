// Runs the tap log's probe once on this machine, in WebKit, and writes web/_generator/log/<date>.json.
// The daily run is the Cloudflare Worker in worker.ts; this is for a check by hand.
//
//   PROBE_SITES='[{"kind":"news","url":"https://…"}]' bun probe/probe.mjs [--date 2026-11-30]
import { webkit } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runProbe } from "./core.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const date = arg("--date") || new Date().toISOString().slice(0, 10);
const sites = (() => {
  try { return JSON.parse((process.env.PROBE_SITES || "[]").trim().replace(/^'|'$/g, "")); } catch { return []; }
})();
const scams = JSON.parse(readFileSync(join(ROOT, "web/_generator/scams.json"), "utf8"));
const browser = await webkit.launch();
const out = await runProbe({ browser, sites, scams, date, engine: `WebKit ${browser.version()} with the iPhone 15 profile` });
await browser.close();
const file = join(ROOT, "web/_generator/log", `${date}.json`);
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
console.log(`${date}: ${out.loaded} of ${out.sites} sites loaded, ${out.rows.length} rows, ${out.hops.length} hops`);
