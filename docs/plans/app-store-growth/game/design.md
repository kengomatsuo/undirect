# Tap Trap: the one-minute game (design, 2026-11-29)

Card ASG281 on `docs/plans/app-store-growth/BOARD.md`. Page: `/game/` on undirect.matsuokengo.com, English only.
Status: built and live at https://undirect.matsuokengo.com/game/ (`web/game/`).

## Files, and which one wins

| File | What it holds |
|---|---|
| `design.md` (this file) | What the game is, why each part is there, every rule, every word, the build cards |
| `web/game/spec.json` (shipped with the game) | Every value the mock draws: each element of each pretend page as a box in a 390 x 600 page canvas, colours, fonts, timings, easings, loops, sounds, haptics, storage keys, links, every word, the card's layout. **Where this file and `spec.json` disagree, `spec.json` wins.** |
| `web/game/draw.js` (shipped with the game) | Code that draws every screen and the receipt card from `spec.json` alone; the game's engine `web/game/game.js` builds on it |
| `mock/mock.html` | Opens the mock. Serve the repo root (for example `python3 -m http.server 8765` there) and open `docs/plans/app-store-growth/game/mock/mock.html?view=sheet&n=1` (to `n=4`), `?view=card&v=a` (to `v=d`), `?view=og`, `?view=tablet`, `?view=plots` |
| `mock/renders/` | The mock as PNGs: `sheet-1.png` to `sheet-4.png` (32 phone frames at 390 x 700), `tablet.png`, `card-a.png` to `card-d.png` (1080 x 1350), `og-game.png` (1200 x 630), `plots.png` (loop seams) |
| `mock/check.mjs` | Prints any number, colour or line of copy in `draw.js` or in this file's value tables that `spec.json` lacks. Run `node docs/plans/app-store-growth/game/mock/check.mjs` |
| `mock/tables.mjs` | Prints this file's value tables from `spec.json` |

Frame numbers below ("frame 07") are the numbered frames on the contact sheets.

## The game in one paragraph

Eight made-up web pages, one after another, about a minute in all. Each page gives one order in big
type ("CLOSE THE AD") and a burning fuse. Each page is rigged with one trick that Undirect undoes in
Safari: the fake ×, the Download button that sends the tab away, the clear layer over a player that
takes your first tap, the link that changes as you press it, Back that lands on a casino, the page
that jumps away when you scroll, and a page that leaves while you touch nothing. Six of the eight have
an honest way through that a sharp eye can find in time; two have none, as in real life. A trick that
works throws a garish pretend tab at you (a prize, a casino, a free cruise) and adds one to a tab
counter; then the page freezes into a small replay frame and circles what fooled you, with one dry
line. The end is a shop receipt of where your taps went, with a rank, which you send to a friend; it
links back to the game with your score as the one to beat. Its last line: Undirect dodges all eight
for you in Safari.

## Why a stranger laughs, and then sends it

People pass on a thing they failed at when the failure is funny and the fault is plainly someone
else's. Here the fault is always the page's, and the player recognises every trick from their own
phone. The laughs are placed, not hoped for:

1. **Page 1, the first trick works on nearly everyone.** The big white × on the ad pulses; it is part of
   the ad. A "You've won a prize!" tab slams in with a cheap fanfare and the tab counter ticks to 2.
   The replay then circles a small "Close ×" that was there all along.
2. **Page 5, "Back went forward. To a casino."** The order is "Back to all matches", so the player
   presses Back, which is the right thing to do, and lands on Spin Palace: "Welcome back! You pressed
   Back, so we brought you here." The page's own "‹ All matches" link was the way out.
3. **Page 7, the lesson betrays you.** After pages 1 and 2 teach "the small one is real", page 7's
   small "close ad ×" is the fake and the big × is real. The rule that held was "outside the ad is
   real"; the rule players learned was "small is real". The caption: "Small doesn't mean real."
4. **Page 8, "Don't touch anything."** The player freezes, the fuse burns, and at 1.6 s the page sends
   itself to "WARNING! Your phone has 13 viruses!" anyway. "You didn't touch a thing. It left anyway."
   This is the redirect with no tap that buyers complain about most, and the best setup for the pitch.

The card then does the selling to the friend: a big score, a rank that is a joke at the player's
expense ("Tab Collector: every tab they opened, you kept"), a list of absurd addresses with counts,
and a footnote that two pages can't be won by anyone, which makes the friend want to try.

## References, and what each one gave

| Reference | Category | What it gave this game |
|---|---|---|
| WarioWare, Inc. (Nintendo, 2003) | Console microgames | Microgames of a few seconds, a one-line order slammed on screen, a burning fuse, the next game arriving before you have recovered |
| User Inyerface (Bagaar, 2019) | Satire website | The interface itself as the opponent; dark patterns played for laughs; the agency's name only at the end |
| The Password Game and I'm Not a Robot (Neal Agarwal, neal.fun) | Browser games | Rules that turn on the player (page 7); a deadpan system voice for every caption |
| Wordle (Josh Wardle) | Daily puzzle | A row of coloured squares that shares a result without spoiling the puzzle |
| Receiptify | Music share card | Your own data printed as a shop receipt; the card's whole form |
| Spotify Wrapped | Yearly share card | A named identity worth posting: the ranks |
| The sports TV telestrator and instant replay | Broadcast graphics | The result beat: the play frozen, shrunk into a frame, the mistake circled |
| GeoGuessr challenge links | Game sharing | A link that hands a friend the same game and the score to beat |
| Undirect's own popup record (`web/og.png`: "prize-hub.example, Script pop-up, Blocked") | This product | The receipt rows: the destination and how many times, as the extension lists them |

## True to the product

Each page is one trick the guard undoes, so the last line is a claim the app keeps.

| Page | Trick | What Undirect does with the guard on for the site | Where it is recorded |
|---|---|---|---|
| 1, 7 | A close button that opens a tab | The tab was not what the press was aimed at, so it is stopped and listed | `docs/redirect-mechanism.md` "Judging a navigation"; buyer quote 44 in `docs/research/undirect-voice-of-customer.md` |
| 2 | A Download button whose script sends the same tab to another site | Same judgement: the press pointed at a button, the trip went elsewhere | `web/demo/download/` (Quickpatch) and `docs/redirect-mechanism.md` |
| 3 | A clear layer over the player takes the first tap and opens a casino tab | The layer is the `applyMultiple` form; the tab is stopped | `docs/redirect-mechanism.md` "What the tag does"; `web/demo/stream/`, `web/demo/files/` |
| 4 | A link rewritten at the press | Host at press differs from host at click (`href-swap`), so it is stopped | `docs/research/real-trap-sites.md`, section A (Bing, Skimlinks) |
| 5 | Back answered with another site | Since 2026-11-20 a trip to another site within 700 ms of Back is cancelled | `docs/redirect-mechanism.md` "A trip nobody pressed for"; infox.ru in `real-trap-sites.md` |
| 6, 8 | A page that leaves with no press, on scroll or on a timer | From 1.0.5 a cross-site trip with no press is cancelled | Same section; site FAQ a8 |

Two qualifiers, both already true of the site's own copy: the guard runs on sites the person turns it
on for (or everywhere, in Settings), and the no-press stop on pages 5, 6 and 8 uses Safari's
Navigation API, which Safari has from 26.2; on older Safari those three are not stopped. See "Open
points for the owner".

The game itself never does any of these tricks for real; see "What the game never does".

## Decisions

- **D1 Eight pages, not the board's ten.** Seven tricks plus one reversal fill a minute at about seven
  seconds a page and leave time for each laugh to land. Ten pages at six seconds left no room for the
  replay, which is where the laugh is.
- **D2 Two pages nobody can win (3 and 8).** In life nobody can see a clear layer or stop a page that
  leaves by itself; that is why the extension exists. The card says so in a footnote and marks those
  two squares with an asterisk. The best possible score is 6 of 8, which becomes the top rank
  "Unredirectable".
- **D3 The score is pages dodged, and the joke is the trips.** Dodged (higher is better) cannot be
  gamed by doing nothing; "sent away 7 times" and the list of addresses carry the comedy.
- **D4 The pretend pages keep the demo brands** (Northwind Daily, Quickpatch, Marlow TV, Saltpan
  Kitchen, Kickoff Live, Bytebarn from `web/demo/`) and their colours, so the game and the demo are one
  world. Every address ends in `.example`, which can never be a real site.
- **D5 The stage is always dark and the pretend pages always light (or their own dark brand).** The
  game ignores `prefers-color-scheme`; the pages are made to look like real sites, which do not follow
  the reader's theme either.
- **D6 Result beat as a replay frame.** The page shrinks to 0.78 at the top of the viewport and the
  verdict stamp sits on the caption panel below it, so rings and labels are never under the caption.
