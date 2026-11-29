# Trap pages: the Tap Test, the daily redirect log and the calm pages

Three public parts of the site built on the same evidence: where a tap was sent. Their words are
in `docs/research/trap-pages-copy.md` and live in `web/_generator/trap_strings/`.

## The Tap Test (`/tap-test/`, trap pages in `web/demo/tap/`)

Eight made-up trap pages and two controls, scored by where the tab really went. Each trap's
destination is a stand-in page on a site of its own, `taptest-<key>.pages.dev` (t1 to t8, c1, c2):
pages.dev is a public suffix, so each project is a separate site and a block learned on one trap
cannot answer for the next. The stand-in reports `GET /hit?s=<run>&k=<key>` to the recorder
Worker `tap-record` (`tap-test/recorder/`), a Durable Object per run that keeps the key and the
time and deletes itself a day later. `web/demo/tap/tap.js` asks `GET /s/<run>`; the score never
rests on what a person says happened. `tap-test/deploy.sh` publishes the recorder and the ten
stand-ins (Pages projects are made with `--force`, or wrangler turns them into Workers on the
account's workers.dev subdomain, the same site as the recorder). The trap pages' words are
`web/demo/tap/words.js`, written by the site build from `trap_strings/en-only.json`.

## The daily redirect log (`/log/`, `/log/feed.xml`, `/log/log.json`)

The Worker `tap-log` (`probe/worker.ts`, `probe/wrangler.jsonc`) runs every day at 02:23 UTC on a
cron: it drives Chrome through Cloudflare Browser Run with the iPhone 15 screen and user agent
(`probe/core.mjs`), four sites at a time on one browser so the run stays inside the free plan's
10 browser minutes a day. Each site is opened, given time for its ads, scrolled, tapped on two
blank spots and one in-site link and sent Back three times; every cross-site address a tab was sent
to is recorded with the trick, the kind of site and where it went next. It also revisits the ad
addresses in `web/_generator/scams.json` that carry an `entry` URL. The day goes into the D1
database `tap-log`, table `days`. The same Worker renders the log's rows, `/log/feed.xml` and
`/log/log.json`; the site Worker `undirect-site` (`web-host/src/index.ts`) passes those two paths
to it and fills `#log-days` on `/log/` on every request, so a new day shows with no rebuild.
`POST /run` with the `x-run-key` header set to the `RUN_KEY` secret runs it by hand.
`bun probe/probe.mjs` runs the same probe in WebKit on any machine and writes
`web/_generator/log/<date>.json`, the offline fallback the site build reads when the Worker cannot
be reached. It ran on GitHub Actions until GitHub suspended the account on 2026-11-29.

The site list is the `PROBE_SITES` secret on `tap-log`, a JSON list of `{kind, url}`, with its
copy in `probe/.env` (gitignored, backed up by the vault); `bunx wrangler secret bulk` from that
file sets it. The repository is public, so the list never enters git, a log or a day: a row names
the kind of site, the trick and the destination, never the publisher. A destination that shares
the publisher's own name is written as "another address of the same site", and nothing after it
may name the publisher either.

## The calm pages (`/what-is/<slug>/` in every site language)

One page per address in `scams.json` and one per fake warning's words the log holds, built by
`web/_generator/trap_pages.py` with the facts the log and `scams.json` give (first and last
seen, days, kind of site, trick, where it went next). An address is added by appending it to
`scams.json`; a fake warning's words get their page at the next site build after the probe records them (`web/deploy.sh web` reads the live log). A language has
calm pages once `trap_strings/<code>.json` exists with every key `en-GB.json` has.
