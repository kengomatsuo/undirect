# Safari extension ring (idea 21) and free clipboard manager placements (idea 9)

Research for ASG282. Every line names the URL read and the date read (2026-11-29). Anything not read this run is marked GUESS. Nothing here has been sent, posted or submitted.

## Idea 9: Cutling direct download facts

- Repo `kengomatsuo/Cutling`: public, created 2026-02-18, **3 stars, 0 forks, 0 watchers** (`gh api repos/kengomatsuo/Cutling`, 2026-11-29). Homepage field still says `https://kengomatsuo.github.io/Cutling/`; the live site is `https://cutling.matsuokengo.com` (web/CNAME).
- License: GPL-3.0 (`/Users/hafang/Repositories/Cutling/LICENSE`).
- Latest Mac release: `v1.5.4-mac`, published 2026-09-24, one asset `https://github.com/kengomatsuo/Cutling/releases/download/v1.5.4-mac/cutling-1.5.4-macos.dmg` (HTTP 200 via GitHub redirect, 6,791,054 bytes per appcast). Sparkle feed `https://cutling.matsuokengo.com/appcast.xml` (SUFeedURL in `CutlingDirect/Info.plist`).
- Live download page `https://cutling.matsuokengo.com/download/` (read 2026-11-29): "Download Directly (Free)" button links to `https://github.com/kengomatsuo/Cutling/releases/latest`; says Developer ID signed and notarized, macOS 15+, Universal. Notarization itself not checked with `spctl`/`stapler` this run (would need the DMG downloaded): GUESS that it passes.
- No unversioned "latest" asset name exists: `releases/latest/download/cutling-macos.dmg` returns 404, so a cask must use the versioned URL with `#{version}`.
- The README "Installation" section lists only the App Store and build-from-source (with a placeholder `github.com/yourusername/Cutling.git` clone URL); it does not mention the free direct DMG. Lists that check the README will not see a free download.

## Idea 9: places to point to Cutling's free Mac app

### Homebrew Cask (homebrew/homebrew-cask)

- Rules read: https://docs.brew.sh/Acceptable-Casks and https://docs.brew.sh/Package-Acceptance-Policy (2026-11-29), `Homebrew/homebrew-cask` CONTRIBUTING.md and `Homebrew/brew` `Library/Homebrew/utils/shared_audits.rb` via `gh api` (2026-11-29).
- Notability: a GitHub repo passes if it has **at least 30 forks, 30 watchers or 75 stars**. A **self-submission** (PR author is the repo owner, or a commit email matches the homepage/url domain) needs **90 forks, 90 watchers or 225 stars**. Repo must be **at least 30 days old**. `brew audit --new` enforces this (code: fails only if forks AND watchers AND stars are all under the bar).
- Gatekeeper: apps must pass Homebrew's Gatekeeper check and must not need SIP/Gatekeeper disabled. Signing/notarization are not named, but passing Gatekeeper means a notarized Developer ID build in practice.
- URL: must come from the developer or a source the developer endorses (GitHub releases of the canonical repo qualify). Must work on the latest major macOS. New `requires_rosetta` casks are rejected (Cutling is Universal, fine).
- Mac App Store: a direct download is ineligible only when the current version is App Store-only; Cutling ships the same current version directly, so this does not block it.
- AI rule: an AI-assisted PR must say so and which tool; the human answers review comments without AI; non-maintainers get one AI-assisted PR open at a time.
- **Cutling today: does not meet it.** 3 stars, 0 forks, 0 watchers vs 225/90/90 for a self-submission (75/30/30 if someone else submits). Age passes (created 2026-02-18).
- What works now: a personal tap (`kengomatsuo/homebrew-tap`, `brew install kengomatsuo/tap/cutling`) has no notability rule (that is how Homebrew taps work; GUESS that no doc page was read for it this run). The cask needs the versioned URL `https://github.com/kengomatsuo/Cutling/releases/download/v#{version}-mac/cutling-#{version}-macos.dmg`.

### awesome-mac (jaywcjlove/awesome-mac)

