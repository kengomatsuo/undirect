#!/bin/bash
# App Store Connect pipeline for Undirect, modelled on Cutling's deploy.sh.
set -euo pipefail

export RUBYOPT="-EUTF-8"
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8

FASTLANE="${FASTLANE:-$(command -v fastlane || echo /Users/hafang/.rbenv/shims/fastlane)}"
REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$REPO_ROOT"
# Every archive, export and DerivedData goes here, in the temp folder, never in the repo.
BUILD_DIR="$("$REPO_ROOT/build-dir.sh")"
. "$HOME/.claude/scripts/at-commit.sh"

# The App Store Connect API key lives outside this repo. Default is Cutling's
# (same team, PM3K35YS39); override with UNDIRECT_ASC_KEY_FILE.
export UNDIRECT_ASC_KEY_FILE="${UNDIRECT_ASC_KEY_FILE:-/Users/hafang/Repositories/Cutling/fastlane/asc_api_key.json}"

usage() {
  cat <<EOF
Usage: ./deploy.sh [command]

Release binaries come from Xcode Cloud: python3 Support/AppStore/cloud_build.py.
'build', 'mas' and 'release' archive on this Mac, only when Xcode Cloud cannot.

Commands:
  bump [part]       Raise MARKETING_VERSION and CURRENT_PROJECT_VERSION in
                    project.yml, then run xcodegen
                    (part = patch (default) | minor | major | build; build keeps
                    the marketing version and only raises the build number)
  metadata          Generate fastlane/metadata from Support/AppStore/locales.json,
                    verify the limits, upload every locale's text to the editable
                    iOS version (creates it when none is editable)
  metadata_mac      The same for macOS (fastlane/metadata_mac, platform osx)
  verify            Generate and check the metadata folders, upload nothing
  build             Archive and export the iOS IPA ($BUILD_DIR/ios/Undirect.ipa)
  binary            Upload the built IPA to App Store Connect / TestFlight; run
                    'build' first; does not submit for review; deletes the
                    IPA and its archive once uploaded
  mas               Archive the Mac App Store pkg and upload it to App Store
                    Connect / TestFlight; does not submit for review
  upload            metadata + metadata_mac (text only)
  screenshots       Upload Support/AppStore/iphone and ipad to every locale
  screenshots_mac   Upload Support/AppStore/mac to every locale
                    (neither screenshot command runs as part of another one)
  previews          Upload the App Store preview videos (Support/AppStore/upload_previews.py)
                    to every locale of the editable iOS and macOS versions; takes
                    its flags (--locales, --platform, --verify-only), needs the
                    renders in ../undirect-promo/out, and reads every set back
  pages             Create or update the custom product pages from
                    Support/AppStore/custom_pages.json (promo text, keywords,
                    reordered iPhone and iPad frames, every locale) and read them
                    back; takes --locales, --pages, --no-screenshots,
                    --verify-only; never submits
  release [part]    Everything, both platforms: bump (part as for bump), upload
                    the text and screenshots, build and upload the iOS and Mac binaries, submit
                    both for review set to release as soon as Apple approves,
                    then commit and push project.yml. Re-check the store
                    screenshots against the build first
  status            Print versions and builds per platform from App Store Connect
  help              Show this help

A release, all of it, when Xcode Cloud cannot build:
  ./deploy.sh release
EOF
}

bump() {
  local part="${1:-patch}"
  python3 - "$part" <<'PY'
import re, sys
part = sys.argv[1]
p = "project.yml"
s = open(p, encoding="utf-8").read()
mv = re.search(r'MARKETING_VERSION:\s*"([\d.]+)"', s)
bv = re.search(r'CURRENT_PROJECT_VERSION:\s*"(\d+)"', s)
if not mv or not bv:
    sys.exit("ERROR: MARKETING_VERSION or CURRENT_PROJECT_VERSION not found in project.yml")
a = [int(x) for x in mv.group(1).split(".")] + [0, 0, 0]
major, minor, patch = a[:3]
if part == "major": major, minor, patch = major + 1, 0, 0
elif part == "minor": minor, patch = minor + 1, 0
elif part == "patch": patch += 1
elif part != "build": sys.exit(f"ERROR: bump takes major|minor|patch|build (got '{part}')")
version = mv.group(1) if part == "build" else f"{major}.{minor}.{patch}"
build = int(bv.group(1)) + 1
s = s.replace(mv.group(0), f'MARKETING_VERSION: "{version}"').replace(bv.group(0), f'CURRENT_PROJECT_VERSION: "{build}"')
open(p, "w", encoding="utf-8").write(s)
print(f"==> {mv.group(1)} ({bv.group(1)}) -> {version} ({build})")
print("    Check the number is above the highest build on App Store Connect: ./deploy.sh status")
PY
  xcodegen generate
}

# No archive starts while a callback Apple calls off the main thread is a plain closure.
check_closures() {
  bun "$HOME/.claude/scripts/swift-thread-closures.ts" "$REPO_ROOT" \
    || { echo "not built: a callback Apple calls off the main thread is a plain closure (swift.md)"; exit 1; }
}

gen_metadata() { python3 fastlane/generate_metadata.py && ./fastlane/verify_metadata.sh; }

