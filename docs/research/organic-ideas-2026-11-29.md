# Organic ideas for Undirect and Cutling (2026-11-29)

One-sentence ideas the owner can pick from, each naming its app and channel. Organic means no ad
spend. Original means it is in neither app's posted or scheduled work
(`docs/plans/app-store-growth/social-posts.md`, `BOARD.md`) nor in what a rival was found doing.
Nothing here was posted, sent or scheduled. Ideas are appended as each one lands; the ranked list
at the end is the one to read.

## What the ideas rest on (read from disk and the store, 2026-11-29)

- **Store today** (iTunes lookup, US): Undirect 1.1.2, $0.99 until Nov 30 then $1.99, 0 ratings.
  Cutling 1.6.2, $2.99 until the sale ends then $4.99, 0 ratings. Cutling 2.0 (Variables, 5,000
  cutlings, Notes-style text) is set for Dec 1; Cutling becomes free to download with 5 free
  cutlings and a one-time $4.99 unlock on Dec 10 (`Cutling/docs/plans/unlock/rollout.md`).
- **The one thing that ever moved downloads**: during Undirect's free weeks one Arabic Apple-deals
  X account (@APPS_RH) posted it once: 7,816 views, 132 Saudi downloads of 434 in total. ChatGPT
  sent 23 (`posting-times-countries.md`).
- **What the running lanes reach**: films get 2 to 954 views, Indonesian Shorts 3x English; X
  originals 0 to 38 impressions; Threads 0 to 13; stills 0 to 1 (`language-performance-2026-11-29.md`,
  `x-reach-drop-2026-11-25.md`). All of it is the account talking from its own profile to feeds
  that do not know it. The ideas below put the app where strangers already go looking, or give
  them a thing worth passing on.
- **Product facts used** (checked in code or the live site):
  - Undirect lists every address a page tried to send the tab to, blocked or allowed
    (`docs/rules-and-record.md`); it has a guard-every-site mode (`popup.html` `mode=everywhere`,
    `background.js`); the site has made-up trap pages at `/demo/`; from 1.0.5 it stops no-tap
    redirects and the Back trap; source is public (GPL-3.0); paid once, Family Sharing applies to a
    paid app.
  - Cutling's keyboard can read iOS Text Replacements and import them
    (`CutlingKeyboard/KeyboardViewController.swift` `requestSupplementaryLexicon`,
    `CutlingStore.swift` "Text Replacement Import"); cutlings can carry an expiry date; image
    cutlings (a QR code); Shortcuts actions Save Text, Save Image, Add From Clipboard, Get Text,
    Search (`AppIntent` structs); the Mac app is a free, notarized direct download
    (`translations/en-US.json` `download_mac_button`); 2.0 adds Variables including the text last
    copied (`fastlane/metadata/en-US/release_notes.txt`).
- **Already tried, drafted or scheduled, so not repeated here**: daily films in en/id/ja; X
  originals, "drop your link" replies, quotes; Threads replies; directories and launch sites
  (MacPip, iPip, Product Hunt, AlternativeTo and about 30 more); dev.to articles; comparison and
  how-to pages; llms.txt and AI files; In-App Event and featuring nomination; Black Friday posts;
  drafted but unsent pitches to iPhone Life and iGeeksBlog, Reddit and Quora reply texts, awesome-list
  pull requests (`docs/outreach.md`, `backlinks.md`).

## Ideas as they landed

Each entry: the idea in one sentence, then why, the reference it borrows from, how it was checked
for being new, and what is still unchecked. "Rule" lines name an owner preference the idea has to
keep.

### A. Undirect: promo codes through the Arabic deal accounts

**Idea:** Hand @APPS_RH and the other Arabic Apple-deals accounts on X a batch of Undirect promo
codes to give away to their followers.

- Why: one post from that one account is 132 of Undirect's 434 lifetime downloads, at 7,816 views;
  X was 177 of the 262 referred downloads, Snapchat 29 and Telegram 6, likely the same scene
  (GUESS) (`posting-times-countries.md` section 1). Nothing the account itself has posted comes
  within a hundredth of that.
- Free to do: App Store Connect gives 100 codes per version per platform, valid four weeks
  (`docs/outreach.md` line 4). It is not a discount, so the Black Friday-only rule stands.
- New: nothing public stands between the two accounts. An Arabic reply under another of their
  posts was deleted on Nov 21 at the owner's word ("off-topic, undercut their post") and the
  Arabic quote planned for Nov 27 was cancelled by him (`social-posts.md` lines 151 and 263). This
  is a private message offering them something for their followers, not a post on their thread.
  No codes have gone to anyone (`outreach.md` drafts unsent).