- Read: README.md and docs/CONTRIBUTING.md and `.codex/skills/awesome-mac-maintainer/SKILL.md` via `gh api` (2026-11-29). 119,819 stars, pushed 2026-11-29.
- **Has a "Clipboard Tools" section** (README line ~1470) with about 35 entries, Maccy, Flycut, Clipy, PasteBar, Paste among them. **Cutling is not listed.**
- Rules: one PR per suggestion, search for duplicates, `[Name](link) - one-sentence description.` in alphabetical order in the right section, title-case. The maintainer skill asks that the entry be synced into README.md, README-zh.md, README-ja.md and README-ko.md, with the OSS icon linking to the repo and the Freeware icon if free, plus App Store icon if on the store. No star minimum.
- They merge small clipboard apps weekly: merged PRs "Add Tietie to Clipboard Tools" #4795 (2026-11-20), "Add Copia" #4645 (2026-11-16), "Add CoPanda (EN/ZH/JA/KO)" #4518 (2026-11-28), "Add ClipHat" #4520 (2026-11-22), "Add Clipstack" #3828 (2026-10-25) (`gh pr list --state merged --search clipboard`).
- Fit: Cutling qualifies for OSS + Freeware + App Store + Native icons. Best single placement found.

### open-source-mac-os-apps (serhii-londar/open-source-mac-os-apps)

- Read: CONTRIBUTING.md, PULL_REQUEST_TEMPLATE.md, categories.json, applications.json via `gh api` (2026-11-29). 51,604 stars, pushed 2026-11-29.
- **No clipboard category.** Clipboard apps (Maccy, Flycut, Yippy, ClipMenu, Clipbara, Nimclip, SaneClip, OpenClip) sit under `productivity` / `utilities` / `menubar`. Cutling is not listed.
- Rules: edit `applications.json`, not README; one project per PR; short description ending in a period; clear English README; commit within 2 years. **The PR checklist requires "The repository has at least 5 stars"**: Cutling has 3, so it is 2 stars short. Ineligible if no recent commit or README unclear.
- Note for both lists: Cutling's README Installation section names only the App Store and has a placeholder `yourusername` clone URL; reviewers who open the repo will not see that the Mac app is free. Fix before submitting.

### MacUpdate

- Read: https://www.macupdate.com/help/submit-app (2026-11-29). The "Add App" link goes to `https://www.macupdate.com/content/submit`. Fields: app name (no version or slogans), download URL (App Store page or direct .dmg/.pkg/.zip), product page URL, price (**leave blank if free**), short description (no app name), description (no pricing or promo text), version changes, system requirements. No fee named. Whether an account is required: not stated on the page (GUESS: a MacUpdate account is needed).
- Listing guidelines also referenced at https://macupdate.freshdesk.com/support/solutions/articles/5000548248-listing-guidelines (search result only, not read: GUESS that version must match the app's internal version and price must be full price, not a sale). The "why wasn't my app accepted" article returned 404.
- Cutling on MacUpdate: `macupdate.com/app/mac/cutling` returns 404 and the search HTML shows no app link (2026-11-29). GUESS: not listed.
- Fit: submit with Download URL = `https://github.com/kengomatsuo/Cutling/releases/latest` or the versioned DMG, Product page `https://cutling.matsuokengo.com/mac/`, price blank.

### AlternativeTo

- Read: https://alternativeto.net/software/maccy/ (2026-11-29). Shows 12 of 235 alternatives (CopyQ, Ditto, PasteBar, Rememory, ClipPocket...). Cutling is not in the top 12. Suggest route: "Add Alternatives" link at the top of the page (needs an AlternativeTo account; GUESS).
- Read: https://alternativeto.net/software/cutling/about/ (2026-11-29). Cutling already has a listing, added by user Kenneth-Fang, marked Open Source (GPL-3.0) **but priced as a $5 one-time purchase, structured data "not free"**, 0 likes; listed as an alternative to Clipper, CopyPaste Pro, Copyboard, Supaste and 80 more. **Fix first:** set the license/pricing to Free (Mac direct download) so it shows under the "Free" and "Open Source" filters on Maccy, Paste and Flycut pages; otherwise free-seekers filter it out.
- Paste and Flycut pages (`alternativeto.net/software/paste/`, `.../flycut/`): not read this run (GUESS that the same "Add Alternatives" route applies).

### Threads where people ask for a free clipboard manager (2025-2026)