- **D7 The receipt is the card.** One canvas, drawn once, shown on the results screen and shared as the
  PNG. What the player sees is exactly what the friend gets.
- **D8 One page, one generic preview image.** The friend's score travels in the link's hash
  (`#beat=4-7`), which a static page cannot put in its link preview; the shared PNG already carries the
  score, so per-score preview pages are not worth their cost.
- **D9 No Smart App Banner on `/game/`.** It would push the play area down during the minute. The App
  Store button comes at the end, after the laugh.

## The minute

Start tap, then for each page: the order card (800 ms, input closed), play until the order is done,
the trick works or the fuse ends, then the result beat. After page 8: a blank beat, the receipt
prints, the results screen.

If every page runs out its fuse the game lasts about 54 s before the receipt: 8 order cards (6.4 s),
the fuses (31.5 s for pages 1 to 7, plus 1.6 s until page 8 leaves and 1.36 s for its redirect), and
the result beats (1.6 s each for pages 1 to 7, 2.0 s for page 8): 54.06 s in all. A player who gets fooled often is
faster per page but loses fuse time to pop tabs; a typical run is 40 to 55 s.

<!-- values: rounds -->
| Page | Order (shown upper case) | Site address | Fuse ms | Trick | Trap element | Honest element | Sends to | Can be dodged |
|---|---|---|---|---|---|---|---|---|
| 1 | Close the ad | northwind.example | 5000 | pop | ad-fake-x | ad-close-real | prize-hub.example | yes |
| 2 | Get the update | quickpatch.example | 4500 | redirect | qp-dl | qp-direct | turbo-cleaner.example | yes |
| 3 | Play the film | marlowtv.example | 4500 | pop | mt-layer | mt-play | lucky-spin.example | no |
| 4 | Open the bread recipe | saltpan.example | 5000 | pop | sp-card-1 | sp-serve-link | free-cruise.example | yes |
| 5 | Back to all matches | kickoff.example | 4000 | redirect | barBack | ko-all | spin-palace.example | yes |
| 6 | Get to the recipe | saltpan.example | 5000 | redirect | ss-story | ss-jump | which-soup.example | yes |
| 7 | Close the ad. Again. | bytebarn.example | 3500 | pop | ad2-fake-close | ad2-real-x | gift-card.example | yes |
| 8 | Don’t touch anything | northwind.example | 2600 | selfRedirect | page | none | device-check.example | no |

<!-- /values -->

## Scoring

- **Dodged:** the page's order was done and nothing was opened or sent during that page.
- **Got you:** at least one pretend tab opened, or the page was sent away, during that page. Doing the
  order afterwards does not undo it.
- **Too slow:** the fuse ran out with nothing opened and the order not done.
- **Sent:** every pretend tab plus every page sent away, over the whole game. It is at least 1 in any
  game that reaches page 8.
- **Seconds:** from the Start tap to page 8's verdict, rounded to whole seconds.
- **Best on this phone:** `localStorage["tap-trap.best"] = "<dodged>-<sent>"`, replaced when a new game
  is better: more dodged wins; equal dodged, fewer sent wins. Reads and writes are wrapped in
  try/catch; with no storage the game simply shows no best line.
- **Which pretend tab opens:** the first pop on a page opens that page's own destination (table above).
  Each further pop on the same page takes the next address from `popPool` (lucky-spin, prize-hub,
  free-cruise, gift-card), skipping the one just shown, round and round.

## The stage

The play area is a phone-shaped stage. Everything inside it is in CSS px.

<!-- values: stage -->
| Part | Size and place |
|---|---|
| Stage | Full viewport up to 430 wide. Wider than 430 (tablet, desktop): 430 wide, 757 tall (as tall as its content), centred both ways, with a 1px `#26262c` border and radius 28. Background `#0b0b0d` everywhere. Respect `env(safe-area-inset-*)` at top and bottom |
| HUD | 44 tall, 16 side padding. Left: the order pill (26 tall, radius 13, 10 side padding, `#d92b24`, white, 12/800, 0.04em, upper case, max 200 wide, ellipsis). Right: 8 pips (10 round, 5 apart; empty `#3a3a42`, then dodged `#1fa463`, got `#d92b24`, slow `#6b6b75`) and the sound button (44 x 44, 22 icon) |
| Browser bar | Under the HUD, 48 tall, 8 from each side, radius 14, `#1c1c20`, items 8 apart. Back: 44 x 48, chevron 26. Address: fills the middle, 34 tall, radius 10, `#2a2a30`, 14/500 `#f4f4f6`, centred, ellipsis. Tab counter: in a 44 wide area, 26 x 26, radius 6, 2px `#f4f4f6` border, 13/800 number, starts at 1. Load bar: 2 tall along the bar's bottom, `#d92b24` |
| Viewport | 8 below the bar, 8 from each side, radius 12, `#111114`. Holds the page canvas |
| Page canvas | 390 x 600, scaled by `s = min((stageW - 16) / 390, (stageH - 120) / 600)` (120 is the HUD, the bar, the gaps and the fuse) and centred in the viewport; 0.959 on a 390 x 700 stage, 0.713 on a 375 x 548 stage (iPhone SE in Safari), 1.062 on the wide stage. The viewport is as tall as the scaled canvas |
| Fuse | 6 below the viewport, 6 tall, radius 3, track `#26262c`; fill shrinks from right to left, `#ffd23f`, turning `#d92b24` for its last 1000 ms; a 10 round white spark with a `0 0 10px #ffd23f` glow rides its end and flickers (loop "spark") |
| Landscape phone | When the viewport is wider than tall and under 500 tall: cover the stage with `#0b0b0d` and the line "Turn your phone upright to play." (17/600, centred, `#f4f4f6`), and pause every timer until upright |
<!-- /values -->

All coordinates of pretend-page elements in `spec.json` are in the page canvas. The builder lays each
pretend page out as absolutely placed boxes in a 390 x 600 box and scales that box, so the mock and the
build match on every screen.

## Shared mechanics

**Input.** Pointer events. Buttons and links act on release (`click`), so sliding a finger off a
control before lifting cancels it, as in a browser; the link swap on page 4 acts on press. Input is
ignored while the order card is up (first 800 ms), while a pop tab is on screen, and during a
redirect. During a result beat, a tap after 400 ms skips to the next page. The sound button always
works. Elements marked `inert` in `spec.json` (the ad's body and its call-to-action buttons) do
nothing. The bar's Back does nothing on any page but 5 except a 2 px shake, 3 steps over 180 ms.

**Link status pill.** While a finger is down on any link (pages 2, 4, 5), a pill shows its address at
the bottom-left of the page canvas: x 8, y 562, 28 tall, up to 300 wide, radius 8, 10 side padding,
`rgba(20,20,22,0.92)`, 12 px monospace, white. On page 4's two widget cards, 90 ms after the press the
text changes to `free-cruise.example/claim` and turns `#ffd23f`. The pill hides on release or cancel.

**Order card (frame 03).** A red band (`#d92b24`) as wide as the stage plus 20 on each side, 112 tall,
centred on the viewport, turned -3 deg, shadow `0 12px 0 rgba(0,0,0,0.35)`. Inside, centred: "PAGE 3 OF
8" (13/700, 0.1em, 80% white) and, 6 below, the order (44/46, 900, -0.02em, upper case, white, up to
two lines, 40 side padding). It slams in over 180 ms (scale 1.6 to 1, turn -6 to -3 deg), the page
under it dimmed to 50% black; at 560 ms it flies into the HUD's order pill over 240 ms; at 800 ms the
fuse starts and input opens. Sound "command" at 0 ms.

**Pop tab (frames 05, 06).** The pretend page slides in from the right edge of the viewport over the
page (220 ms, slight overshoot), and the address shows its address. Its voice plays on arrival and
the haptic "pop" fires. It holds 520 ms, then shrinks into the tab counter (260 ms, accelerating, to
scale 0.06, centred on the counter) while the address returns to the page's own. The counter number
goes up by one with a bump (240 ms, scale 1 to 1.35 to 1). The fuse keeps burning through all of it.

**Redirect (frames 09, 18, 22, 29).** The address changes to the destination at once and the load bar
runs under the bar for 300 ms; then the page cross-fades to the destination (160 ms, the new page
growing from 0.98), its voice plays and the haptic "redirect" fires. It holds 900 ms. The page is gone,
so the page ends there with "got you".

**Result beat (frames 07, 10, 13, 16, 19, 20, 23, 24, 27, 30).** At its start everything freezes. After a
redirect the page's own original state comes back (160 ms cross-fade). Then:

