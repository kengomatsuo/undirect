# Undirect

A Safari web extension for macOS and iOS that stops pages from taking a click to open or redirect somewhere the user did not ask for. The guard is JavaScript in `Extension/Resources/`; the container app (`App/`) is SwiftUI.

- `project.yml` is the source of truth; `Undirect.xcodeproj` is generated and gitignored (`xcodegen generate`). Schemes: `Undirect-macOS`, `Undirect-iOS`.
- Icons regenerate from `python3 Support/icon/build.py`; the package stays named `AppIcon.icon` to match `ASSETCATALOG_COMPILER_APPICON_NAME`.
- The guard detects in the page and blocks at the network layer: a caught attempt names a host, which the background page turns into a `declarativeNetRequest` rule. Per-site shortcuts: `Extension/Resources/sites/recipes.js`.
- Rule precedence (one site beats everywhere) lives only in `UndirectSite.ruleFor()`; the default, which ships as block, applies where no rule is set; deception detectors do not consult the rules.
- Release binaries build on Xcode Cloud: `python3 Support/AppStore/cloud_build.py` starts the hand-run "Release" workflow, and `ci_scripts/ci_post_clone.sh` generates the project there. `./deploy.sh build`, `mas` and the binary half of `release` archive on this Mac, only when Xcode Cloud cannot; `./deploy.sh upload` uploads the store text for both platforms (`metadata` is iOS, `metadata_mac` macOS); `screenshots` and `screenshots_mac` upload the pictures.
- The iOS `deploymentTarget` is 17.0, the lowest iOS a simulator walk passed; the lowest simulator runtime the Mac now holds is 17.2.
- Store copy, review notes and App Privacy answers: `Support/AppStore/metadata.md`. Items that need the Account Holder: `docs/app-store-submission.md`.

## Tests

`python3 tests/build.py && python3 tests/serve.py`, then open `http://127.0.0.1:8766/run.html` with the extension switched off in that browser, or the guard vetoes the harness's own clicks. `bun tests/background.test.mjs` tests the background page and `bun tests/fx.test.mjs` the calculations in `content/fx.js`. The harness forces `mode: "everywhere"`, since the shipping default guards no site until a toolbar press.
