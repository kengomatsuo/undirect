# Getting Undirect onto App Store Connect

What is done, what needs an Apple account, and one judgement call.

## Done in the repo

- `ITSAppUsesNonExemptEncryption` is `false` on both app targets. The app uses no
  encryption of its own, and Apple's guidance sets the key to NO when a build
  only relies on what the system provides. Without the key, App Store Connect
  runs the export questionnaire on every upload.
- `PrivacyInfo.xcprivacy` declares no collection, no tracking, and the one
  required-reason API the app touches: `UserDefaults` under `CA92.1`, which backs
  the flag remembering the welcome screen was shown.
- App icon is a square, unmasked 1024 in the asset catalog, plus the macOS sizes.
- Screenshots and banners (2026-11-27, UND-SHOTS): one picture across every frame, in the system of Cutling's main
  store page, built by `Support/AppStore/poster/` (its README has every command): 8 iPhone, 8 iPad, 8 + 8 iPhone Duo
  and 5 Mac frames plus a 5244 x 2950 banner, in all 50 languages, each language's popup, Safari menu and app name
  in its own words; `poster/upload.py` uploads and reads every set back by checksum. What follows is the set it replaced.
- Screenshots (2026-10-01, per `docs/aso/research.md`): five frames on iPhone 6.9"
  1320x2868, iPad 13" 2064x2752 and Mac 2880x1800, in all 50 locales. Frame 1 is the
  search words ("Popup blocker for Safari") over a smaller promise line; 2 the page menu
  (Mac: toolbar button and switch); 3 the Everywhere list; 4 the popup on its own;
  5 the Settings screen. Every frame is dark (2026-11-08). iOS and the Mac app are real
  captures in dark mode. Mac frames 1, 2 and 4 are the shipping popup HTML rendered dark
  (`capture_mac_popup.py`) over a real Safari dark frame from the 1.0.3 Mac take. The
  Everywhere list keeps three of the debug sample's six rows. Captions are in
  `Support/AppStore/headlines.json` (`en` feeds the English default sets), line breaks
  chosen at word boundaries in `rebreaks.json`, rendered by
  `Support/AppStore/render_screenshots.py` (one Chrome over DevTools,
  `render_cdp.mjs`) and reviewed with `contact_sheet.py`.
- Store copy, review notes and the App Privacy answers are written in
  `Support/AppStore/metadata.md`, each field counted against its limit.
- Release configuration builds on both platforms.

## Done on the account (checked 2026-09-17)

- Xcode is signed in to team `PM3K35YS39`: provisioning profiles exist for
  `com.matsuokengo.undirect` and `com.matsuokengo.undirect.Extension`, iOS and
  Mac, store and development.
- The iOS app group `group.com.matsuokengo.undirect` is registered; both iOS
  profiles carry it.
- Support and privacy pages resolve: `undirect.matsuokengo.com/support/` and
  `/privacy/` both return 200.

## Submitted (2026-09-18)

iOS 1.0 and macOS 1.0, both build 3, are Waiting for Review. Screenshots were
replaced with the demo-page set, and the review notes describe the press-to-turn-on
flow. App Review can reproduce every stop at `undirect.matsuokengo.com/demo/`.

## macOS rejected, 2.1(a) (2026-09-21)

The reviewer found the toolbar button "greyed out and unresponsive". Safari
greys every extension's button on the Start Page, and build 3 set no popup
there: a tab with no site was painted popup-less, so the press went to
`onClicked`, which returns when there is no site. Reproduced on the TestFlight
build. Build 4 sets `default_popup` in the manifest and keeps the popup on a
tab with no site, where it says the button works on websites; the popup is
cleared only on a real site that is off, so one press still turns it on.
Build 4 was checked on the Start Page through TestFlight and resubmitted the
same day, with the review notes' step 4 rewritten to match.

iOS build 3 was left in review. On the iOS Simulator (2026-09-21) Safari's Start
Page shows no page-menu button and the address field opens only the keyboard,
so no press reaches the extension on a tab without a site.

Two leads were ruled out first. Signing: the exported extension carries no
provisioning profile, but neither do the Mac App Store Safari extensions from
Fonts Ninja and Mendeley. Website access: with every site set to Ask, the press
brings up Safari's permission prompt as it should.

## iOS rejected, 2.1 Information Needed (2026-09-21)

The reviewer, on an iPad Pro 11-inch, stopped at the setup screen and asked for
a demo video. Their screenshot showed why: the button said Open Safari Settings
and called `UIApplication.openSettingsURLString`, which opens the app's own
page in Settings, nowhere near Safari's Extensions pane.

Build 5 calls `SFSafariSettings.openExtensionsSettings(forIdentifiers:)`, which
the SDK header says opens that extension's page, and drops the old path. That
call and the state read both arrived in iOS 26.2, so the minimum is now 26.2.
The setup screen and the welcome sheet share one button, bottom-anchored and
`.glassProminent`. In the iOS 27 Simulator the call reports no error and still
opens Settings at its top level, on both iPhone and iPad. On a physical device
the owner confirmed it lands on Safari's extension page, so the Simulator is
the thing that cannot follow the link. Resubmitted without the video on 2026-09-22.

## The judgement call, settled

The per-site recipe naming lunarx.to was dropped (2026-09-10) and the shipped
block list, which named a host lunarx.to loads, was deleted (2026-09-17). The
bundle names no site.

## Two things found by opening the account