# fastlane edits the newest version, even one in review: it renamed Mac 1.0.1 to
# 1.0.2 mid-review (2026-10-03). Refuse while a version of $1 is in review.
not_in_review() {
  ASC_KEY_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["key_id"])' "$UNDIRECT_ASC_KEY_FILE")"
  ASC_ISSUER_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["issuer_id"])' "$UNDIRECT_ASC_KEY_FILE")"
  ASC_PRIVATE_KEY_PATH="$(dirname "$UNDIRECT_ASC_KEY_FILE")/AuthKey_$ASC_KEY_ID.p8"
  export ASC_KEY_ID ASC_ISSUER_ID ASC_PRIVATE_KEY_PATH
  local busy
  busy="$(asc versions list --app 6810513194 --platform "$1" --output json | python3 -c '
import json, sys
rows = json.load(sys.stdin)["data"]
print(" ".join(v["attributes"]["versionString"] for v in rows
               if v["attributes"].get("appStoreState") in ("WAITING_FOR_REVIEW", "IN_REVIEW")))')"
  if [ -n "$busy" ]; then
    echo "$1 $busy is in review; cancel it first or wait. Not uploading metadata." >&2
    return 1
  fi
}

mas() {
  xcodegen generate
  $FASTLANE mac upload_mas
  # The archive registers its own Safari extension. A second copy can make
  # Safari swap extensions and wipe the owner's storage (2026-10-01).
  find "$BUILD_DIR" -name "Undirect.app" -type d -prune 2>/dev/null | while read -r app; do
    # pluginkit -r answers 1 for a copy it never registered, which under set -e left the archive's own copy registered.
    pluginkit -r "$app/Contents/PlugIns/Undirect Extension.appex" 2>/dev/null || true
    # lsregister answers 1 for an app it never registered (-10814), which
    # failed the whole command after a good upload (2026-11-20).
    /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -u "$app" || true
  done
  rm -rf "$BUILD_DIR/mas"
  pluginkit -mAvvv -D -i com.matsuokengo.undirect.Extension | grep "Path" || true
}

case "${1:-help}" in
  bump)             bump "${2:-patch}" ;;
  verify)           gen_metadata ;;
  metadata)         not_in_review IOS && gen_metadata && $FASTLANE ios upload_metadata ;;
  metadata_mac)     not_in_review MAC_OS && gen_metadata && $FASTLANE mac upload_metadata_mac ;;
  upload)           not_in_review IOS && not_in_review MAC_OS && gen_metadata && $FASTLANE ios upload_metadata && $FASTLANE mac upload_metadata_mac ;;
  build)            at_commit && check_closures && xcodegen generate && $FASTLANE ios build ;;
  binary)           $FASTLANE ios upload_binary && rm -rf "$BUILD_DIR/ios" ;;
  mas)              at_commit && check_closures && mas ;;
  release)
    # One command per line: set -e skips a failure inside an && chain.
    at_commit
    check_closures
    not_in_review IOS
    not_in_review MAC_OS
    bump "${2:-patch}"
    gen_metadata
    $FASTLANE ios build
    $FASTLANE ios upload_binary
    rm -rf "$BUILD_DIR/ios"
    mas
    $FASTLANE ios release
    $FASTLANE mac release_mac
    rm -rf "$BUILD_DIR"
    git add project.yml
    git commit -m "Version $(grep -o 'MARKETING_VERSION: "[0-9.]*"' project.yml | grep -o '[0-9.]*') ($(grep -o 'CURRENT_PROJECT_VERSION: "[0-9]*"' project.yml | grep -o '[0-9]*')) is submitted on both platforms and releases on approval"
    git pull --no-rebase && git push ;;
  screenshots)      $FASTLANE ios upload_screenshots ;;
  screenshots_mac)  $FASTLANE mac upload_screenshots_mac ;;
  previews)
    ASC_KEY_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["key_id"])' "$UNDIRECT_ASC_KEY_FILE")"
    ASC_ISSUER_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["issuer_id"])' "$UNDIRECT_ASC_KEY_FILE")"
    ASC_PRIVATE_KEY_PATH="$(dirname "$UNDIRECT_ASC_KEY_FILE")/AuthKey_$ASC_KEY_ID.p8"
    export ASC_KEY_ID ASC_ISSUER_ID ASC_PRIVATE_KEY_PATH
    shift
    python3 Support/AppStore/upload_previews.py "$@" ;;
  pages)
    ASC_KEY_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["key_id"])' "$UNDIRECT_ASC_KEY_FILE")"
    ASC_ISSUER_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["issuer_id"])' "$UNDIRECT_ASC_KEY_FILE")"
    ASC_PRIVATE_KEY_PATH="$(dirname "$UNDIRECT_ASC_KEY_FILE")/AuthKey_$ASC_KEY_ID.p8"
    export ASC_KEY_ID ASC_ISSUER_ID ASC_PRIVATE_KEY_PATH
    shift
    python3 Support/AppStore/custom_pages.py "$@" ;;
  status)
    # asc takes the key from the environment; the .p8 sits beside the json.
    ASC_KEY_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["key_id"])' "$UNDIRECT_ASC_KEY_FILE")"
    ASC_ISSUER_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["issuer_id"])' "$UNDIRECT_ASC_KEY_FILE")"
    ASC_PRIVATE_KEY_PATH="$(dirname "$UNDIRECT_ASC_KEY_FILE")/AuthKey_$ASC_KEY_ID.p8"
    export ASC_KEY_ID ASC_ISSUER_ID ASC_PRIVATE_KEY_PATH
    asc status --app 6810513194 ;;
  help|*)           usage ;;
esac