- Hacker News (Algolia API, read 2026-11-29): **no 2025-2026 "Ask HN" asking for a clipboard manager** was found; the last is "Ask HN: What clipboard manager do you use?" https://news.ycombinator.com/item?id=38897877 (2024-01-07, 5 comments, too old to reply). The live pattern is Show HN posts from makers: "Show HN: HyperPaste – a free, open-source clipboard manager for macOS" https://news.ycombinator.com/item?id=48720340 (2026-06-29, 1 comment), "Show HN: Clipmon" https://news.ycombinator.com/item?id=47990164 (2026-05-02, 6 comments), "Show HN: I made my commercial clipboard manager open source because it's right" https://news.ycombinator.com/item?id=43127221 (2025-02-21, 5 comments). HN's route for Cutling is its own Show HN, not a reply.
- MacRumors forums: **the forum answered "Your IP address has been banned"** in Claude in Chrome (2026-11-29), so no thread was read. From search results only (GUESS on dates and content): "Do I need a clipboard manager now?" https://forums.macrumors.com/threads/do-i-need-a-clipboard-manager-now.2482975/ (about macOS 26 Spotlight clipboard history), "No clipboard manager" https://forums.macrumors.com/threads/no-clipboard-manager.2383186/, "Simple clippings app" https://forums.macrumors.com/threads/simple-clippings-app.2446331/, and developer threads in Mac Apps such as "Kept ... (developer)" https://forums.macrumors.com/threads/kept-a-local-first-mac-clipboard-manager-that-lets-you-edit-before-pasting-developer.2486864/ and "Clipaste" https://forums.macrumors.com/threads/clipaste-private-searchable-clipboard.2475634/, which suggests makers may post their own app thread there. The owner's IP ban must be sorted before any MacRumors post.
- Reddit: WebSearch refuses reddit.com and the JSON API returned no data for this script (2026-11-29). Not read; r/macapps threads remain GUESS.
- Apple Community (discussions.apple.com): no thread surfaced in the search (2026-11-29).
- Roundup articles that list free Mac clipboard managers and could be asked to add Cutling (search results only, not read, GUESS on contents): https://www.switchingtomac.com/best-clipboard-managers-mac/ , https://techtippr.com/best-clipboard-managers-mac/ , https://softpicker.com/best-free-clipboard-managers/ , https://franciscoperezyoma.com/en/best-free-clipboard-manager-mac-2026/ (independent author); the others in the results (maccy.at, klipto.me, flowshelf.app, typefire.app, macfolio.com) are rival vendors' pages.

## Idea 21: ring of indie Safari extensions that do not overlap with Undirect

Prices and sellers from the iTunes Search/Lookup API, US store (2026-11-29). "Friends section" means a links-to-other-makers' apps block on the maker's site.