- Unchecked: which other Arabic deal accounts exist and what each asks for; people who redeem a
  code cannot rate, so this buys reach and not ratings. The message is the owner's to send.

### B. Cutling: tell the deal accounts before Dec 10

**Idea:** The day before Cutling goes from $4.99 to free to download on Dec 10, tell the same deal
accounts, since "a paid app is now free" is the one kind of news they exist to post.

- Why: the Saudi burst came during Undirect's free weeks; Dec 10 is the only time Cutling will
  ever make that kind of news (`Cutling/docs/plans/unlock/rollout.md`). Its Dec 10 list covers the
  store, the site, the directories and our own posts, and no one outside.
- Keep it true: free to download, 5 cutlings free, one $4.99 unlock; their hook last time was
  "Supports Arabic", and Cutling's app strings cover Arabic (ASG243, 60 languages).
- Unchecked: whether they post a free app that has an in-app unlock.

### C. Undirect: a scored Tap Test

**Idea:** Turn the made-up trap sites at /demo/ into a scored Tap Test any iPhone blocker can be
run against (eight traps, a score out of eight, a result card), so reviewers, tip creators and
forum answers have something to point a camera or a link at.

- Reference: reviewers of ad blockers run every product through adblock-tester.com and
  canyoublockit.com and print the score
  (https://allaboutcookies.org/poper-blocker-review, https://allaboutcookies.org/adblock-review);
  adblock-tester.com is one of the listicle sources AI answers cite for "best redirect blocker"
  (`ai-answers-baseline.md` via `social-lessons.md` section 8). The test page gets into other
  people's videos and articles; a product page does not.
- New: /demo/ exists as "Try it" for buyers (`web/demo/index.html`), with no score, no result to
  share and no neutral name. The nearest thing is https://webbrowsertools.com/popup-blocker/
  (20-odd `window.open` methods for desktop, no score, no tap traps, read 2026-11-29); nothing
  found scores the invisible layer, the fake ×, the swapped link, Back or the no-tap redirect on
  iPhone Safari.
- True to the app: the eight traps are the ones the guard detects (`docs/redirect-mechanism.md`).
  A fair test also shows what Undirect does not do (ads on the page), or reviewers will not use it.
- Unchecked: search volume for "pop-up blocker test" and "redirect test" (not measured this run).

### D. Undirect: one calm page per scam page

**Idea:** Publish one calm page for each fake alert and each scam address the probes catch, titled
with the exact words or address the frightened person will type into Google, saying it is the
page and not the phone, in every language the site has.

- Why: fake virus pages are pain 2 and "is my phone infected?" is pain 8
  (`undirect-voice-of-customer.md` top 15; gap 7 asks for this reassurance). People search what
  they see: r/Safari 1vtgcoi is a person searching the address "ay267.com" (row 11).
- Reference: scam-text lookups. What ranks today is Apple Community threads and general articles
  from Fox News, iPhone Life and Surfshark (search 2026-11-29); none is keyed to one page's exact
  wording or address, and none is in 50 languages (`web/_generator/strings` holds 50).
- New: the site's four how-to pages (`en_pages.py`: stop-safari-redirects, safari-popups-still-open,
  stop-safari-new-tabs, safari-popup-blockers) answer "how do I stop it", not "what is this page".
- True to the app: from 1.0.5 the no-tap redirect is stopped; the live version is 1.1.2.
- Rule: name the scam's words and address, never the publisher whose page carried it
  ("a picture shows the pattern, not who did it", `social-posts.md` line 305).

### E. Undirect: the December "fix your parents' phone" lists

**Idea:** Pitch the writers who publish a "home for the holidays, fix your family's tech" list
every December with one line for it: set Undirect to guard every site on a parent's iPhone, paid
once.