The team is `PM3K35YS39`. The macOS app group had been prefixed `5MPWBL8F42`,
which is the user identifier printed on the Apple Development certificate rather
than the Team ID. Ad-hoc signing validates neither, so it resolved locally and
would have failed the moment the build was signed for real. Corrected, and the
container resolves under the new prefix.

The Apple Developer Program License Agreement has been updated, and App Store
Connect states that the Account Holder must accept it before any new app can be
submitted. Nobody else can accept it.

## The pipeline (2026-10-01)

`./deploy.sh help` lists it. Fastlane under `fastlane/` drives App Store Connect with
the Cutling API key, read by absolute path (`UNDIRECT_ASC_KEY_FILE` overrides) and
never copied here; it belongs to team `PM3K35YS39`. Text for all 50 storefronts is
generated from `Support/AppStore/locales.json` by `fastlane/generate_metadata.py`
and checked by `fastlane/verify_metadata.sh`. `bump` raises both numbers in
`project.yml`; a live version's train is closed, so the next upload needs a new
marketing version (1.0.1), and the build number must beat the highest on either
platform. The key cannot make cloud-managed distribution certificates, so
xcodebuild signs with the Apple ID Xcode is signed in with. App Store Connect
also refuses an extension `extension_description` over 112 characters
(`check.py` now says so). `screenshots` and `screenshots_mac` exist and are never
run by another command. Localized sets (headlines from `Support/AppStore/headlines.json`,
the few rebroken ones in `rebreaks.json`) come from `Support/AppStore/render_screenshots.py`
and land in `Support/AppStore/<code>/<kind>`; staging uses them and falls back to the English set. After `mas`, unregister the build products (see the
one-Safari-copy rule).

## Rating prompt (build 8)

Build 8 adds Apple's standard review request: the app asks once per version, a few seconds after the rules list is on screen and the extension has stopped at least one thing. TestFlight builds never show the sheet, so there is nothing to test there; the first prompts appear in App Store installs. It adds no App Privacy answers (`UserDefaults` is already declared under CA92.1). Full account: [docs/review-prompt.md](review-prompt.md).

## Store assets match the release

On 2026-10-03 Undirect 1.0.2 (new popup) went to submission with screenshots and previews
carried over from 1.0.1 that still showed the old popup, and the mismatch was mentioned
only afterwards. The owner cancelled the submission: "you're just gonna stop there?" The
listing is what people judge the update by, and App Review compares it with the build.

Before any submission, list what the release changes on screen, then check every
screenshot frame and preview that shows that area. If one shows the old UI, recapture and
re-upload it in the same job without asking.

## Store copy needs ASO research first

On 2026-10-01 the keywords and subtitles in 50 languages had no research behind them. The
owner wanted "not just the apple but the street-wise one": Apple's rules, practitioner
sources and competitors' real keyword choices per market, recorded in
[aso/research.md](aso/research.md). Run that research before writing or translating any
store copy (name, subtitle, keywords, promo text).

## Per-language films are still pending

On 2026-10-02 the owner said "just English for now" about the promo film (website,
Film-v5). That covers the film only. The App Store previews are localized per locale:
captions written blind, recorded screens in English, matching the store screenshots.
The owner asked for per-language videos and parked only the film. Open options: re-record
about 10 top languages in their own UI with RocketSim plus captions for the other 40
(about half a day); captions only in all 50 (about 2 hours); re-record all 50 (1-2 days).
Sources are in `~/Repositories/undirect-promo`, captions in `storyboard/strings/<code>.json`.
Say this in the first reply of each session.

## One command releases both apps (2026-11-07)

`./deploy.sh release [patch|minor|major|build]` refuses while either platform
has a version in review, then bumps, uploads the text and the store screenshots, builds and uploads
both binaries, and submits both with `automatic_release: true`, so each goes live
the moment App Review approves it. fastlane 2.234.0 sets the release type
inside the metadata upload (`deliver/lib/deliver/upload_metadata.rb`), so the
`release` lanes upload text in the same call as the submit, and with no
`build_number` they wait for the newest build of the version to finish
processing. Export compliance is answered `false`, matching
`ITSAppUsesNonExemptEncryption` in `project.yml`. Re-check the store
screenshots against the build before running it; the command cannot.

## Where release binaries build

Release binaries build on Xcode Cloud, never on the Mac. This is the owner's
instruction of 2026-11-21: the Mac is shared by every session, and a local
archive starves them.

How the Xcode Cloud workflow was set up (worked 2026-11-21):

- Xcode > Integrate > Create Workflow makes the product (the API cannot); a project generated by xcodegen needs a committed `ci_scripts/ci_post_clone.sh` that runs `brew install xcodegen` and `xcodegen generate`.
- The default workflow builds on every push to main; PATCH `/v1/ciWorkflows/<id>` with `branchStartCondition.source.patterns: []` and ARCHIVE actions (`buildDistributionAudience: APP_STORE_ELIGIBLE`) makes it a hand-started release, then `POST /v1/ciBuildRuns` with the workflow and the main `scmGitReferences` id starts it (`Support/AppStore/cloud_build.py`).
- A manual run needs its branch in the workflow's start condition; a `filesAndFoldersRule` matching only `ci_scripts/release-trigger` keeps pushes from starting it.
- Build numbers: Apple's page says runs count from 1 and an existing Mac app sets Next Build Number by hand, but Undirect's second run (2026-11-21, already at build 15 in App Store Connect) was numbered 16 on its own. Read the run's `number` before assuming a setting is needed.