| Maker | Product | Price (US) | Overlap with Undirect | Site read | Contact (published) | Friends section |
|---|---|---|---|---|---|---|
| Jeff Johnson, Underpass App Company (sole proprietorship) | StopTheMadness Pro (also ChangeTheHeaders, StopTheScript, StopTheFonts, Link Unshortener) | $9.99 | **Partial.** App Store description lists "Force links to open in the current tab instead of a new tab, or force links to open in a new tab", "Stop clickjacking on Google Search, Gmail, Facebook, and DuckDuckGo", "Custom URL redirects", URL tracking-parameter removal, hyperlink-auditing (ping) block. A newer version adds "Force popups into tabs" (search result only, GUESS). It does not detect pop-unders or click-to-ad-tab traps per site, but the tab-forcing and clickjacking items sit in Undirect's lane. | https://underpassapp.com/ and https://underpassapp.com/StopTheMadness/ (feature sub-pages /Mac.html and /iOS.html are 404) | No email on site; "Get support" page only. Personal site lapcatsoftware.com (not read; GUESS Mastodon @lapcatsoftware@mastodon.social) | No |
| Kaylee Serena Calderolla (solo) | Wipr 2 (also Tatami game) | $4.99 universal | **Small.** Description: "blocks ads, popups, trackers, cookie warnings". Popups overlap in name; it is a content blocker (rule lists), it does not stop a tap being turned into a new ad tab or pop-under. | https://kaylees.site/ , https://kaylees.site/wipr2.html , https://kaylees.site/contacts.html | feedback@kaylees.site; Mastodon https://mas.to/@mipstian (app news), https://mas.to/@kaylee ; Bluesky https://bsky.app/profile/kaylees.site | No |
| Jeffrey Kuiken (solo) | Noir dark mode for Safari; Filtre keyword filter (free) | Noir $2.99 one-time; Filtre free | **None.** | https://getnoir.app/ (contact link read in Chrome) | jeffrey@getnoir.app (mailto on site); no socials listed | No (only a "by the same developer" link to Filtre) |
| Zhenyi Tan, And a Dinosaur (solo) | Vinegar and Baking Soda (YouTube player replaced with plain HTML5 player), Wallflower (Reddit reader), Spool (Threads), Litterbox (free) | Vinegar $1.99, Baking Soda $1.99, Wallflower $2.99 | **None.** Vinegar removes in-video ads and tracking on YouTube only. Note: the maker is Zhenyi Tan, not Zach Waugh. | https://andadinosaur.com/ , https://andadinosaur.com/launch-vinegar | zhenyi@andadinosaur.com; Mastodon https://mastodon.social/@zhenyi ; Threads @andadinosaur | No |
| Joel Arvidsson (solo, open source MIT) | Hush Nag Blocker (cookie banners, nags) | Free | **None.** | https://oblador.github.io/hush/ ; `gh api users/oblador` | joel@oblador.se (GitHub profile); Mastodon https://mastodon.social/@oblador ; Bluesky https://bsky.app/profile/oblador.bsky.social ; X @trastknast. Repo 3,734 stars, pushed 2026-07-26 | No |
| Justin Wasack (quoid, open source) | Userscripts | Free | **None** (a user could write a script that does Undirect's job, but the app ships none). | https://quoid.github.io/userscripts/ (thin), `gh api users/quoid` | No email or socials on GitHub profile; route is GitHub issues/discussions on quoid/userscripts (4,969 stars, pushed 2026-10-16) | No |
| Sid (Siddharth), Miniko Private Limited | Sink It for Reddit (also Google, X, YouTube versions) | Free, no IAP | **None** (site-specific ad and nag removal). | https://gosinkit.com/ , https://gosinkit.com/contact | sid@ssiddharth.com; maker site 0xsid.com (not read) | No |
| Christian Selig (solo) | Amplosion (AMP links redirected to the real page) | $1.99 | **None in job** (it redirects AMP to canonical, the opposite of a hijack); both touch "where a link goes", which makes a natural pairing. | https://christianselig.com/ | me@christianselig.com; Mastodon @christianselig@mastodon.social; X @christianselig | No |
| Joseph Duffy, Yetii Ltd. | Overamped (AMP and Yandex Turbo redirected to canonical) | $1.99 | **None in job**, same as Amplosion. | https://overamped.app/ | Contact form only | No |
| Arno Appenzeller | PiPifier | Free | None. **Stale:** repo last pushed 2021-11-08. | `gh api repos/arnoappenzeller/PiPifier` | Mastodon @arno_app@mastodon.online; site arno.app (not read) | not read |

Not solo makers, so left out of the ring: 1Blocker (1Blocker LLC), AdGuard (Adguard Software Limited), Super Agent (Super Agent, Inc.), Hyperweb (Laso Technologies Inc.), Consent-O-Matic (Aarhus University). Dark Reader for Safari: the App Store search returned no Dark Reader-branded app in the US store (GUESS that it is sold under another name or not at all).

No site in the table has a friends section, so a ring means asking each maker to add one, not to join an existing one.

### Recommended ring (5-6)

1. **Kaylee Calderolla, Wipr 2**: the best-known solo Safari blocker (Apple featured it), and "Wipr is not a redirect guard" pairs with "Undirect is not an ad blocker". Strongest public channels: Mastodon, Bluesky, email.
2. **Jeffrey Kuiken, Noir**: no overlap, paid one-time like Undirect, direct email.
3. **Zhenyi Tan, Vinegar / Baking Soda**: solo maker of several paid Safari extensions, active on Mastodon, direct email.
4. **Joel Arvidsson, Hush**: free open-source cookie-nag blocker; covers the "annoyances" job without overlap; email and Mastodon/Bluesky.
5. **Christian Selig, Amplosion**: the widest indie audience of the set; job is next door (link destinations) without overlap.
6. **Sid, Sink It**: free, large Reddit audience, no overlap; email.

Left out: StopTheMadness (partial overlap on new-tab forcing and clickjacking; Jeff Johnson also publishes no email), Userscripts (no contact route but GitHub issues, which are for the project), PiPifier (stale since 2021), Overamped (same job as Amplosion, contact form only).