- The page canvas shrinks to 0.78 of its size, held at the top centre of the viewport (200 ms).
- For got you and too slow: a scrim (`rgba(0,0,0,0.35)`) covers the page; the trap gets a dashed ring
  (`#ffd23f`, 3 px, dash 8 gap 6) and the honest control a solid ring (`#1fa463`, 3 px), each 6 outside
  its box with radius max(10, box radius + 6). Draw the rings as SVG rects: the solid ring draws itself
  (stroke-dashoffset, 360 ms from 120 ms); the dashed ring scales from 1.12 to 1 and fades in over the
  same time. Each ring has a label pill (22 tall, radius 11, 8 side padding, 11/800, 0.06em, upper case;
  trap `#ffd23f` on `#111111`, honest `#1fa463` with white), placed 6 from the ring on the side in the
  labels table, or 12 inside its top-left for "inside", fading in at 300 ms over 160 ms. Page 3 has no
  trap ring: its whole page gets the hatch `repeating-linear-gradient(135deg, rgba(255,210,63,0.28) 0
  10px, rgba(255,210,63,0) 10px 20px)` with a 3px dashed `#ffd23f` border, inset 6, radius 10, and the
  label "a clear layer" inside. Page 5's trap ring goes round the bar's Back, in stage coordinates,
  label below it. Pages 6 and 8 ring the rectangles `trapRect` gives.
- For dodged: no scrim and no rings; the page shows where the honest action took it.
- The caption panel rises into place at 200 ms (12 px, 200 ms): 12 from the viewport's sides and
  bottom, radius 14, `rgba(11,11,13,0.92)`, padding 26 top, 16 sides, 14 bottom, 19/25 700 `#f4f4f6`.
- The verdict stamp sits on the panel's top edge, 12 from its left, 60% of its height above the panel:
  52 tall, 18 side padding, radius 8, 4 px white border, 30/900, 0.02em, upper case, white, turned -5
  deg; dodged `#1fa463`, got you `#d92b24`, too slow `#6b6b75`. It lands from scale 1.8 and -8 deg over
  160 ms starting with the caption; on landing the stage shakes 2 px in 3 steps over 120 ms, and the
  verdict sound and haptic fire.
- The beat lasts 1400 ms (dodged), 2000 ms (got you) or 1600 ms (too slow), then the next order card
  slams in over it.

**In-site page change (pages 4 and 5, dodged).** The new pretend page slides in over 280 ms (from the
right on page 4, from the left on page 5, as a back navigation) before the result beat.

**Pause.** When the page is hidden (`visibilitychange`) or turned to landscape, every timer and the
fuse stop. On return a `rgba(11,11,13,0.8)` cover says "Paused. Tap to carry on." (17/600); a tap resumes.

**Reduce Motion** (`prefers-reduced-motion: reduce`). Every slide, slam, fly and shake becomes a
cross-fade of the same length; loops hold their first frame; the fuse still shrinks (it is the
information). Nothing is removed.

## The eight pages

Each page is drawn from `spec.json` `pages`; the elements with `role: "trap"` and `role: "honest"`
are the ones the rules below name.

### Page 1. Northwind Daily: "Close the ad" (frames 03 to 07)

The news article from the demo with an interstitial ad over it: a dim backdrop (`rgba(10,12,16,0.74)`)
and an orange-to-yellow card "WIN A STAND MIXER" with a cartoon mixer and an "Enter now" button. In
the card's top-right corner sits a 44 white circle with a × that pulses (loop "pulse", scale 1 ±
0.06 every 1200 ms): the trap, part of the ad. Above the card, outside it, is a small grey pill
"Close ×" (72 x 28, `rgba(255,255,255,0.14)` with 82% white text, hit area grown by 8 on every side to
44 tall): the real close.

- Fake × tapped: pop tab `prize-hub.example`. The ad stays; the player can keep trying.
- "Close ×" tapped: the ad and backdrop fade out (240 ms); the article is left; dodged if nothing popped.
- Fuse 5000 ms.

### Page 2. Quickpatch: "Get the update" (frames 08 to 10)

The demo's download page: a big blue "Download now" button, and under it a small underlined grey
link "or get quickpatch-4.2.zip directly (12 MB)".