- Reference: the genre is yearly and wide: AP "One Tech Tip: Home for the holidays?"
  (https://abcnews.go.com/Business/wireStory/tech-tip-home-holidays-show-relatives-care-tech-116305359),
  Mozilla (https://blog.mozilla.org/en/internet-culture/deep-dives/home-tech-support-guide/),
  Bitdefender, CyberGuy, Kim Komando (search 2026-11-29). None of the ones read names anything for
  fake virus pages in Safari.
- Why it reaches other people: it takes Undirect out of "only for streaming sites", the reading
  one viewer gave the film (`social-lessons.md` "Say who it is for").
- True to the app: the popup has a guard-every-site mode (`popup.html`, `background.js` line 192),
  so a parent's phone needs no per-site press.
- New: the drafted pitches are to pop-up how-to articles (`outreach.md`), none seasonal.
- Unchecked: that the listing shows Family Sharing; each writer's contact. Emails are the owner's.

### F. Cutling: Mercari seller phrases, in Japanese

**Idea:** Publish a Japanese page of copy-ready Mercari seller phrases (メルカリ 定型文), each one
tap to copy, with Cutling as the keyboard that types them inside the Mercari app.

- Why: Japanese cuts lead on Instagram Reels (median 134 views against 19) and TikTok
  (`language-performance-2026-11-29.md`); the top Japanese TikTok results for "iPhone 定型文" are
  all "stop typing the same text again", answered today with the system ユーザ辞書
  (`social/cutling-ja/notes.md` hashtags table).
- Reference: template galleries that rank for the phrase people already search. Sellers are told
  to register phrases in ユーザ辞書, which cannot hold a line break
  (https://library.libecity.com/articles/01JXQCMQVKXD7A8KW7W9CA1VMB, https://www.nojima.co.jp/support/koneta/223002/).
- New: the Japanese posts are set in a pottery class that sells online, not Mercari
  (`cutling-ja/notes.md`). Rivals exist in the niche as apps (コピタブ, WordBoard, フリマメモ); no
  page of phrases from any of them was found in one search.
- Unchecked: that the Cutling keyboard types in Mercari's fields; search volume; Mercari's own
  built-in greetings. Japanese copy goes through blind-translation with native readers.

### G. Cutling: back up iPhone text replacements without a Mac

**Idea:** Answer "how do I back up my iPhone text replacements" on a page and a how-to video with
the one route that needs no Mac: Cutling's keyboard reads them and keeps them as cutlings that
sync on their own.

- Why: Text Replacement not syncing or vanishing after an update is pain 7
  (`cutling-voice-of-customer.md`, nine rows). The threads keep coming
  (https://discussions.apple.com/thread/256265774, https://discussions.apple.com/thread/253163462,
  https://forums.macrumors.com/threads/text-replacement-not-syncing.2344200), and the only fix
  offered is exporting from a Mac that still has them.
- True to the app: `CutlingKeyboard/KeyboardViewController.swift` line 852 asks iOS for the
  supplementary lexicon and `CutlingStore.swift` imports it; the live site already says Cutling
  "can pull in iOS text replacements".
- New: no post, film or page of ours is about this (grep of `social-posts.md`); no rival was seen
  pitching it.
- Keep it true: after Dec 10 a free copy holds 5, so a big import asks for the unlock (ASG249).

### H. Undirect: a one-minute game

**Idea:** Make a one-minute browser game out of the fake × (find the real close button, ten
rounds, count the casino tabs you would have opened) that ends on a score card worth sending.

- Reference: User Inyerface, the deliberately awful sign-up form a Belgian agency made, which
  Gizmodo, Creative Bloq, t3n and Der Standard covered and which ends on the agency's jobs page
  (https://userinyerface.com, https://www.creativebloq.com/news/user-inyerface,
  https://gizmodo.com/this-websites-deliberately-frustrating-interface-will-m-1836131103);
  "Terms & Conditions Apply" (https://www.fastcompany.com/90638901/terms-and-conditions-cookies-opt-out-game).
  People pass on a thing they failed at.
- New: ASG110's "real-Download game" is a film, not something a person can play. No rival's game
  found (one search).
- True to the app: each round is one trap the guard undoes; the last screen says so in one line.

### I. Undirect: a dated public log of where taps were sent

**Idea:** Run the existing trap probe every day over a fixed list of ordinary news, recipe and
comic sites and publish what each tap tried to open as a dated public log with a feed.

- Reference: The Markup's Blacklight and urlscan.io: evidence other people cite. Security people on
  Mastodon and Bluesky pass on dated evidence from accounts with no followers; a reporter needs a
  dated row to write "last week".
- True to the app: it is the same record the popup keeps, made by the probe that already exists
  (`real-trap-sites.md`, `trap/probe.mjs`).
- New: nothing public today; the findings sit in `real-trap-sites.md`.
- Rule: publish the destination and the kind of site, not the publisher's name
  (`social-posts.md` line 305). Headless WebKit is not a real iPhone: check a row on a device
  before it is called a finding.

### J. Cutling: lead with the free Mac app

**Idea:** Lead with the free, notarized, open-source Mac app wherever people ask for a free
clipboard manager (a Homebrew tap, MacUpdate, the free-app threads), and let it sell the iPhone
keyboard.

- Why: "a subscription for a clipboard app feels wrong" is pain 1 (19 rows); Maccy, free from its
  site and paid on the Mac App Store, is what those threads praise (rows A37, A38).
- True to the app: "Download Directly (Free)" on the live download page; the direct build carries
  the iCloud entitlement (`CutlingDirect/CutlingDirect.entitlements`), so it syncs with the iPhone.
- New: every post so far names $4.99 or $2.99; Homebrew was read once as a backlink source and
  dropped for being nofollow (`dr-sources-research.md` line 36), never as a way to be installed.
- Unchecked: homebrew-cask's bar for a new app; a tap of our own needs no one's approval.

### K. Cutling: the week new iPhones are unwrapped

**Idea:** Time a "first week on iPhone after Android: where your clipboard went" guide and Short
for Dec 24 to Jan 5, when new iPhones are unwrapped and Cutling is free to try.

- Why: the switcher angle is the owner's own (`social-lessons.md` rule 12) and real but small
  (`cutling-niche-language.md` A1 to A10); nobody has put a date on it, and from Dec 10 the answer
  costs nothing to try.
- Keep it true: iPhone keeps what you save, not a history; "Your pinned clips, on iPhone".

### L. Cutling: the arrival-card keyboard

**Idea:** Show Cutling as the arrival-card keyboard on travel Reels, TikTok and Pinterest:
passport number, flight and hotel address saved once, set to expire after the trip, typed into
the forms every border now puts on a phone.

- True to the app: an expiry date clears a temporary cutling by itself (`ai_facts.py` Organizing).
- New: no post is set in travel; the films are address, bank, replies, names.
- Unchecked: the forms themselves (Visit Japan Web, Thailand's and Singapore's arrival cards) are
  from memory, not read this run; whether rivals pitch travel.

### M. Cutling 2.0: saved prompts typed into the ChatGPT app

**Idea:** From Dec 1, show Cutling 2.0 typing a saved prompt into the ChatGPT app with the text
you just copied dropped into the blank, under the searches for "ChatGPT prompts".

- Why: in 2,513 rival reviews AI prompts are named 26 times and addresses 13
  (`cutling-niche-language.md` A34), yet every Cutling film is about an address or a reply.
- True to the app: 2.0's Variables can "take in the text you last copied"
  (`fastlane/metadata/en-US/release_notes.txt`). Waits for 2.0 to be on sale.
- Still a film on the same accounts; what changes is the search it sits under.

### N. Undirect: the fake × teardown in Japanese

**Idea:** Write the fake × teardown in Japanese for Zenn or note, where a readable "how this
trick works" post can be bookmarked onto Hatena's front page with no followers.

- Why: Japan is the second language by reach here, and the maker's site is matsuokengo.com.
- New: no Japanese article exists; the dev.to drafts are English (`articles/`).
- Unchecked: how Zenn and Hatena pick up a post was not read this run (from memory); native
  writing through blind-translation.

### O. Undirect: the Back-button teardown for Hacker News

**Idea:** Publish the teardown of the ad code that makes Back land on a new advertiser every
press, with the WebKit bug it relies on filed first.

- True: `real-trap-sites.md` holds the code (two `pushState` calls to a second ad zone before the
  forward) and the observation that WebKit 26.6 honoured them with no user activation.
- Reference: maker blogs that reach Hacker News on a browser finding, not on the product.
- Rule and risk: name the pattern, not the site (`social-posts.md` line 305); reproduce on a real
  iPhone before filing, since the run was headless WebKit.
- "Show HN" is on the owner's saved launch list (`instagram-saves-social.md` 5.1); this is a
  finding, not a launch post.

### P. Both apps: Mastodon and Bluesky

**Idea:** Open a maker account on Mastodon and Bluesky, where feeds run in time order and people
follow hashtags such as #iOSDev and #IndieDev, so a release note reaches Apple-app people the day
it is posted without followers.

- Why: every lane today depends on a ranking that shows a zero-follower account to nobody
  (`x-reach-drop-2026-11-25.md`, `threads-brand-growth.md`). Mastodon's app follows hashtags
  (App Store listing id1571998974); makers launch there with #IndieDev and #iOSDev.
- New: neither network appears in the posts log or the board except as a share button MacPip
  offers (`directory-actions.md` line 25).
- Unchecked: no measured result for a zero-follower launch was found. Fits "posts are my own
  announcements".

### Q. Undirect: school and parent e-safety newsletters

**Idea:** Offer school and parent e-safety newsletters a free one-page guide on why free game and
comic sites throw a child's iPad to casino and adult pages, with the three free Safari settings
first and Undirect last.

- Why: "keeps redirecting me to some weird adult website" on a comic site (voice-of-customer row
  30); parents are a buyer nobody in this niche talks to.
- Unchecked: which newsletters take outside guides (from memory, not searched).

### R. Undirect: the word Indonesian viewers use

**Idea:** In the Indonesian Shorts, call the casino tab what Indonesian viewers call it, judol,
in the title and first line.

- Why: Indonesian YouTube Shorts are the one lane that reaches 265 to 954 views; the Indonesian
  captions say "kasino" (`social/films-daily/u-close-id.json`).
- Unchecked: "judol" as the everyday word is from memory; the owner reads Indonesian and can
  judge it at a glance. Views are not sales: no Indonesian sale has been traced.

### S. Cutling: the texts delivery drivers trade

**Idea:** Make "the five texts top Dashers send" as cutlings typed inside the delivery app, for
the driver channels and groups that already trade copy-paste customer messages.

- Reference: DoorDash's own Dasher help page prints Top Dashers' templates and a driver saying
  copy and paste is "easier and quicker"
  (https://help.doordash.com/en-us/dashers/article/communicating-with-customers); a rival's review
  says "great for delivery drivers" (`cutling-voice-of-customer.md` A6).
- True from 2.0: the customer's name as an Ask Each Time blank.
- Unchecked: the keyboard inside the Dasher app.

### T. Undirect: the wikis read before a free streaming site

**Idea:** Ask the people who keep the big free-media wikis to add Undirect to their iPhone Safari
line, as the open-source piece that stops the tab their listed ad blockers miss.

- Why: "every tap opens an ad tab" on streaming, anime and manga sites is pain 1, and "ad blocker
  installed, still redirected" pain 3; those readers check a wiki before they check the App Store.
- Unchecked: the wikis' rules for paid apps (search returned nothing this run). Ties the name to
  those sites more tightly; the owner's call.

### U. Undirect: a ring of indie Safari extensions

**Idea:** Start a small ring of indie Safari extensions that do not overlap (an ad blocker, a
cookie-banner hider, a dark mode, Undirect), each maker's site linking the next.

- Why: Undirect's own answer is "run it beside 1Blocker, AdGuard or Wipr"; their buyers are its
  buyers. No such ring was found (search 2026-11-29).
- The emails are the owner's.

### V. Cutling: Shortcuts on RoutineHub

**Idea:** Publish two or three free Shortcuts built on Cutling's own actions (save what I just
copied to my keyboard, from the Action Button or Back Tap) where people look for clipboard
shortcuts.

- True to the app: Save Text, Save Image, Add From Clipboard, Get Text and Search are App Intents.
- Why: people build clipboard shortcuts because iPhone has no history
  (https://michael.team/clipboard/, Gadget Hacks' "Save Clipboard History" shortcut).
- Unchecked: RoutineHub's download counts.

### W. Both apps: public TestFlight betas on Departures

**Idea:** List a public TestFlight beta of each app on Departures, so people who like trying
betas use the apps and report the sites and apps where they break.

- Reference: https://departures.to/about (post a public link and a description).
- Testers cannot rate; a public link needs Beta App Review.

### X. Cutling: the two weekly indie columns

**Idea:** Send Cutling 2.0 to 9to5Mac's Indie App Spotlight and Indie Dev Monday, pegged to Dec 10
when it becomes free to try.

- Reference: https://9to5mac.com/guides/indie-app-spotlight (weekly, takes makers' emails).
- `backlinks.md` row 30 set 9to5Mac aside as a news tip with low odds; this column is made for a
  solo maker's update.

## The list, best first

Order: evidence from our own numbers first, then ideas that put a page or a tool where strangers
already look, then new places to talk.

| # | App | Channel | Idea |
|---|---|---|---|
| 1 | Undirect | Arabic deal accounts on X | Hand @APPS_RH and the other Arabic Apple-deals accounts a batch of Undirect promo codes to give away, because one post from one of them is 132 of Undirect's 434 downloads. |
| 2 | Cutling | The same deal accounts, Dec 9 | Tell them a day ahead that Cutling goes from $4.99 to free to download on Dec 10, the one kind of news they exist to post. |
| 3 | Undirect | Its own site, used by reviewers and search | Turn the /demo/ trap sites into a scored Tap Test any iPhone blocker can be run against, so reviewers and tip creators have something to point at. |
| 4 | Undirect | Google and Bing, 50 languages | Publish one calm page per fake alert and scam address, titled with the exact words the frightened person will search, saying it is the page and not the phone. |
| 5 | Cutling | Google and YouTube search | Answer "how do I back up my iPhone text replacements" with the one route that needs no Mac: Cutling's keyboard reads them and keeps them. |
| 6 | Cutling | Japanese Google search | Publish a Japanese page of copy-ready Mercari seller phrases, each one tap to copy, with Cutling as the keyboard that types them in the Mercari app. |
| 7 | Undirect | December "fix your parents' phone" writers | Pitch the yearly holiday tech-support lists with one line: set Undirect to guard every site on a parent's iPhone, paid once. |
| 8 | Undirect | A browser game people send | Make a one-minute game out of the fake × (find the real close button, count the casino tabs) that ends on a score card. |
| 9 | Cutling | Homebrew, MacUpdate, free-app threads | Lead with the free, open-source Mac app wherever people ask for a free clipboard manager, and let it sell the iPhone keyboard. |
| 10 | Undirect | Security people on Mastodon and Bluesky, reporters | Run the trap probe daily over ordinary news, recipe and comic sites and publish where each tap was sent as a dated public log. |
| 11 | Cutling | Search and Shorts, Dec 24 to Jan 5 | Time a "first week on iPhone after Android: where your clipboard went" guide for the week new iPhones are unwrapped and Cutling is free to try. |
| 12 | Cutling 2.0 | TikTok and YouTube search for "ChatGPT prompts" | Show Cutling typing a saved prompt into the ChatGPT app with the text you just copied dropped into the blank. |
| 13 | Cutling | Travel Reels, TikTok, Pinterest | Show the arrival-card keyboard: passport number, flight and hotel address saved once and set to expire after the trip. |
| 14 | Both | Mastodon and Bluesky | Open a maker account where feeds run in time order and people follow #iOSDev and #IndieDev, so a release note is seen without followers. |
| 15 | Undirect | Zenn or note, then Hatena Bookmark | Write the fake × teardown in Japanese where a "how this trick works" post can reach the front page with no followers. |
| 16 | Undirect | Hacker News, WebKit Bugzilla | Publish the teardown of the ad code that makes Back land on a new advertiser every press, with the WebKit bug filed first. |
| 17 | Undirect | Indonesian YouTube Shorts | Call the casino tab "judol" in the Indonesian titles, in the one lane that already reaches hundreds of views. |
| 18 | Cutling | Delivery-driver channels and groups | Make "the five texts top Dashers send" as cutlings typed inside the delivery app. |
| 19 | Undirect | School and parent e-safety newsletters | Offer a free one-page guide on why free game and comic sites throw a child's iPad to casino and adult pages, free settings first, Undirect last. |
| 20 | Undirect | Free-media wikis | Ask the wikis people read before a free streaming or manga site to add Undirect to their iPhone Safari line. |
| 21 | Undirect | Other indie Safari extension makers | Start a small ring of indie Safari extensions that do not overlap, each site linking the next. |
| 22 | Cutling | RoutineHub | Publish two or three free Shortcuts built on Cutling's own actions where people look for clipboard shortcuts. |
| 23 | Cutling | 9to5Mac Indie App Spotlight, Indie Dev Monday | Send Cutling 2.0 to the two weekly indie columns, pegged to Dec 10 when it becomes free to try. |
| 24 | Both | Departures (TestFlight directory) | List a public TestFlight beta of each app so beta hunters use them and report what breaks. |

## What a stranger sees on arrival

Both listings show 0 ratings in the US store (iTunes lookup, 2026-11-29). Every idea above sends
people to a page with no stars on it, and promo-code and TestFlight users cannot rate. Asking the
people who paid is outside this list; it decides how much each idea returns.

## Not checked this run

- Search volumes for any phrase named above.
- Reddit, which this Mac cannot read; the owner dropped it on Nov 21 and reopened it as ASG220, so
  no idea here leans on it.
- Rival checks are one search each, not a sweep: "not found" means not found in that search.
- Items marked "from memory" (arrival-card forms, Zenn and Hatena, "judol", e-safety newsletters).
- Whether the Cutling keyboard types inside Mercari, the Dasher app and the ChatGPT app.
