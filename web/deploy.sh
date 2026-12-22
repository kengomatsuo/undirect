#!/usr/bin/env bash
# Build, check and publish the website.
#
#   web/deploy.sh build   generate the site from web/ (50 languages, sitemap, 404)
#   web/deploy.sh check   build, then validate links, hreflang and the sitemap
#   web/deploy.sh serve   build and serve the site at http://127.0.0.1:8790
#   web/deploy.sh web     build, check, then deploy the site to Cloudflare (Worker undirect-site)
# The site is built into <build-dir.sh>/site, a temp folder outside the repo.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GEN="$REPO_ROOT/web/_generator"
DIST="$("$REPO_ROOT/build-dir.sh")/site"

build() { python3 "$GEN/generate.py" --output-dir "$DIST"; echo "Site built in $DIST"; }
check() { build; python3 "$GEN/validate.py" "$DIST"; }

deploy_web() {
  check
  python3 "$GEN/test_indexnow.py"
  local indexnow_ready=0
  if python3 "$GEN/generate.py" --output-dir "$DIST" --prepare-indexnow; then
    indexnow_ready=1
  else
    echo "WARNING: could not prepare changed IndexNow URLs"
  fi
  # GitHub Pages served the site until GitHub suspended the account on 2026-11-29. The site is
  # now the static assets of the Worker undirect-site (web-host/wrangler.jsonc), with
  # undirect.matsuokengo.com as its Custom Domain. Piped through cat so wrangler runs non-interactive.
  [ -d "$REPO_ROOT/web-host/node_modules" ] || bun install --cwd "$REPO_ROOT/web-host" >/dev/null
  (
    cd "$REPO_ROOT/web-host"
    bunx --no-install wrangler r2 object put product-site-films/media/film.mp4 --remote --file "$DIST/media/film.mp4" --content-type video/mp4
    rm "$DIST/media/film.mp4"
    bunx --no-install wrangler deploy --assets "$DIST" | cat
  )
  echo "Deployed."
  if [ "$indexnow_ready" -eq 1 ]; then
    python3 "$GEN/generate.py" --output-dir "$DIST" --indexnow || echo "WARNING: retry IndexNow with the retained release plan"
  fi
}

case "${1:-help}" in
  build) build ;;
  check) check ;;
  serve) build; cd "$DIST" && exec python3 -m http.server 8790 --bind 127.0.0.1 ;;
  web)   deploy_web ;;
  *)     sed -n '2,8p' "$0" ;;
esac