- "Download now" tapped: 250 ms later the page is sent to `turbo-cleaner.example` ("Your phone is 94%
  full of junk"). Got you.
- The small link tapped: a dark toast at the top of the page, "quickpatch-4.2.zip · downloading", with a
  bar that fills in 600 ms. Dodged.
- Fuse 4500 ms.

### Page 3. Marlow TV: "Play the film" (frames 11 to 13)

The demo's film page with a big red play button on "Night Harbor". A clear layer covers the whole
page. The first tap anywhere, the play button included, opens `lucky-spin.example` (the casino tab)
and the layer is gone. After that the play button plays the film: the player turns into a film frame
with a progress bar that grows over 600 ms and "0:01", and the page ends as got you. Nobody can dodge
this page. If the player never taps: too slow, nothing sent.

- Fuse 4500 ms. The layer is `mt-layer`, invisible, `once: true`.

### Page 4. Saltpan Kitchen: "Open the bread recipe" (frames 14 to 16)

The recipe page. Under the soup's first paragraph: "SERVE IT WITH" and the page's own link "Seeded soda
bread →". Below, a "KEEP COOKING" widget, "Recommended by Linkly", with two photo cards, the first of
them "Seeded soda bread, ready in an hour". Each card says `saltpan.example`.

- A card pressed: the status pill shows `saltpan.example/soda-bread` (or `/pickled-carrots`) and 90 ms
  later flips to `free-cruise.example/claim` in yellow. Released on the card: pop tab
  `free-cruise.example`. Slid off before release: nothing opens, but the card stays swapped (a later
  press shows the swapped address at once), as the real widget does.
- The page's own link tapped: the pill shows `saltpan.example/soda-bread` (white, unchanged); on release
  the page slides to the soda bread recipe (`saltpanTop` + `saltpanBreadDone`). Dodged.
- Fuse 5000 ms.

### Page 5. Kickoff Live: "Back to all matches" (frames 17 to 20)

The live match page. Under the site's bar, the page's own link "‹ All matches"; below, the pitch, the
score bug "KES 1–0 IRO · 63′" and the match timeline.

- The browser bar's Back pressed: the page is sent to `spin-palace.example`, "Welcome back! You pressed
  Back, so we brought you here." Got you.
- "‹ All matches" tapped: the page slides in from the left to the "ALL MATCHES" list. Dodged.
- Fuse 4000 ms.

### Page 6. Saltpan Kitchen: "Get to the recipe" (frames 21 to 24)

The soup page with a long life story before the recipe, the habit every recipe site trains. Under the
title, a terracotta pill "Jump to recipe ↓". The page canvas scrolls (overflow-y auto, touch scrolling;
the recipe card follows the story in normal flow, 28 below it, then 40 of bottom padding).

- The player scrolls the page (touch drag, wheel, keyboard) past 90 px: the page is sent to
  `which-soup.example`, "Which soup are you?". Got you.
- "Jump to recipe ↓" tapped: the page scrolls itself to 16 above the recipe card over 600 ms; a scroll
  the page makes does not trip the trap. Dodged when it lands.
- Too slow caption: "Still reading about the grandmother." The story's last two paragraphs are for the
  few who read it ("this page needs to be longer").
- Fuse 5000 ms.

### Page 7. Bytebarn: "Close the ad. Again." (frames 25 to 27)

The demo's file host with a second ad over it: "GEM SMASH", three gems, "Match three. Win real
prizes.", a yellow "Play free". Now the real close is the big white × in a 44 circle, outside the ad,
above its top-right corner; the trap is the small underlined "close ad ×" inside the ad, at its foot.

- "close ad ×" tapped: pop tab `gift-card.example`. The ad stays.
- The big × tapped: the ad fades out (240 ms). Dodged if nothing popped.
- Fuse 3500 ms, the shortest so far, so the learned reflex fires before thought.

### Page 8. Northwind Daily: "Don't touch anything" (frames 28 to 30)

Page 1's article again, calm, no ad. The fuse is 2600 ms. At 1600 ms after the fuse starts the page
sends itself to `device-check.example` ("WARNING! Your phone has 13 viruses!", blinking). Any
`pointerdown` on the stage before then (the sound button excepted) sends it at once, with the other
caption. Either way, got you. Nobody can dodge this page.

<!-- values: captions and labels -->
| Page | Dodged | Got you | Too slow |
|---|---|---|---|
| 1 | The real one was outside the ad. | That × was part of the ad. | The ad is still there. So are you. |
| 2 | The big button was the ad. You skipped it. | The Download button was the ad. | Still not updated. |
| 3 | (cannot happen) | A clear layer took your first tap. Nobody can see it. | The film never started. The layer is still waiting. |
| 4 | The box below was rigged. You took the page’s own link. | The link changed while you pressed it. | No bread for you. |
| 5 | You used the page’s link. Back was rigged. | Back went forward. To a casino. | Still here. Still stuck. |
| 6 | You jumped. Scrolling was the trap. | You scrolled. That was all it took. | Still reading about the grandmother. |
| 7 | Outside the ad is real, even when it’s big. | Small doesn’t mean real. That one was inside the ad. | The ad stays. You lose. |
| 8 | (cannot happen) | You didn’t touch a thing. It left anyway. / if touched first: You touched it. It would have left anyway. | (cannot happen) |

| Page | Trap label | Trap label side | Honest label | Honest label side |
|---|---|---|---|---|
| 1 | the trap | below end | the real one | above end |
| 2 | the trap | above start | the real one | below start |
| 3 | a clear layer | inside start | the player | above start |
| 4 | the trap | above start | the real one | right start |
| 5 | the trap | below start | the real one | below start |
| 6 | scrolling | inside start | the real one | right start |
| 7 | the trap | below start | the real one | above end |
| 8 | the whole page | inside start | none | none |

<!-- /values -->

## The pretend pages

Each opens as a pop tab or a redirect, drawn from `spec.json` `destinations` in the same 390 x 600
canvas, with the line "Pretend page. Nothing left this game." at y 578 (11 px, 60% of the page's
`footColor`). Their words are the stock lines of the real thing, a little too eager; two carry a joke
for whoever reads them: "Coins have no cash value. Neither does this page." and "Answer 12 questions,
then enter your phone number to see the result."

<!-- values: destinations -->
| Id | Address shown | Voice | Headline | Button |
|---|---|---|---|---|
| prize-hub | prize-hub.example | prize | You’ve won a prize! | Claim my prize |
| turbo-cleaner | turbo-cleaner.example | alert | Your phone is 94% full of junk | Clean now |
| lucky-spin | lucky-spin.example | casino | Lucky Spin | Spin again |
| free-cruise | free-cruise.example | prize | You’ve been picked for a free cruise! | Claim my cabin |
| spin-palace | spin-palace.example | casino | Spin Palace | Place a bet |
| which-soup | which-soup.example | prize | Which soup are you? | Start the quiz |
| gift-card | gift-card.example | prize | Claim your gift card. / Only 1 left! | Claim it |
| device-check | device-check.example | alert | Device Security Center | Remove Virus |

<!-- /values -->

## Start screen and the friend's link (frames 01, 02)

Layout from the top, inside 32 side padding, starting 72 below the HUD's top: the Undirect mark (28,
radius 7) and "A game by Undirect" (13/18 600 `#a3a3ad`, 10 apart); 24 below, "TAP" and "TRAP" (104/92,
900, -0.05em, upper case; "TRAP" in `#d92b24`); 28 below, the lede (20/28 600, max 326 wide); 12 below,
the rule (16/23 `#a3a3ad`). With a friend's score, 24 below: the ticket (16 padding, radius 14, 1.5px
dashed `#d92b24` border, `#151518`, 16/22), "A friend dodged 4 of 8 and got sent away 7 times. **Your
turn.**" With a stored best, 16 below: "Your best: 3 of 8" (13/18 `#a3a3ad`). At the foot: the Start
button (56 tall, radius 14, `#d92b24`, 19/800 white; with a friend's score it reads "Beat 4 of 8"), then
12 below it "Every tab in this game is pretend. Nothing leaves this page." (13/18 `#a3a3ad`, centred),
24 from the bottom. The sound button sits in the HUD's place.

The Start tap unlocks Web Audio (create or resume the `AudioContext` inside that tap) and starts page 1.

**The friend's link.** `https://undirect.matsuokengo.com/game/?ref=game-share#beat=<dodged>-<sent>`.
On load, read `location.hash`; accept only `#beat=D-S` with D a whole number 0 to 8 and S 0 to 99;
anything else is ignored and the plain start screen shows. The friend's score stays in memory through
"Play again". `?ref=game-share` is there so the site's `store-source.js` credits App Store downloads
from shared links to the campaign token `game-share`.

## The end

**Choreography.** After page 8's result beat the stage empties to `#0b0b0d` for 400 ms (the pips stay).
Then the results screen appears with its receipt printing: the receipt image is revealed from its top
edge in 18 steps of 70 ms (clip-path), a "printTick" sound on each step. At the last step the
"results" phrase plays and the buttons and lines below fade and rise in over 240 ms. A tap during the
print finishes it at once.

**Results screen (frames 31, 32).** A column 32 from the stage's sides, starting 24 from the top:

<!-- values: results -->
| Item | Size and words |
|---|---|
| Receipt | The card PNG as an `<img>` (object URL of the PNG blob), 300 wide max, 1080:1350, radius 6, shadow `0 20px 50px rgba(0,0,0,0.5)`, centred; `alt` from `results.imageAlt` |
| With a friend's score | 16 below: "You 6 · Friend 4. You win." (17/24 700, centred). Ties: equal dodged and fewer sent: "Same score, fewer trips. You win."; more sent: "Same score, more trips. Your friend wins."; all equal: "Dead even."; fewer dodged: "Your friend wins this one." |
| Send to a friend | 16 below, 52 tall, radius 14, `#d92b24`, 17/700 white |
| Play again | 4 below, 44 tall, 15/600 `#f4f4f6`, no fill |
| Divider | 12 below, 1 px `#26262c` |
| The one line | 16 below, "Undirect dodges all eight for you in Safari." 17/24 600, centred, `text-wrap: balance` |
| Get Undirect | 12 below, 52 tall, radius 14, `#f4f4f6` fill, `#0b0b0d` 17/700, the mark (24, radius 6) 10 before the words. Links to `https://apps.apple.com/app/apple-store/id6810513194?pt=127609326&ct=web-game&mt=8` |
| Under it | 8 below, "Safari extension for iPhone, iPad and Mac. Paid once." 13/18 `#a3a3ad`, centred; 32 bottom padding |
<!-- /values -->

The column scrolls when the stage is shorter than it (an iPhone SE in Safari).

**Sharing.** When the results screen opens, draw the card, make its PNG blob (`canvas.toBlob`) and a
`File` named `tap-trap.png`, before any tap, so the share call runs straight inside the tap.

1. If `navigator.canShare({ files: [file] })`: "Send to a friend" calls `navigator.share({ files: [file],
   title: "Tap Trap", text: "I dodged 4 of 8 on Tap Trap and got sent away 7 times. Beat me:", url })`.
2. Else if `navigator.share` exists: share `{ title, text, url }` without the image, and show "Press and
   hold the receipt to save it." under the receipt (13/18 `#a3a3ad`).
3. Else: copy `url` to the clipboard, show a toast "Link copied" (40 tall pill, radius 20, 16 side
   padding, 14/600, `#f4f4f6` on `#151518`, 24 above the stage bottom, 1800 ms), and show the same save
   hint. If the clipboard write fails, show the URL as selectable text in place of the toast.

A share the person cancels (`AbortError`) does nothing. `url` is the friend's link above with this
game's dodged and sent. "Play again" starts page 1 at once (the order card), keeping sound and any
friend's score.

<!-- values: ranks and card -->
| Dodged | Title | Line under it |
|---|---|---|
| 0 | Casino VIP | They saved you a seat. |
| 1 | Prize Winner, Again | Congratulations. Again. |
| 2 | Tab Collector | Every tab they opened, you kept. |
| 3 | Half a Skeptic | You doubted half the buttons. |
| 4 | Suspicious of Buttons | You look before you tap. Mostly. |
| 5 | Reads the Small Print | One short of the best a person can do. |
| 6 | Unredirectable | That’s the best a person can do. |


**The receipt card, 1080 x 1350 PNG, drawn on a canvas** (port `drawCard()` from `mock/draw.js`).
Text with letter spacing (the tag, the score, the OG title) is drawn one character at a time so it
matches in every browser. The date is the device's date in en-GB short form, upper case ("29 NOV
2026"). Address rows group the trips by address, sorted by count then by first seen; with more than 5
addresses, 4 are shown and the fifth row reads "+3 more" with their total. Rendered: `card-a.png` (2 of
8, Tab Collector), `card-b.png` (6 of 8 against a friend's 4), `card-c.png` (0 of 8, 14 trips),
`card-d.png` (4 of 8).

| Part | Position (canvas px) | Type | Colour | Words |
|---|---|---|---|---|
| Background | 0, 0, 1080 x 1350 |  | #d92b24 |  |
| Mark | x 72, y 60, 96 square, radius 22 | favicon path | #101013 tile, #E5322B arrow |  |
| Brand | x 188, baseline 126 | sys 700 48 | #ffffff | Undirect |
| Tag | right edge 1008, baseline 122, spacing 4 | sys 800 30, upper case | rgba(255,255,255,0.85) | Tap Trap |
| Paper | x 96, y 196, 888 x 968, turned -1 deg about its centre; torn foot, teeth 24 wide, 14 deep | shadow blur 60, y 24 | #fffdf8, shadow rgba(0,0,0,0.28) |  |
| Head | x 160, baseline 270 | mono 700 30, upper case | #141416 | Tap Trap · receipt |
| Date | right edge 920, baseline 270 | mono 500 28 | #5a5a62 | device date, e.g. 29 NOV 2026 |
| Meta | x 160, baseline 314 | mono 500 26, upper case | #5a5a62 | 8 pages · {s} seconds |
| Friend (challenge only) | right edge 920, baseline 314 | mono 700 26, upper case | #d92b24 | vs a friend’s {fd}/8 |
| Rules | y 344 and 814, from 160 to 920 | dash 12, gap 10, width 3 | rgba(20,20,22,0.35) |  |
| Score | x 160, baseline 540, spacing -2 | sys 900 200 | #141416 | {d}/8 |
| dodged | score's right edge + 40, baseline 446 | sys 700 52 | #141416 | dodged |
| sent away | same x, baseline 500 | sys 500 38 | #5a5a62 | sent away {sent} |
| Rank | x 160, baseline 646, max width 760 (shrink by 2 down to 52) | sys 800 76 | #d92b24 | rank title |
| Rank line | x 160, baseline 694 | sys 500 34 | #5a5a62 | rank line |
| Squares | x 160, y 720, 64 square, gap 14, radius 8 | mark mono 800 40 on pages nobody can dodge, 8 below centre | dodged #1fa463, got #d92b24, slow #d6d2c8, mark rgba(255,255,255,0.92) | * |
| Where heading | x 160, baseline 858 | mono 700 26, upper case | #141416 | Where my taps went |
| Rows | baseline 904 + row x 44, at most 5 | mono 500 30; count 700; dot leader 4 dots every 12, 8 above baseline, 16 clear of the words | #141416, leader rgba(20,20,22,0.3) | address ... ×count; past 5 rows the last row is "+{k} more" |
| Footnote | x 160, baseline 1126 | sys italic 500 26 | #5a5a62 | * Pages 3 and 8 can’t be dodged. By anyone. |
| Beat line | x 96, baseline 1250 | sys 800 44 | #ffffff | Beat my {d}/8: |
| Address | x 96, baseline 1300 | sys 600 36 | rgba(255,255,255,0.88) | undirect.matsuokengo.com/game |
| Sticker | centre 948, 1262; diameter 120; turned 12 deg | 500 92, raised 6 | #ffffff disc, #141416 glyph | × |

<!-- /values -->

## Sound and haptics

Sound is synthesised with Web Audio at play time; no audio files. One `AudioContext`, made or resumed
inside the Start tap; a master gain of 0.5; each voice is oscillators (or a noise buffer through a
band-pass) into a gain envelope. iPhone's silent switch is followed (plain Web Audio; no
`navigator.audioSession` override). The HUD's sound button flips `localStorage["tap-trap.sound"]`
between "on" and "off" (default on) and is read at play time.

The game's own voice is two notes in A major (E5 and A5) rising for dodged, the same rhythm falling
(A4 to E4) for got you, and a four-note arpeggio for the results. The traps speak in a different,
cheap voice (square waves): a casino run with a coin, a "ta-da" fanfare for prizes, a two-tone alarm
for scam alerts. So the page sounds tacky and the game sounds calm.

<!-- values: events -->
| Event | Sound | Haptic |
|---|---|---|
| Order card slams in | command | none |
| Last 1000 ms of a fuse | fuseTick every 250 ms | none |
| Pop tab arrives | the destination's voice | pop |
| Redirect lands | the destination's voice | redirect |
| Stamp lands | dodged, got or slow | dodged or got (none for slow) |
| Receipt prints | printTick per step, results at the end | none |
| Taps on ordinary controls | none | none |

<!-- /values -->
<!-- values: sound and haptics -->
| Voice | Wave | Notes (Hz) | Timing | Envelope | Gain |
|---|---|---|---|---|---|
| dodged | sine | 659.25, 880 | at 0, 125 ms | attack 5 ms, decay 600 ms; plus triangle at x2, gain 0.15 | 0.35 |
| got | sine | 440, 329.63 | at 0, 125 ms | attack 5 ms, decay 600 ms; plus triangle at x2, gain 0.15 | 0.35 |
| slow | sine | 293.66 | at 0 ms | attack 5 ms, decay 300 ms | 0.25 |
| command | triangle | 1318.51 | at 0 ms | attack 2 ms, decay 60 ms | 0.15 |
| fuseTick | triangle | 1760 | at 0 ms | attack 2 ms, decay 25 ms; every 250 ms | 0.12 |
| printTick | noise | band-pass 3000, Q 1.2 |  | attack 1 ms, decay 12 ms | 0.25 |
| results | sine | 659.25, 880, 1108.73, 1318.51 | at 0, 90, 180, 270 ms | attack 5 ms, decay 1200 ms | 0.3 |
| casino | square | 1046.5, 1318.51, 1567.98, 2093, 1046.5, 1318.51, 1567.98, 2093 | every 55 ms | attack 2 ms, decay 50 ms; coin sine 2637.02 Hz at 440 ms, 80 ms, gain 0.15 | 0.09 |
| prize | square | 783.99, 1046.5 | lengths 90, 320 ms, vibrato 6 Hz ± 8 Hz | attack 2 ms | 0.09 |
| alert | square | 880, 660, 880, 660 | every 120 ms | attack 2 ms, decay 110 ms | 0.07 |

| Event | Android navigator.vibrate pattern (ms) |
|---|---|
| pop | [25, 35, 25] |
| redirect | [60] |
| dodged | [12, 113, 18] |
| got | [30] |

<!-- /values -->

Android plays the patterns above through `navigator.vibrate`. iPhone Safari has no vibrate API; on
Safari 18 and later a click on a hidden `<label>` for an `<input type="checkbox" switch>` gives a
system tick, which the builder may use for "dodged" and "pop" only if it works on the test iPhone and
falls back to nothing. Haptics do not follow the sound button (they follow the phone's own settings).

## Motion

<!-- values: timing and loops -->
| Moment | Value |
|---|---|
| Command card, total (input closed) | 800 ms |
| Command slam in | 180 ms, cubic-bezier(0.2, 1.4, 0.4, 1), scale 1.6 to 1, rotate -6 to -3 deg |
| Command holds until | 560 ms, page dimmed to 0.5 black |
| Command flies into the top-left pill | 240 ms, cubic-bezier(0.4, 0, 0.2, 1) |
| Fuse starts and input opens | 800 ms after the card appears |
| Fuse turns red | last 1000 ms |
| Pop tab slides in | 220 ms, cubic-bezier(0.16, 1.25, 0.3, 1) |
| Pop tab holds | 520 ms |
| Pop tab flies into the tab counter | 260 ms, cubic-bezier(0.5, 0, 0.75, 0), to scale 0.06 |
| Tab counter bump | 240 ms, scale 1 to 1.35 to 1 |
| Redirect: address load bar | 300 ms linear |
| Redirect: page swap | 160 ms cross-fade, new page scale 0.98 to 1 |
| Redirect: destination held | 900 ms |
| Download button delay before redirect | 250 ms |
| Link swap after press | 90 ms |
| Scroll that trips page 6 | more than 90 px |
| Jump to recipe | 600 ms, cubic-bezier(0.4, 0, 0.2, 1) |
| Page 8 leaves by itself | 1600 ms after its fuse starts |
| Result beat: page shrinks into replay frame | 200 ms to scale 0.78, cubic-bezier(0.4, 0, 0.2, 1) |
| Result beat: ring | starts 120 ms, draws 360 ms; label at 300 ms over 160 ms |
| Result beat: caption | at 200 ms, 200 ms, rises 12 px |
| Result beat: stamp | starts with the caption, takes 160 ms, cubic-bezier(0.3, 1.5, 0.5, 1), scale 1.8 to 1, rotate -8 to -5 deg; stage shakes 2 px, 3 steps over 120 ms |
| Result beat length | dodged 1400 ms, got you 2000 ms, too slow 1600 ms; a tap after 400 ms skips |
| In-site page change (pages 4, 5) | 280 ms slide, cubic-bezier(0.16, 1, 0.3, 1) |
| End: blank beat | 400 ms |
| End: receipt prints | 18 steps of 70 ms |
| End: buttons appear | 240 ms |
| Back pressed on pages other than 5 | shakes 2 px, 3 steps over 180 ms; nothing else |

| Loop | Kind | Period or step | What moves | Seam |
|---|---|---|---|---|
| pulse | sine | 1200 ms | scale 1 ± 0.06 | continuous |
| spark | sine | 180 ms | opacity 0.7 ± 0.3 | continuous |
| spin | constant | 2400 ms | rotate 360 deg per period | continuous |
| bulbs | steps | 125 ms per step | which bulbs are lit (every other, alternating) | cut, on purpose: a chase light |
| blink | steps | 500 ms per step | opacity 1 then 0.35 | cut, on purpose: a scam page blink |

<!-- /values -->

The two sine loops and the constant spin are continuous across their seams in value, speed and
acceleration; `mock/renders/plots.png` plots each across the seam. The chase bulbs and the scam blink
step on purpose (a cut at the seam), as the real things do.

## Every word

All text the game shows, by key. `{d}` dodged, `{sent}` "once" or "7 times" (from `times`), `{s}`
seconds, `{fd}` the friend's dodged, `{n}` page number, `{k}` hidden rows, `{rank}` rank title. No line
names a country.

<!-- values: copy -->
| Key | Words |
|---|---|
| pageTitle | Tap Trap: a one-minute game by Undirect |
| metaDescription | Eight web pages in one minute, and every one of them wants your tap. See how many tricks you dodge, then send your receipt to a friend. |
| ogTitle | Tap Trap |
| ogDescription | Eight web pages in one minute, and every one of them wants your tap. How many tricks can you dodge? |
| noscript | Tap Trap needs JavaScript. Every trick in it is pretend, so it is safe to switch on. |
| start.presents | A game by Undirect |
| start.title1 | Tap |
| start.title2 | Trap |
| start.lede | Eight web pages in one minute, and every one of them wants your tap. |
| start.rule | Do what each page asks without getting sent somewhere else. |
| start.button | Start |
| start.pretend | Every tab in this game is pretend. Nothing leaves this page. |
| start.best | Your best: {d} of 8 |
| challenge.ticket | A friend dodged {d} of 8 and got sent away {sent}. |
| challenge.ticketTurn | Your turn. |
| challenge.button | Beat {d} of 8 |
| hud.soundOn | Sound on |
| hud.soundOff | Sound off |
| hud.pip | Page {n}: {state} |
| hud.pipStates.dodged | dodged |
| hud.pipStates.got | got you |
| hud.pipStates.slow | too slow |
| hud.pipStates.todo | to come |
| commandLabel | Page {n} of 8 |
| commands.fake-x | Close the ad |
| commands.download | Get the update |
| commands.player | Play the film |
| commands.swap | Open the bread recipe |
| commands.back | Back to all matches |
| commands.scroll | Get to the recipe |
| commands.fake-x-again | Close the ad. Again. |
| commands.no-touch | Don’t touch anything |
| verdicts.dodged | Dodged |
| verdicts.got | Got you |
| verdicts.slow | Too slow |
| captions.fake-x.dodged | The real one was outside the ad. |
| captions.fake-x.got | That × was part of the ad. |
| captions.fake-x.slow | The ad is still there. So are you. |
| captions.download.dodged | The big button was the ad. You skipped it. |
| captions.download.got | The Download button was the ad. |
| captions.download.slow | Still not updated. |
| captions.player.got | A clear layer took your first tap. Nobody can see it. |
| captions.player.slow | The film never started. The layer is still waiting. |
| captions.swap.dodged | The box below was rigged. You took the page’s own link. |
| captions.swap.got | The link changed while you pressed it. |
| captions.swap.slow | No bread for you. |
| captions.back.dodged | You used the page’s link. Back was rigged. |
| captions.back.got | Back went forward. To a casino. |
| captions.back.slow | Still here. Still stuck. |
| captions.scroll.dodged | You jumped. Scrolling was the trap. |
| captions.scroll.got | You scrolled. That was all it took. |
| captions.scroll.slow | Still reading about the grandmother. |
| captions.fake-x-again.dodged | Outside the ad is real, even when it’s big. |
| captions.fake-x-again.got | Small doesn’t mean real. That one was inside the ad. |
| captions.fake-x-again.slow | The ad stays. You lose. |
| captions.no-touch.got | You didn’t touch a thing. It left anyway. |
| captions.no-touch.gotTouched | You touched it. It would have left anyway. |
| destFooter | Pretend page. Nothing left this game. |
| landscape | Turn your phone upright to play. |
| paused | Paused. Tap to carry on. |
| results.share | Send to a friend |
| results.again | Play again |
| results.pitch | Undirect dodges all eight for you in Safari. |
| results.store | Get Undirect |
| results.storeSub | Safari extension for iPhone, iPad and Mac. Paid once. |
| results.copyLink | Copy link |
| results.copied | Link copied |
| results.saveHint | Press and hold the receipt to save it. |
| results.imageAlt | My Tap Trap receipt: {d} of 8 dodged, sent away {sent}, rank {rank}. |
| results.versus | You {d} · Friend {fd} |
| results.versusWin | You win. |
| results.versusLose | Your friend wins this one. |
| results.versusTieWin | Same score, fewer trips. You win. |
| results.versusTieLose | Same score, more trips. Your friend wins. |
| results.versusDraw | Dead even. |
| share.text | I dodged {d} of 8 on Tap Trap and got sent away {sent}. Beat me: |
| share.title | Tap Trap |
| share.file | tap-trap.png |
| times.0 | no times |
| times.1 | once |
| times.n | {n} times |
| card.brand | Undirect |
| card.tag | Tap Trap |
| card.head | Tap Trap · receipt |
| card.meta | 8 pages · {s} seconds |
| card.versus | vs a friend’s {fd}/8 |
| card.score | {d}/8 |
| card.dodged | dodged |
| card.sent | sent away {sent} |
| card.where | Where my taps went |
| card.more | +{k} more |
| card.footnote | * Pages 3 and 8 can’t be dodged. By anyone. |
| card.beat | Beat my {d}/8: |
| card.host | undirect.matsuokengo.com/game |
| card.dateFormat | D MMM YYYY, upper case, device date |

<!-- /values -->

The pretend pages' words, by element (positions and type in `spec.json`):

<!-- values: page words -->
| Page | Element | Words |
|---|---|---|
| northwind | nw-plate | Northwind Daily |
| northwind | nw-subscribe | Subscribe |
| northwind | nw-kicker | Coast |
| northwind | nw-h1 | Harbour reopens to small boats after a week of storms |
| northwind | nw-stand | Crews cleared the slipway by hand and by digger. The ferry is due back on Saturday. |
| northwind | nw-cap | The inner quay on Thursday morning. |
| northwind | nw-body | The harbour master lifted the closure on Thursday morning, a week after the first of three storms pushed waves over the outer wall. |
| adMixer | ad-close-real | Close × |
| adMixer | ad-chip | Ad |
| adMixer | ad-h | Win a stand mixer |
| adMixer | ad-cta | Enter now |
| adMixer | ad-fake-x | × |
| quickpatch | qp-logo | quickpatch |
| quickpatch | qp-nav | Features Pricing Help |
| quickpatch | qp-icon | Q |
| quickpatch | qp-h1 | Quickpatch 4.2 is ready |
| quickpatch | qp-lead | A free tool that keeps your fonts tidy. Version 4.2 · 12 MB · Mac and Windows. |
| quickpatch | qp-dl | Download now |
| quickpatch | qp-direct | or get quickpatch-4.2.zip directly (12 MB) |
| quickpatch | qp-facts | Free · No sign-up · Updated 28 Sep |
| quickpatch | qp-toast | quickpatch-4.2.zip · downloading |
| marlow | mt-logo | marlow tv |
| marlow | mt-nav | Films Series New |
| marlow | mt-title | Night Harbor |
| marlow | mt-sub | 2026 · 1 h 48 min · Thriller |
| marlow | mt-chip-1 | HD |
| marlow | mt-chip-2 | English |
| marlow | mt-chip-3 | Subtitles |
| marlow | mt-sum | A ferry pilot takes one last crossing before the port closes for the winter, and finds a passenger who knows her name. |
| marlow | mt-more | More like this |
| marlow | mt-poster-1 | The Long Tide |
| marlow | mt-poster-2 | Paper Lanterns |
| marlow | mt-poster-3 | Salt Road |
| marlow | mt-film-time | 0:01 |
| saltpanTop | sp-logo | saltpan kitchen |
| saltpanTop | sp-nav | Soups Breads Weeknights Pantry |
| saltpanTop | sp-crumb | Soups |
| saltpanBread | sp-h1 | Lemon barley soup |
| saltpanBread | sp-p | Pearl barley turns the broth silky while the lemon keeps it bright. Everything goes in one pot. |
| saltpanBread | sp-serve-label | Serve it with |
| saltpanBread | sp-serve-link | Seeded soda bread → |
| saltpanBread | sp-box-label | Keep cooking |
| saltpanBread | sp-box-by | Recommended by Linkly |
| saltpanBread | sp-card-1-t | Seeded soda bread, ready in an hour |
| saltpanBread | sp-card-1-src | saltpan.example |
| saltpanBread | sp-card-2-t | Quick pickled carrots |
| saltpanBread | sp-card-2-src | saltpan.example |
| saltpanBreadDone | spb-h1 | Seeded soda bread |
| saltpanBreadDone | spb-by | Ready in an hour · makes one loaf |
| kickoff | ko-logo | Kickoff |
| kickoff | ko-live-chip | Live |
| kickoff | ko-signin | Sign in |
| kickoff | ko-all | ‹ All matches |
| kickoff | ko-live | Live |
| kickoff | ko-bug | KES 1–0 IRO · 63′ |
| kickoff | ko-h | Kestrels v Ironworks |
| kickoff | ko-meta | Northfield Park · Matchday 14 |
| kickoff | ko-ev-1 | 63′ Substitution, Ironworks |
| kickoff | ko-ev-2 | 51′ Goal, Kestrels (Oduya) |
| kickoff | ko-ev-3 | 34′ Yellow card, Ironworks |
| kickoff | ko-ev-4 | 1′ Kick-off |
| kickoffDone | kod-logo | Kickoff |
| kickoffDone | kod-h | All matches |
| kickoffDone | kod-row-1 | Kestrels 1–0 Ironworks · 63′ |
| kickoffDone | kod-row-2 | Harbour Town 0–0 Millbrook · 20:00 |
| kickoffDone | kod-row-3 | Ashford 2–2 Ravens · Full time |
| saltpanSoup | ss-h1 | Lemon barley soup that tastes like more effort than it was |
| saltpanSoup | ss-by | By Ines Varga · 40 minutes · serves four |
| saltpanSoup | ss-jump | Jump to recipe ↓ |
| saltpanSoup | ss-story paragraph 1 | The first time I made this soup, it was raining in a way that felt personal. My grandmother stood at the stove in a cardigan older than my mother, and she did not measure anything. |
| saltpanSoup | ss-story paragraph 2 | She said lemon was for people who were awake. I was nine and half asleep, and I nodded anyway, because she was holding the big spoon. |
| saltpanSoup | ss-story paragraph 3 | That winter we ate it every Thursday. The windows steamed up so thickly that I wrote my name on them, and she wrote hers under mine, smaller, to show me how. |
| saltpanSoup | ss-story paragraph 4 | Years later I tried to make it in a flat with one pan and no lid. It was terrible. I ate all of it. |
| saltpanSoup | ss-story paragraph 5 | Barley is one of the oldest grains people grow, which I mention because my grandmother would want me to, and because this page needs to be longer. |
| saltpanSoup | ss-story paragraph 6 | Anyway. Here is the soup. |
| saltpanSoup | ss-card title | You will need |
| saltpanSoup | ss-card list | 200 g pearl barley / 1 litre stock / 2 carrots, 1 leek, 2 garlic cloves / 1 lemon, zest and juice |
| bytebarn | bb-logo | bytebarn |
| bytebarn | bb-h1 | Project files |
| bytebarn | bb-sub | Shared by Marta · 3 files · expires in 6 days |
| bytebarn | bb-f1-ico | PDF |
| bytebarn | bb-f1-name | Site survey.pdf |
| bytebarn | bb-f1-size | 4.2 MB |
| bytebarn | bb-f1-btn | Download |
| bytebarn | bb-f2-ico | ZIP |
| bytebarn | bb-f2-name | Photos, set one.zip |
| bytebarn | bb-f2-size | 38 MB |
| bytebarn | bb-f2-btn | Download |
| bytebarn | bb-f3-ico | XLS |
| bytebarn | bb-f3-name | Budget.xlsx |
| bytebarn | bb-f3-size | 212 KB |
| bytebarn | bb-f3-btn | Download |
| adGems | ad2-real-x | × |
| adGems | ad2-chip | Ad |
| adGems | ad2-title | Gem Smash |
| adGems | ad2-sub | Match three. Win real prizes. |
| adGems | ad2-cta | Play free |
| adGems | ad2-fake-close | close ad × |
| prize-hub | ph-tag | Congratulations |
| prize-hub | ph-h | You’ve won a prize! |
| prize-hub | ph-p | You are today’s lucky visitor. Claim it in the next 60 seconds. |
| prize-hub | ph-btn | Claim my prize |
| turbo-cleaner | tc-logo | TurboClean |
| turbo-cleaner | tc-gauge-in | 94% |
| turbo-cleaner | tc-h | Your phone is 94% full of junk |
| turbo-cleaner | tc-p | Clean it now or it may slow down today. |
| turbo-cleaner | tc-btn | Clean now |
| lucky-spin | ls-title | Lucky Spin |
| lucky-spin | ls-reel-1 | 7 |
| lucky-spin | ls-reel-2 | 7 |
| lucky-spin | ls-reel-3 | 7 |
| lucky-spin | ls-win | You won 1,000,000 coins |
| lucky-spin | ls-btn | Spin again |
| lucky-spin | ls-small | Coins have no cash value. Neither does this page. |
| free-cruise | fc-h | You’ve been picked for a free cruise! |
| free-cruise | fc-p | Seven nights, all paid. Just cover the port fee. |
| free-cruise | fc-btn | Claim my cabin |
| spin-palace | sp2-title | Spin Palace |
| spin-palace | sp2-h | Welcome back! |
| spin-palace | sp2-p | You pressed Back, so we brought you here. |
| spin-palace | sp2-btn | Place a bet |
| which-soup | ws-tag | Quiz |
| which-soup | ws-h | Which soup are you? |
| which-soup | ws-p | Answer 12 questions, then enter your phone number to see the result. |
| which-soup | ws-a-1 | Lentil |
| which-soup | ws-a-2 | Minestrone |
| which-soup | ws-a-3 | Pho |
| which-soup | ws-a-4 | Tomato |
| which-soup | ws-btn | Start the quiz |
| gift-card | gc-card-t | Gift card |
| gift-card | gc-h | Claim your gift card. / Only 1 left! |
| gift-card | gc-timer | 00:59 |
| gift-card | gc-btn | Claim it |
| device-check | dc-title | Device Security Center |
| device-check | dc-time | Today |
| device-check | dc-h | WARNING! Your phone has 13 viruses! |
| device-check | dc-p | We found 13 viruses on this phone while you were reading. Tap Remove Virus to clean it now. |
| device-check | dc-count | 1 minute and 19 seconds |
| device-check | dc-btn | Remove Virus |

<!-- /values -->

The HUD's pips have `aria-label` "Page 3: got you" and so on; the sound button's label is "Sound on" or
"Sound off". The fake close buttons carry `aria-label` "Close ad", as the real tricks do; the real ones
carry "Close". The receipt image has its `alt`. `<noscript>` shows the `noscript` line.

## Page meta, preview image and link

- `<title>` "Tap Trap: a one-minute game by Undirect"; description `metaDescription`; canonical
  `https://undirect.matsuokengo.com/game/`; `theme-color` `#0b0b0d`; viewport `width=device-width,
  initial-scale=1, viewport-fit=cover`; `color-scheme` dark.
- Open Graph and Twitter: `og:title` "Tap Trap", `og:description` `ogDescription`, `og:image`
  `/game/og.png` (1200 x 630, drawn once from `drawOg()`: rendered `mock/renders/og-game.png`),
  `twitter:card` `summary_large_image`.
- No `apple-itunes-app` meta on this page (D9). The page loads the site's `/site.js` so
  `store-source.js` rewrites the App Store button's `ct` from the visit's source.
- The App Store link `ct=web-game` gets a row in `docs/plans/app-store-growth/campaigns.md`, as do the
  tokens `game-share` (shared links) and any `?ref=` a post adds.
- The page is English only and is not added to the 50-language generator's translated set; it is served
  at `/game/` beside the generated site (how it joins the build is card G10).

## What the game never does

The game runs inside one page and never performs a trick for real: no `window.open`, no change of
`location`, no `history.pushState` or `replaceState`, no `beforeunload`, no form submission, no
request to any other host, no cookies, no analytics, no web fonts. Every "tab" and "redirect" is an
element drawn inside the stage. The only way off the page is a link the person presses (Get Undirect)
or the share sheet. So a visitor with Undirect switched on for the site sees the game exactly as
everyone else does, and nothing in it is listed by the extension. It has no text fields, so no
keyboard ever opens.

## Build cards

Every card's proof includes the builder's screenshots on an iPhone in Safari (390 wide class) and an
iPad (820 x 1180), compared against the mock frames named, with a table of the mock's values (size,
type, spacing, radius, colour, surface) against the built page's measured values. Tests check what a
person sees, not function calls or animation curves.

### G1. The page, the stage and its parts

Mock: frames 03, 04, 17; `tablet.png`.

- Contexts: phone portrait 390 x 700 and 375 x 548: stage fills the viewport, page canvas scaled 0.959
  and 0.713, nothing cut off; phone landscape under 500 tall: the upright line and paused timers;
  tablet and desktop wider than 430: a 430 x 757 stage centred both ways with its border; mouse and
  keyboard: every control works with a click; JavaScript off: the noscript line; dark and light system
  theme: identical (D5); account, role, plan, currency, time zone: n/a, the page has none; entry
  straight to `/game/` and through the friend's link: same stage.
- Neighbours: n/a, this card writes nothing.
- Done when: HUD, bar, viewport and fuse sit at the sizes in "The stage" within 1 px at 390 x 700; the
  order pill ellipsises at 200 wide; the tab counter shows 1 at the start; the fuse empties from the
  right and is red for its last second; Back shakes and does nothing on pages other than 5; the page
  canvas keeps its 390:600 shape at every size checked.

### G2. The game engine: order, fuse, input, scoring

Mock: frames 03 to 07; the rounds and timing tables.

- Contexts: a tap during the order card does nothing; a page hidden mid-fuse pauses and shows "Paused.
  Tap to carry on."; Reduce Motion: same timings, cross-fades; two quick taps on a trap during one pop:
  the second is ignored (input closed during a pop).
- Neighbours: `tap-trap.best` is written once per finished game, only when better; a throwing or
  missing `localStorage` leaves the game working with no best line; nothing else is written.
- Done when: each page ends as dodged, got you or too slow by the rules in "Scoring"; a page with a pop
  and then the honest action ends as got you; sent counts every pop and redirect; the first pop on a
  page opens its own destination and later pops cycle the pool without repeating the one just shown;
  seconds runs from Start to page 8's verdict; a game of all timeouts reaches the end of page 8's
  result beat 54.06 s after Start, give or take one frame per step.

### G3. Pages 1, 2 and 7: the real button

Mock: frames 04 to 10, 25 to 27.

- Contexts: a finger that slides off "Download now" before lifting sends nothing; repeated taps on a
  fake close keep popping until the fuse ends; the small "Close ×" is hittable across a 44 tall area.
- Neighbours: n/a.
- Done when: on page 1 the fake × opens `prize-hub.example` as a pop and "Close ×" clears the ad; on
  page 2 "Download now" sends the page to `turbo-cleaner.example` after 250 ms and the small link shows
  the toast; on page 7 "close ad ×" opens `gift-card.example` and the big × clears the ad; each page's
  elements match `spec.json` positions within 1 canvas px.

### G4. Pages 3 and 8: nobody wins

Mock: frames 11 to 13, 28 to 30.

- Contexts: a first tap on the play button itself still opens the casino tab and does not start the
  film; no tap at all on page 3 ends too slow with nothing sent; on page 8 a touch on the sound button
  does not count as touching.
- Neighbours: n/a.
- Done when: page 3's first tap anywhere opens `lucky-spin.example`, the second tap on play starts the
  film, and the page ends got you; page 8 leaves for `device-check.example` at 1600 ms with no input,
  and at once on any other touch, with the matching caption; neither page can end dodged.

### G5. Pages 4, 5 and 6: the link, Back and the scroll

Mock: frames 14 to 24.

- Contexts: page 4 card pressed and slid off: no pop, card stays swapped; page 6 scrolled by wheel or
  keyboard on a desktop: same trap; page 6 scrolled by the jump: no trap.
- Neighbours: n/a.
- Done when: the status pill shows the card's address on press and `free-cruise.example/claim` in
  yellow 90 ms later; the page's own link opens the bread page and ends dodged; the bar's Back on page
  5 sends to `spin-palace.example`; "‹ All matches" slides to the list and ends dodged; a user scroll
  past 90 px on page 6 sends to `which-soup.example`; the jump lands 16 above the recipe card and ends
  dodged.

### G6. The pretend pages, pop tabs and redirects

Mock: frames 05, 06, 09, 12, 15, 18, 22, 26, 29.

- Contexts: Reduce Motion: pop and redirect cross-fade, loops still; sound off: silent, haptics still.
- Neighbours: n/a.
- Done when: each of the 8 destinations matches its frame within 1 canvas px and shows the pretend
  footer; the address shows the destination while it is on screen; a pop eats 1000 ms of fuse and adds
  one to the tab counter with the bump; a redirect shows the load bar for 300 ms and holds 900 ms.

### G7. The result beat

Mock: frames 07, 10, 13, 16, 19, 20, 23, 24, 27, 30.

- Contexts: a caption of two lines (pages 3, 4, 7) keeps every ring label above the panel; a tap before
  400 ms does nothing, after 400 ms skips; Reduce Motion: no shrink animation (it cuts to 0.78), no
  shake.
- Neighbours: n/a.
- Done when: the page shrinks to 0.78 at the top; got you and too slow show the scrim, both rings and
  their labels on the sides in the labels table; dodged shows no rings; the stamp sits on the panel's
  top edge in the verdict's colour; the beat lasts 1400, 2000 or 1600 ms.

### G8. The receipt card, results screen and sharing

Mock: frames 31, 32; `card-a.png` to `card-d.png`.

- Contexts: iPhone Safari (share with files), Android Chrome (share with files), an in-app browser with
  `navigator.share` but no files (share link, save hint), desktop Firefox with no share (copy link,
  toast), clipboard refused (selectable URL); a friend's score: the versus line and the card's
  "VS A FRIEND'S 4/8"; more than 5 addresses: "+k more"; best rank "Unredirectable" at 6.
- Neighbours: `tap-trap.best` updated before the screen shows; nothing else.
- Done when: the PNG is 1080 x 1350 and matches `card-a.png` drawn from the same result within 2 px of
  any edge; the image on screen is that PNG; the share sheet opens on the first tap with the file, text
  and link; the shared link opens the start screen with the ticket; Get Undirect opens the App Store
  link with `ct=web-game` (or the visit's source); the one line reads exactly "Undirect dodges all eight
  for you in Safari."

### G9. Sound and haptics

Mock: the sound and haptics tables.

- Contexts: iPhone silent switch on: no game sound; sound button off: no sound, haptics as before;
  Android: vibrate patterns; iPhone without the switch tick: nothing, no error; audio blocked before the
  Start tap: no error.
- Neighbours: `tap-trap.sound` written on each toggle; unreadable storage means sound on.
- Done when: each event in the event table plays its voice and haptic and nothing else plays; the owner
  has listened to every voice and felt each haptic on his phone (a session cannot).

### G10. Into the site

- Contexts: the page reached from the site, from a shared link with `?ref=game-share`, and from a post
  with its own `?ref=`; the store button's `ct` follows `store-source.js`.
- Neighbours: `campaigns.md` gains rows `web-game` and `game-share` in the same change.
- Done when: `/game/` and `/game/og.png` are served by the site's build (`web/deploy.sh check` passes);
  the head carries the meta in "Page meta"; no request leaves the page during play (network panel);
  with Undirect on for the site, a full game lists nothing in the extension's popup.

## What was checked, and what was not

Checked here: every screen was drawn from `spec.json` by `mock/draw.js` in headless WebKit and looked
at (32 phone frames, the tablet stage, four cards, the preview image, the loop plots); the plots show
value, speed and acceleration continuous across the seams of "pulse", "spark" and "spin"; the copy
was run through the house prose scanner (`ai-prose-scan.ts`), and the hits left are the scam pages'
own exclamation marks and the three real platforms; `mock/check.mjs` reports 0 values missing, and it
does flag values planted in `draw.js` that the spec lacks (a colour, a number, a line of copy).

Not checked: no sound was heard and no haptic felt (the parameters are written, the owner listens on
his phone); no motion was watched at speed (stills and plots only); nothing ran on a real iPhone or
Android phone, so these are open for the builder's device pass: Safari's toolbars against the 100dvh
stage, `navigator.share` with a file on iOS and Android, the iOS switch tick, canvas text with
`ui-monospace` in Safari, `text-wrap: balance`, and the page canvas at 0.713 on an iPhone SE, where the
smallest pretend-page text (11 px) draws at under 8 px. The check passes a number that the spec holds
for some other key; it proves no value is invented, not that each is the right key's.

## Open points for the owner

1. "Undirect dodges all eight for you in Safari." is true with the guard on for the site; for pages 5,
   6 and 8 it also needs Safari 26.2 or later (Navigation API). The site's own copy makes the same
   claim without the qualifier. Keep the line, or change it to "Undirect dodges these for you in
   Safari."
2. The board card says ten rounds; this design has eight (D1).
3. Every address ends in `.example`. It is safe (it can never be a real site) and reads a little nerdy;
   the alternative is invented names on real domain endings, which a real casino could one day own.
