#!/usr/bin/env bash
# Publish the Tap Test's recorder and its ten stand-in destination sites.
#   tap-test/deploy.sh   deploys the recorder Worker, then the stand-in page to
#                        taptest-<key>.pages.dev for every trap and control.
# Each key gets its own pages.dev project because pages.dev is a public suffix:
# every project is a separate site, so a block learned on one trap cannot
# answer for the next.
set -euo pipefail
cd "$(dirname "$0")"
bun install --frozen-lockfile >/dev/null
WR=(bunx --no-install wrangler)
"${WR[@]}" deploy -c recorder/wrangler.jsonc
# The stand-in page's words come from the site's own strings file.
python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); w={k:v for k,v in d.items() if k.startswith(("standin_","tap_trap","tap_control"))}; print("// Written by tap-test/deploy.sh from web/_generator/trap_strings/en-only.json.\nwindow.LANDING_WORDS = "+json.dumps(w,ensure_ascii=False,indent=1)+";")' ../web/_generator/trap_strings/en-only.json > landing/words.js
existing="$("${WR[@]}" pages project list 2>/dev/null || true)"
for key in t1 t2 t3 t4 t5 t6 t7 t8 c1 c2; do
  project="taptest-$key"
  # --force keeps it a Pages project on pages.dev; without it wrangler makes a
  # Worker on the account's workers.dev subdomain, the same site as the recorder.
  grep -q " $project " <<<"$existing" || "${WR[@]}" pages project create "$project" --production-branch main --force
  "${WR[@]}" pages deploy landing --project-name "$project" --branch main --commit-dirty=true
done
# The stand-in ad scripts the demo and the Tap Test load from another site, so a page sees third-party code.
ads="$(mktemp -d)"; cp ../web/demo/ads/*.js ../web/demo/pop.js "$ads/"
existing="$("${WR[@]}" pages project list 2>/dev/null || true)"
grep -q " taptest-ads " <<<"$existing" || "${WR[@]}" pages project create taptest-ads --production-branch main --force
"${WR[@]}" pages deploy "$ads" --project-name taptest-ads --branch main --commit-dirty=true
