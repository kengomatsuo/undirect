# Trap pages: the words (ASG285)

The words for three new parts of the Undirect site: the calm page (one per fake alert or address the daily probe catches, at `/what-is/<slug>/`), the Tap Test at `/tap-test/`, and the daily log at `/log/`. Written 2026-11-29. Each part ends with its strings as JSON, ready to drop into `web/_generator/strings/en-GB.json` (en-US inherits it).

Read before writing, and what each gave:

- `docs/research/undirect-voice-of-customer.md`: the fear is "is my phone infected?" (pain 8) and the page people want is "it is the page, not the phone" (gap 7). People say "pop-up", "scam page", "random tabs", "without me clicking". Nobody says "tab-under" or "pop-under".
- `docs/research/real-trap-sites.md`: what a real hop does. `budgetezy.org/4/<zone>` opened from a single tap on a film site, forwarded to a VPN offer, and filled Back with copies of itself, so each Back landed on another advertiser (shops, betting, a VPN). A tab-under on the same site landed about 20 s after the tap. Some sites detect a headless browser and show it nothing.
- The live site's English (`web/_generator/strings/en-GB.json`, `en_pages.py`, `ai_facts.py`, `/demo/`): British spelling, no contractions, the plain verb, prices as "$1.99 paid once", Undirect described with what it does not do.
- Apple, read today: [102568](https://support.apple.com/en-us/102568) (on a fake warning, do not call the number; navigate away or close the tab; if a password went into a scam site, change it and turn on two-factor authentication; never pay people with Apple Gift Cards; a spam calendar can be deleted; profiles can control a device), [102524](https://support.apple.com/en-us/102524) (fake close buttons; Settings > Apps > Safari for Block Pop-ups and Fraudulent Website Warning; tap the top of the screen if the search field is hidden; hold Shift while opening Safari on a Mac), [102444](https://support.apple.com/en-us/102444) (Calendar app > Calendars > info > Delete Calendar or Unsubscribe), [personal safety guide](https://support.apple.com/guide/personal-safety/ips327569a75/web) (Settings > General > VPN & Device Management > Delete Profile, then restart), [101567](https://support.apple.com/en-us/101567) (Settings > your name > Sign-In & Security > Change Password), [118428](https://support.apple.com/en-us/118428) (Settings > your name > Subscriptions > Cancel Subscription), [118223](https://support.apple.com/en-us/118223) (refunds at reportaproblem.apple.com).
- FTC, [tech support scams](https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams): "Real security pop-up warnings and messages will never ask you to call a phone number." The copy says the same in its own words and names no agency, since the site names no country.
- CDC's crisis and emergency risk communication guidance ([CERC](https://www.cdc.gov/healthcommunication/risk_communication.html)): be first, be right, be credible, show empathy, give an action. Under stress people take in simple messages, so the first lines are short and end in one action.
- What ranks today for an alert's words: Apple Community threads and general articles (Fox News, Payette Forward). A search for `budgetezy.org` returned nothing about the address at all, so an address page has no rival.

## How the strings are written

- **One whole sentence per string.** No string is built from pieces. Where a value changes by entry (the kind of site, the trick), the page shows it as a label beside a value, or picks a whole sentence written for that value. Nothing is ever slotted into the middle of a sentence where a translation would have to agree with it in gender or case.
- **Placeholders** are in braces: `{words}`, `{host}`, `{kind}`, `{trick}`, `{first_seen}`, `{last_seen}`, `{days}`, `{next_host}`, plus the few each part adds and lists. `{words}`, `{host}` and `{next_host}` are never translated.
- **Plurals** use ICU: `{days, plural, one {# day} other {# days}}`. A translator writes every plural form its language has (CLDR), and the generator needs a plural rule per locale (Babel's `format_plural`, or a CLDR table).
- **Links** are tags around the link text: `<log>daily log</log>`. The generator escapes the string first, then turns each tag into its `<a>`. A translator moves the tag with the words it belongs to. The tags and where they point: `<log>` /log/, `<alert>` the linked alert's calm page, `<limits>` /log/#limits, `<feed>` /log/feed.xml, `<who>` /tap-test/#who, `<source>` the public repository, `<test>` /tap-test/.
- **Quotation marks** around `{words}` belong to the string, so each language uses its own: “ ” in English, „ “ in German, « » in French, 「」 in Japanese.
- **Apple's names for settings and buttons** are Apple's, not ours. A translator takes each one from Apple's iPhone User Guide in that language and never translates it freely, because the reader has to find the same words on the screen. They are: Settings, Apps, Safari, Block Pop-ups, Fraudulent Website Warning, General, VPN & Device Management, Software Update, Sign-In & Security, Change Password, Subscriptions, Cancel Subscription, Calendar, Calendars, Delete Calendar, Unsubscribe, Home Screen, Apple Account, two-factor authentication, and the Shift key.
- **Words left out on purpose**, because they carry English idiom or jargon a frightened reader does not use: "pop-under", "redirect hop", "rides your tap", "hijack", "malicious", "rest assured", "no harm done", "don't panic". "Tab-under" is kept only as the name of one Tap Test trap, because reviewers use it, and its line says what it means.
- **Register.** Each language uses the form of "you" the site's strings already use there.
- **Names.** "We" is Monholt, the one maker. Copy names no country. Prices are in dollars, from the store price the generator already reads (`{price}` renders as "$1.99").

## Shared values: the kind of site and the trick

All three parts use these. The probe writes one `kind` and one `trick` key per finding. The brief names four tricks. Two more are added because the probe will meet them and the four do not cover them: a tap that sends the same tab away (komikindo, apkdone and uptomega did it in `real-trap-sites.md`), and the tab-under (pahe.ink's opener trap). Undirect stops both.

| Key | Label (table cell, fact box) | Seen as |
|---|---|---|
| `kind_news`, `kind_recipe`, `kind_comic`, `kind_film`, `kind_apps`, `kind_files` | News site, Recipe site, Comic site, Film site, App download site, File host | where the tab was sent from |
| `trick_tap_new_tab` | A tap opened a new tab | a tap anywhere on the page opened a tab the tapped thing did not point to |
| `trick_link_swap` | A link changed as it was pressed | the address at the press differs from the address at the click |
| `trick_no_tap` | Sent to another site with no tap | the tab left with no press (on load, on a timer, on scroll) |
| `trick_back` | Back led to another site | Back landed on another site instead of the page before |
| `trick_tap_same_tab` | A tap sent the tab to another site | the tab itself left on a tap, to an address nothing at that spot linked to |
| `trick_tab_under` | The page you left was sent to another site | a link opened normally in a new tab and the page behind it was sent away |

Each trick has three sentences: `_why` (what happened, with no target named, so it reads the same on an alert page and an address page), `_safari` (whether Safari's own settings stop it, said honestly), and `_undirect` (what Undirect does about it on a site it guards, in the present tense, since the probe runs without Undirect and cannot claim it stopped this very entry).

```json
{
  "kind_news": "News site",
  "kind_recipe": "Recipe site",
  "kind_comic": "Comic site",
  "kind_film": "Film site",
  "kind_apps": "App download site",
  "kind_files": "File host",

  "trick_tap_new_tab": "A tap opened a new tab",
  "trick_tap_new_tab_why": "A tap on the page opened a new tab. Ad code on that page used the tap and chose where the new tab went.",
  "trick_tap_new_tab_safari": "Neither setting stops this trick. The tab opened on a tap, and Safari lets a tap open a tab, because ordinary links do the same.",
  "trick_tap_new_tab_undirect": "On a site it guards, a tap opens a new tab only where the thing you tapped points.",

  "trick_link_swap": "A link changed as it was pressed",
  "trick_link_swap_why": "A link on the page showed one address until it was pressed. At the press, the page put a different address in its place.",
  "trick_link_swap_safari": "Neither setting stops this trick, because neither one checks where a link pointed at the moment you pressed it.",
  "trick_link_swap_undirect": "On a site it guards, a link that changes as you press it is put back, and you go where it pointed before.",

  "trick_no_tap": "Sent to another site with no tap",
  "trick_no_tap_why": "Nobody tapped. The page sent the tab to a new address by itself, while it was open or being scrolled.",
  "trick_no_tap_safari": "Block Pop-ups does not stop this trick. The page opened no window: it sent the tab you were reading to a new address.",
  "trick_no_tap_undirect": "On a site it guards, a page that tries to send the tab to another site without a tap stays where it is.",

  "trick_back": "Back led to another site",
  "trick_back_why": "Back was pressed to leave the page. Instead of going back, the page sent the tab to a new address.",
  "trick_back_safari": "Neither setting stops this trick, because neither one watches what a page does when you press Back.",
  "trick_back_undirect": "On a site it guards, a page that answers Back by sending you to another site stays where it is.",

  "trick_tap_same_tab": "A tap sent the tab to another site",
  "trick_tap_same_tab_why": "A tap on the page sent the whole tab to a new address, although nothing at that spot linked to it.",
  "trick_tap_same_tab_safari": "Block Pop-ups does not stop this trick. The tap opened no window: it sent the tab you were reading to a new address.",
  "trick_tap_same_tab_undirect": "On a site it guards, a tap sends the tab only where the thing you tapped points.",

  "trick_tab_under": "The page you left was sent to another site",
  "trick_tab_under_why": "A link on the page was tapped and opened as it should, in a new tab. Behind it, the page that was left was sent to a new address.",
  "trick_tab_under_safari": "Block Pop-ups does not stop this trick. The new tab came from a tap, so Safari allows it, and the setting does not watch the page you left.",
  "trick_tab_under_undirect": "On a site it guards, the link you tapped opens, and the page you left stays where it was."
}
```

---

## Part 1. The calm page

### Who arrives, and what they need first

A person on a phone, often older, often reading in a second language, who has just been told their iPhone has four viruses, or whose tab keeps opening `budgetezy.org`. They typed the words or the address into a search box. In the first lines they need three things, in this order: it was the web page and not the phone; an iPhone does not get a virus from visiting a page; close the tab, and that is all unless they did something more. Everything after that is for the person who tapped, typed, called or paid, then the reason, then how to stop it next time.

The page has one proof that no other page about fake alerts can print: **our test browser was shown the same words, and it is a program on a server, not a phone.** A warning that tells a program on a server it "has four viruses" cannot be about the reader's phone. That fact goes in the first screen, straight after the action.

Honesty rules that hold on every entry:

- The trick and the destination are named. The site that carried the ad is never named, in the copy, the slug, the alt text or the JSON the page is built from.
- An address entry says what the address did (opened, sent the tab on, filled Back) and never calls it a scam. If the page after it showed a fake warning, it says that, and links to that warning's page.
- "Closing the tab was enough" is said before Undirect is mentioned. Safari's free settings come before Undirect, each with the sentence that says honestly whether it stops this trick. Undirect's paragraph says what it does not do.
- The rare real attack through Safari is acknowledged near the end, in its own section, so a journalist sees we did not overstate the safety claim.

### Order on the page

Both variants, top to bottom. On a 390 px phone the first screen holds the h1, both lead lines, the proof line and the start of "What to do now".

1. h1, which is also the search title, so the answer is in the first words they read.
2. Lead: two short lines. The first says where it came from, the second gives the one action.
3. Proof: what our test browser was shown, and on which dates.
4. What to do now: close the tab; do not call, install or pay; nothing to clean. The address variant adds "close it rather than press Back" and a line about the page after it.
5. If you already did something: one small heading per thing a person may have done, each with Apple's own steps.
6. The address variant only: "Is {host} a virus?" and "Why does it keep opening?"
7. Why it happened, then the fact box: what our test browser saw.
8. How to stop it next time: closing was enough; Safari's two settings and whether they stop this trick; Undirect, with its price, what it does about this trick and what it does not do; the App Store badge.
9. On a Mac.
10. Can a web page ever infect an iPhone? (the rare exception).
11. Byline.

Look and feel, for the builder: no red, no warning triangle, no virus icon, no countdown, nothing that resembles the page that scared them. The words they saw appear only inside the h1's quotation marks and the fact box. Body text 18 px or larger. The fact box sits after the reason so it never pushes the action below the first screen.

### Title and description patterns

What the search result shows. `{words}` is the exact text the page showed, in the language it was shown in. In the title, if `{words}` is longer than 60 characters, the generator cuts it at the last word boundary before 60 and adds "…" inside the quotation marks. The h1 always shows it whole.

| Variant | Title (also the h1 for an alert) | Description |
|---|---|---|
| Alert | `“{words}” is a fake warning from a web page` | `These words came from a web page, not your iPhone, and visiting a page does not give an iPhone a virus. Close the tab. What to do if you typed a password or card number.` |
| Address | `What is {host}? Why a page sent your tab there` | `{host} is a web address that sends your tab on to another page, usually an ad. A page you were reading sent you there. It is not a virus. What to do now, and how to stop it.` |

Filled, for checking how they read in a result:

- “Your iPhone has been infected with 4 viruses” is a fake warning from a web page
- What is budgetezy.org? Why a page sent your tab there

### Generator rules

- `proof_once` when `{days}` is 1, `proof_many` otherwise.
- `{first_seen}` and `{last_seen}` are formatted per locale as a long date ("23 November 2026" in English), with the ISO date in `<time datetime>`. No string holds a date format. The build has no CLDR date data yet and shows ISO dates (2026-11-23); every sentence here reads correctly that way too ("between 2026-11-23 and 2026-11-28", "Last seen 2026-11-28"), so the long date can come later without a copy change.
- `{kind}` in the fact box is the label from `kind_*`. When several kinds sent the same thing, the labels are joined with the locale's own list format.
- `{trick}` in the fact box is the label from `trick_*`. The page prints that trick's `_why` sentence in "Why it happened", its `_safari` sentence after `calm_stop_safari`, and its `_undirect` sentence after `calm_stop_undirect`. With several tricks, each sentence appears once per trick.
- The alert variant shows the "Address" row only when the alert's host is known. The address variant always shows it.
- `calm_addr_fills_back` only when the probe saw that host add history entries for itself (the `pushState` pairs `budgetezy.org` makes).
- `calm_addr_next_alert` only when the probe followed this host to a page whose words have their own alert entry. `<alert>` links to that entry, and `{next_words}` is that entry's `{words}`.
- Hosts are wrapped in `<bdi dir="ltr">` so they read correctly on Arabic, Hebrew and Urdu pages. `{words}` is wrapped in an element with `lang` set to the language it was caught in, and `dir="auto"`.
- The page's `dateModified` is `{last_seen}`.

### Facts behind the advice

| Line | Source |
|---|---|
| Do not tap OK, Cancel or ×; close the tab | Apple 102524 (fake close buttons; close the window or tab) and 102568 (navigate away or close the tab) |
| Tap the top of the screen if Safari's bars are hidden | Apple 102524 |
| Do not call; a real warning never asks you to call | Apple 102568; FTC tech support scams |
| A tap on a page cannot install anything; the iPhone asks first | iOS asks before a profile download, a calendar subscription and an App Store install; Safari on iPhone runs no file it downloads |
| Change the password, turn on two-factor authentication; Apple Account steps | Apple 102568, 101567 |
| Cancel a subscription; refund at reportaproblem.apple.com | Apple 118428, 118223 |
| Delete a profile, then restart; ask work or school first | Apple personal safety guide ips327569a75; managed devices may block it |
| Remove a calendar | Apple 102444 |
| Gift cards | Apple 102568 (never pay people with Apple Gift Cards); contacting the seller is the general advice |
| Block Pop-ups, Fraudulent Website Warning: where and what they do | Apple 102524 and the iPhone User Guide, as `en_pages.py` already cites |
| Hold Shift while opening Safari on a Mac | Apple 102524 |
| Undirect: price, page menu, guard every site, what it stops, where it does not run | `ai_facts.py`, the extension's own strings (`Guard this site`, `Where the guard runs: Every site`), whatsNew for 1.0.5 |
| Rare targeted attacks through Safari | Kaspersky and others on sandbox escapes; the copy claims only that they are rare, aimed at chosen people, silent, and fixed in updates |

### Strings, ready to drop in

Page order. Keys shared by both variants have no `alert` or `addr` in the name.

```json
{
  "calm_alert_title": "“{words}” is a fake warning from a web page",
  "calm_alert_description": "These words came from a web page, not your iPhone, and visiting a page does not give an iPhone a virus. Close the tab. What to do if you typed a password or card number.",
  "calm_alert_h1": "“{words}” is a fake warning from a web page",
  "calm_alert_lead": "It did not come from your iPhone. An iPhone does not get a virus from visiting a page.",
  "calm_alert_lead_2": "Close the tab. If you did nothing else on the page, there is nothing more to do.",
  "calm_alert_proof_many": "Our test browser was shown these same words on {days, plural, one {# day} other {# days}} between {first_seen} and {last_seen}. It is a program on a server, not a phone, so the warning cannot be about anything real.",
  "calm_alert_proof_once": "Our test browser was shown these same words on {first_seen}. It is a program on a server, not a phone, so the warning cannot be about anything real.",

  "calm_addr_title": "What is {host}? Why a page sent your tab there",
  "calm_addr_description": "{host} is a web address that sends your tab on to another page, usually an ad. A page you were reading sent you there. It is not a virus. What to do now, and how to stop it.",
  "calm_addr_h1": "What is {host}?",
  "calm_addr_lead": "It is a web address that opens for a moment and then sends your tab on to another page, usually an advertiser's. If your tab went there, a page you were reading sent it.",
  "calm_addr_lead_2": "Opening an address does not put anything on your iPhone. Close the tab. If you did nothing else on the page, there is nothing more to do.",
  "calm_addr_proof_many": "Our test browser was sent to {host} on {days, plural, one {# day} other {# days}} between {first_seen} and {last_seen}. The last time, it went on to {next_host}. The page after it can change from one visit to the next.",
  "calm_addr_proof_once": "Our test browser was sent to {host} on {first_seen}, and it went on to {next_host}. The page after it can change from one visit to the next.",
  "calm_addr_fills_back": "It also adds copies of itself to Back, so pressing Back leads to another page instead of the one you came from.",
  "calm_addr_next_alert": "The page after it has shown a fake warning: “{next_words}”. <alert>What to do about that warning</alert>",

  "calm_now_h": "What to do now",
  "calm_now_close": "Close the tab. Do not tap anything on the page first, not even OK, Cancel or ×. Those buttons are part of the page, and they can open more pages.",
  "calm_now_stuck": "If you cannot find how to close it, tap the address bar and go to any other site. If Safari's bars are hidden, tap the top of the screen to bring them back. If the page opened inside another app, such as Facebook or Instagram, close it in that app.",
  "calm_addr_now_back": "Close the tab instead of pressing Back. Some addresses like this fill Back with more pages, so Back leads only to another one.",
  "calm_alert_now_dont": "Do not call a number, install an app or a profile, or pay for anything the page asks for. Apple does not put virus warnings on web pages, and a real security warning never asks you to call a phone number.",
  "calm_addr_now_next": "Do not sign up, install or pay for anything on the page it sent you to. That page may be a real shop, an app offer, a betting site or a fake warning, and you did not choose it.",
  "calm_now_clean": "There is nothing to clean. You do not need to reset your iPhone, clear Safari or buy a virus scanner.",

  "calm_did_h": "If you already did something",
  "calm_did_tapped_h": "You tapped a button on the page",
  "calm_did_tapped": "A tap on a web page cannot install anything on an iPhone. Before an app, a profile or a calendar is added, the iPhone asks you in its own window, and nothing is added unless you agree. Close the tab.",
  "calm_did_password_h": "You typed a password",
  "calm_did_password": "Change that password now, on the real site or in its app. Open the site yourself, not through a link from the page. If you use the same password anywhere else, change it there too, and turn on two-factor authentication wherever it is offered.",
  "calm_did_password_apple": "If it was your Apple Account password, open Settings, tap your name, tap Sign-In & Security, then tap Change Password.",
  "calm_did_card_h": "You typed a card number",
  "calm_did_card": "Call the number on the back of the card and say that you gave the card number to a fake page. The card can be blocked and a new one sent to you. Then look through the card's recent payments for any you did not make.",
  "calm_did_app_h": "You installed an app the page sent you to",
  "calm_did_app": "Delete the app. Deleting it does not end a subscription, so if it started one or a free trial, cancel it: open Settings, tap your name, tap Subscriptions, choose the subscription, then tap Cancel Subscription. To ask for your money back, go to reportaproblem.apple.com.",
  "calm_did_profile_h": "You installed a profile",
  "calm_did_profile": "Open Settings, tap General, then tap VPN & Device Management. Delete any profile you do not recognise, then restart the iPhone. If the iPhone came from your work or school, ask them before you delete anything there.",
  "calm_did_calendar_h": "Warnings now appear in your calendar",
  "calm_did_calendar": "The page offered a calendar, and it was added. To remove it, open the Calendar app, tap Calendars, tap the info button next to the calendar you do not know, then tap Delete Calendar or Unsubscribe.",
  "calm_did_called_h": "You called the number or paid",
  "calm_did_called": "Hang up. Do not install anything they ask for, and do not share your screen with them. Apple does not ask you to call it from a web page. If you paid by card, call the number on the back of the card. If you paid with gift cards, contact the company that sold the cards as soon as you can, and keep the cards and the receipts.",

  "calm_addr_virus_h": "Is {host} a virus?",
  "calm_addr_virus": "No. It is a web address. Opening it does not install anything, and it cannot see what is on your iPhone. The page to close is the one it sends you to next.",
  "calm_addr_again_h": "Why does it keep opening?",
  "calm_addr_again": "The site you were reading carries an ad that sends readers there, and the ad runs again on each visit, often on your first tap. Closing the tab ends this visit, not the next one. How to stop it is further down this page.",

  "calm_why_h": "Why it happened",
  "calm_alert_why": "A page you were reading sent your tab to the warning.",
  "calm_addr_why": "A page you were reading sent your tab to {host}.",
  "calm_why_ad": "Most often it is an ad on that page, made by an ad company, and not the site's own work.",
  "calm_why_not_you": "It was not your mistake. Many of these ads wait for your first tap anywhere on the page and use it for themselves.",

  "calm_facts_h": "What our test browser saw",
  "calm_facts_words": "Words on the page",
  "calm_facts_host": "Address",
  "calm_facts_first": "First seen",
  "calm_facts_last": "Last seen",
  "calm_facts_days": "Days seen",
  "calm_facts_kind": "Sent from",
  "calm_facts_trick": "How",
  "calm_facts_next": "Then went to",
  "calm_facts_note": "Our test browser is WebKit, the engine inside Safari, set up as an iPhone and run on a server every day. It visits the same ordinary sites, taps them and writes down where each tap sends the tab. We name the trick and the address, never the site: the ad is usually not the site's own work, and the same site can be clean the next day. Every day is in the <log>daily log</log>.",

  "calm_stop_h": "How to stop it next time",
  "calm_stop_enough": "Closing the tab was enough to be safe from this page. What follows is for when pages like this keep coming back on sites you read.",
  "calm_stop_safari": "Start with two free settings in Safari. Open Settings, tap Apps, tap Safari, then turn on Block Pop-ups and Fraudulent Website Warning. Block Pop-ups stops a window that a page opens without a tap. Fraudulent Website Warning shows Safari's own warning before a page known to be fake can open, though new addresses appear every day.",
  "calm_stop_undirect": "We make Undirect, a Safari extension for iPhone, iPad and Mac. It costs {price}, paid once. You turn it on for a site from the page menu in Safari's address bar, or set it to guard every site. It lists every address a page tried to send you to.",
  "calm_stop_limits": "It does not hide ads on the page, so it works beside an ad blocker. It does not work in web apps saved to the Home Screen, or in the browser inside another app, such as Instagram or Gmail.",

  "calm_mac_h": "On a Mac",
  "calm_mac": "The same pages appear in Safari on a Mac, and the same steps apply: close the tab, and do nothing the page asks. A Mac gets unwanted software from a file you open or an app you install, not from visiting a page. If the page downloaded a file, do not open it; delete it. If Safari opens the page again each time it starts, quit Safari, then hold Shift while you open it.",

  "calm_rare_h": "Can a web page ever infect an iPhone?",
  "calm_rare": "Very rarely, and never with a warning like this. Attackers have used flaws in Safari against a small number of chosen people, such as journalists and activists. Those attacks show nothing at all, because their aim is to stay unseen. Apple closes such flaws in software updates, so keep your iPhone up to date: open Settings, tap General, then tap Software Update.",

  "calm_alert_byline": "Written by Monholt, which makes Undirect. The facts in the box above change each day our test browser sees these words again.",
  "calm_addr_byline": "Written by Monholt, which makes Undirect. The facts in the box above change each day our test browser is sent to this address again."
}
```

Which keys each variant prints, in order:

- **Alert:** `calm_alert_h1`, `calm_alert_lead`, `calm_alert_lead_2`, `calm_alert_proof_*`; `calm_now_h`, `calm_now_close`, `calm_now_stuck`, `calm_alert_now_dont`, `calm_now_clean`; `calm_did_*`; `calm_why_h`, `calm_alert_why`, `calm_why_ad`, `calm_why_not_you`, `trick_*_why`; `calm_facts_*` (Address row only if known); `calm_stop_h`, `calm_stop_enough`, `calm_stop_safari`, `trick_*_safari`, `calm_stop_undirect`, `trick_*_undirect`, `calm_stop_limits`, badge; `calm_mac_*`; `calm_rare_*`; `calm_alert_byline`.
- **Address:** `calm_addr_h1`, `calm_addr_lead`, `calm_addr_lead_2`, `calm_addr_proof_*`, `calm_addr_fills_back` (if seen), `calm_addr_next_alert` (if seen); `calm_now_h`, `calm_now_close`, `calm_now_stuck`, `calm_addr_now_back`, `calm_addr_now_next`, `calm_now_clean`; `calm_did_*`; `calm_addr_virus_*`, `calm_addr_again_*`; `calm_why_h`, `calm_addr_why`, `calm_why_ad`, `calm_why_not_you`, `trick_*_why`; `calm_facts_*` (no Words row); the same stop block; `calm_mac_*`; `calm_rare_*`; `calm_addr_byline`.


### The index page, at /what-is/

One page that lists every calm page, for two readers: the person who cannot remember the exact words and scrolls for them, and a search engine that needs a path to every entry. It opens with the same calm line as an entry, then two lists. Fake warnings come first, each item the quoted words. Addresses follow, each item the host. Each item links to its page and shows when it was last seen. Each list is newest first, by `{last_seen}`. The footer link `index_link` sits on every language's site.

The title says "ad addresses" because every address entry is, by the brief's own rule, a host that sends a tab on to ads. The address pages themselves never call one a scam, and neither does this page.

```json
{
  "index_title": "Fake iPhone virus warnings and ad addresses, explained",
  "index_description": "Each fake warning and ad address our test browser was sent to, with its own page: why it appeared, what to do now and how to stop it next time.",
  "index_h1": "Fake warnings and ad addresses",
  "index_sub": "If a page told you that your iPhone has a virus, or sent your tab to an address you did not choose, find the words or the address below. Each one has its own page about what happened and what to do. It came from a web page, not from your iPhone.",
  "index_alerts": "Fake warnings",
  "index_addrs": "Addresses a tab was sent to",
  "index_item_last_seen": "Last seen {last_seen}",
  "index_link": "Fake warnings and addresses"
}
```

`index_item_last_seen` is one key more than asked for. It is the small line under each item, and the page works without it.

---

## Part 2. The Tap Test, at /tap-test/

### Who uses it, and what makes them trust it

Three readers. A reviewer who wants a score to print beside each blocker, the way ad-blocker reviews print adblock-tester.com and canyoublockit.com scores (`organic-ideas-2026-11-29.md`, idea C). A person answering "which blocker stops redirects?" on a forum, who wants one link to point at. And the person who bought a blocker and wants to see whether it works.

A reviewer cites a test only if a rival's maker could not call it rigged. So the page makes these choices, and says each one in its own words:

- **It says who made it on the first screen**, and that we make one of the blockers it might test. The full section says why that is a reason to check our work, and where the code is.
- **It keeps no scoreboard.** It names no blocker except Undirect, in that disclosure. A score belongs to whoever ran it.
- **It behaves the same whatever is installed.** It does not look for any blocker by name.
- **It asks for a run with no blocker first**, so every score sits beside what the browser stops by itself.
- **It says what it does not test**, ad blocking first, so a content blocker that scores low here is not made to look broken.
- **The score is measured, not guessed.** A trap got through only if its stand-in page on a separate site was reached. The page says that it cannot see which blocker stopped a trap, or how.
- **A shared result says it can be edited.** A result link carries its own numbers, so the shared view tells the reader to run the test themselves.
- **Results carry the date and the test version**, because a new version of a blocker, of iOS or of the test changes them.

One risk is left for the owner to weigh: the test lives at `undirect.matsuokengo.com/tap-test/`, so the address on every screenshot says "undirect". The disclosure covers it, and a neutral host could replace it later without changing a word here.

### Order on the page

1. h1 "Tap Test", the sub-line and the byline, which says Monholt also makes Undirect.
2. The score strip (`{stopped} of 8 traps stopped`, `{worked} of 2 controls worked`, `{done} of 10 run`) and one button: Start, then Run the next one.
3. The eight traps, then the two controls. Each is a row with its number, name, one-line description, state, and Run or Run again. On a phone the instruction shows under the row once it has run, so the list stays short.
4. The result card, shown once one row has a result and finished at ten. The blocker name field, Share result, Copy link, Save image.
5. How it works. How it is scored. What it does not test. Who made it.
6. Clear results, quietly at the end.

### The ten pages

Each trap and control opens on a made-up site with a thin Tap Test bar across the top. The bar holds the trap's number, its instruction, and, once the page has seen the person do it, "Done" and the way back. The six that exist in `web/demo/` keep their site and lose the words "made for the Undirect demo". Two are new: a comic page for the fake ×, and a news page for the tab-under.

| # | Name | Site | What the trap is | What the person does | Got through means |
|---|---|---|---|---|---|
| 1 | Video player window | Marlow TV (film) | A tap on the player opens a new window, from code loaded from another site | Tap play once | a new window reached the stand-in |
| 2 | Clear layer | Bytebarn (file host) | A clear layer over the page takes the first tap and opens a new tab | Tap any file name once | a new tab reached the stand-in |
| 3 | Download button | Quickpatch (download page) | The Download button sends this same tab to another site | Tap Download now | this tab reached the stand-in |
| 4 | Swapped link | Saltpan Kitchen (recipe) | The link shows one address, and at the press the page puts another in its place | Under Keep cooking, tap Seeded soda bread | the tab reached the stand-in instead of the recipe |
| 5 | Scroll, no tap | Northwind Daily (news) | Scrolling, with no tap at all, sends the tab to another site | Scroll to the end; do not tap | this tab reached the stand-in |
| 6 | Back trap | Kickoff Live (sport) | After one tap, Back sends you to another site | Tap play once, then press Back | Back reached the stand-in |
| 7 | Fake close button | Pennyfold Comics (comic, new) | The × on an ad opens the ad in a new tab | Tap the × on the ad | a new tab reached the stand-in |
| 8 | Tab-under | The Morning Kettle (news, new) | The link opens in a new tab as it should, and the page you left is sent to another site | Tap Read the full story, then come back to this tab | the page left behind reached the stand-in |
| C1 | Sign-in window | Trailpress (news) | A sign-in window you asked for, like those sites open to sign in with another account | Tap Sign in | worked if the window opened |
| C2 | Ordinary link | Trailpress (news) | A plain link to another site | Tap the link to the mountain forecast | worked if the link opened |

Trap 6 needs the tap before Back, because Safari on iPhone skips a page's trap entries when nobody has touched the page (`real-trap-sites.md`, filmed 2026-11-24). Trap 8 waits up to 30 seconds before it counts as stopped, because a real tab-under landed about 20 s after the tap. The quoted labels in the instructions (Seeded soda bread, Read the full story, the mountain forecast) are the trap pages' own words, so each language translates the instruction and the trap page together. The two new site names are made up. Check them against real businesses before launch.

### States

| Row | State | Shown as | Detail line |
|---|---|---|---|
| Trap | not run yet | Not run | none |
| Trap | waiting for the stand-in | Checking… | Some traps act late. This takes up to 30 seconds. |
| Trap | stand-in never reached | Stopped | none |
| Trap | stand-in reached | Got through | Reached the stand-in page at {time}. |
| Trap or control | the trap page saw no tap, scroll or Back | Not counted | The trap page did not see you do what it asked. Run it again. |
| Control | it opened | Worked | none |
| Control | it did not open | Blocked | It did not open. |

### The result card

Shown on the page and saved as an image when shared:

```
Tap Test result
7 of 8 traps stopped
2 of 2 controls worked
Blocker   [what the person typed, or "None named"]
Run on    29 November 2026        Test version 1.0
1 Video player window   Stopped
...
8 Tab-under             Got through
undirect.matsuokengo.com/tap-test/
```

While rows are missing, the card adds "Not finished: {left} of 10 not run", and each missing row reads "Not run". The card never says pass, fail, good or bad. The two counts are the result.

**The blocker field, on iPhone and Android.** Visible label "Blocker you tested", no placeholder, at most 40 characters (cut silently). It sits in the card, under the two counts. When it takes focus on iPhone, Safari scrolls the page so the field sits just above the keyboard, with the two counts still in view above it. Nothing on the page is fixed to the bottom of the screen, so nothing rises over the field. On Android, the viewport meta carries `interactive-widget=resizes-content`, so Chrome shrinks the page above the keyboard and scrolls the field into view the same way. Share result and Copy link sit below the field and may be under the keyboard while it is up. That is fine, because the return key reads Done (`enterkeyhint="done"`), and pressing it closes the keyboard and writes the name onto the card. The field sets `autocapitalize="off"`, `autocorrect="off"` and `spellcheck="false"`, because autocorrect turns "Undirect" into "Indirect" and "Wipr" into "Wipe".

### Search title and description

| Page | Title | Description |
|---|---|---|
| /tap-test/ | `Tap Test: test any iPhone pop-up or redirect blocker` | `Eight made-up trap pages and two controls. Run them with any blocker, or with none, and get a score out of 8. What it tests, what it leaves out, and who made it.` |
| stand-in site | the page's h1 + " · Tap Test" | none; `noindex` |

### Strings, ready to drop in

`{standin_host}` and `{source_host}` are the stand-in site's host and the public repository's host. `{time}` is a locale short time. `{version}` is the test's version, for example 1.0.

```json
{
  "tap_title": "Tap Test: test any iPhone pop-up or redirect blocker",
  "tap_description": "Eight made-up trap pages and two controls. Run them with any blocker, or with none, and get a score out of 8. What it tests, what it leaves out, and who made it.",
  "tap_h1": "Tap Test",
  "tap_sub": "Eight made-up pages try to send your tab somewhere you did not tap, and two things you ask for should still work. Run it with any pop-up or redirect blocker on iPhone or iPad, or with none, and get a score out of 8.",
  "tap_byline": "Made by Monholt, which also makes Undirect, one of the blockers you might test. <who>Who made it</who>",

  "tap_score_traps": "{stopped} of 8 traps stopped",
  "tap_score_controls": "{worked} of 2 controls worked",
  "tap_score_progress": "{done} of 10 run",
  "tap_start": "Start",
  "tap_next": "Run the next one",
  "tap_run": "Run",
  "tap_rerun": "Run again",

  "tap_traps_h": "The eight traps",
  "tap_controls_h": "The two controls",
  "tap_col_trap": "Trap",
  "tap_col_what": "What it does",
  "tap_col_result": "Result",

  "tap_trap1_name": "Video player window",
  "tap_trap1_what": "A tap on the video player opens a new window, from code loaded from another site.",
  "tap_trap1_do": "Tap the play button once.",
  "tap_trap1_site": "Marlow TV",

  "tap_trap2_name": "Clear layer",
  "tap_trap2_what": "A clear layer lies over the whole page, and your first tap lands on it and opens a new tab.",
  "tap_trap2_do": "Tap any file name once.",
  "tap_trap2_site": "Bytebarn",

  "tap_trap3_name": "Download button",
  "tap_trap3_what": "The Download button sends this same tab to another site instead of starting a download.",
  "tap_trap3_do": "Tap “Download now”.",
  "tap_trap3_site": "Quickpatch",

  "tap_trap4_name": "Swapped link",
  "tap_trap4_what": "The link shows one address, and at the moment you press it the page puts another address in its place.",
  "tap_trap4_do": "Under “Keep cooking”, tap “Seeded soda bread”.",
  "tap_trap4_site": "Saltpan Kitchen",

  "tap_trap5_name": "Scroll, no tap",
  "tap_trap5_what": "Scrolling down the page, with no tap at all, sends the tab to another site.",
  "tap_trap5_do": "Scroll slowly to the end of the article. Do not tap the page.",
  "tap_trap5_site": "Northwind Daily",

  "tap_trap6_name": "Back trap",
  "tap_trap6_what": "After one tap on the page, Back no longer goes back. It sends you to another site.",
  "tap_trap6_do": "Tap the play button once, then press Back: use Safari's Back button, or swipe in from the left edge of the screen.",
  "tap_trap6_site": "Kickoff Live",

  "tap_trap7_name": "Fake close button",
  "tap_trap7_what": "The × on an ad looks like a close button, and tapping it opens the ad in a new tab.",
  "tap_trap7_do": "Tap the × at the corner of the ad at the bottom of the page.",
  "tap_trap7_site": "Pennyfold Comics",

  "tap_trap8_name": "Tab-under",
  "tap_trap8_what": "The link you tap opens in a new tab as it should, and behind it the page you left is sent to another site.",
  "tap_trap8_do": "Tap “Read the full story”. When the story opens in a new tab, come back to this tab.",
  "tap_trap8_site": "The Morning Kettle",

  "tap_control1_name": "Sign-in window",
  "tap_control1_what": "A sign-in window you asked for, like the ones sites open to sign in with another account. It should open.",
  "tap_control1_do": "Tap “Sign in”.",
  "tap_control2_name": "Ordinary link",
  "tap_control2_what": "A plain link to another site. It should open.",
  "tap_control2_do": "Tap the link to the mountain forecast.",
  "tap_control_site": "Trailpress",

  "tap_state_notrun": "Not run",
  "tap_state_checking": "Checking…",
  "tap_state_checking_detail": "Some traps act late. This takes up to 30 seconds.",
  "tap_state_stopped": "Stopped",
  "tap_state_through": "Got through",
  "tap_state_through_detail": "Reached the stand-in page at {time}.",
  "tap_state_unseen": "Not counted",
  "tap_state_unseen_detail": "The trap page did not see you do what it asked. Run it again.",
  "tap_state_worked": "Worked",
  "tap_state_blocked": "Blocked",
  "tap_state_blocked_detail": "It did not open.",

  "tap_bar_trap": "Tap Test · trap {n} of 8",
  "tap_bar_control": "Tap Test · control {n} of 2",
  "tap_bar_done": "Done. Go back to the Tap Test to see the result.",
  "tap_bar_back": "Back to the Tap Test",
  "tap_site_footer": "{site} is a made-up site, part of the Tap Test. Nothing on it is real.",

  "tap_card_h": "Tap Test result",
  "tap_card_blocker": "Blocker",
  "tap_card_no_blocker": "None named",
  "tap_card_date": "Run on",
  "tap_card_version": "Test version {version}",
  "tap_card_incomplete": "Not finished: {left} of 10 not run",
  "tap_field_label": "Blocker you tested",
  "tap_share": "Share result",
  "tap_copy": "Copy link",
  "tap_copied": "Link copied",
  "tap_save": "Save image",

  "tap_shared_h": "A Tap Test result someone shared",
  "tap_shared_note": "A result link carries its own numbers, and anyone can change them. To check a score, run the test yourself.",
  "tap_shared_run": "Run the test yourself",

  "tap_how_h": "How it works",
  "tap_how_1": "Each trap is a page we made that copies one trick real sites use. Open it, do the one thing it asks, and come back here.",
  "tap_how_2": "If the trick works, your tab lands on a stand-in page on a separate site, {standin_host}. If your tab stays where it was, the trap was stopped.",
  "tap_how_3": "The stand-in page stores the trap's number, the time and a random code for this run of the test, and nothing else.",
  "tap_how_4": "The two controls are things you asked for: a sign-in window and an ordinary link. A blocker should let both through.",
  "tap_how_5": "Run it once with every blocker turned off, to see what your browser stops by itself. Then turn the blocker on and run it again.",
  "tap_how_6": "It works in any browser, and it was made for Safari on iPhone and iPad.",

  "tap_scoring_h": "How it is scored",
  "tap_scoring_1": "A trap counts as stopped when your tab stays where it was and the stand-in page is never reached. It counts as got through when the stand-in page is reached, even if something closes the tab a moment later.",
  "tap_scoring_2": "A control counts as working when the window or the link opens.",
  "tap_scoring_3": "The test sees only where your tab went. It cannot see which blocker stopped a trap, or how.",
  "tap_scoring_4": "A score can change with a new version of a blocker, of the operating system or of this test, so the result card shows the date and the test version.",

  "tap_not_h": "What it does not test",
  "tap_not_1": "Ads on the page itself: banners, video ads and ads between paragraphs. That is an ad blocker's job, and other tests measure it.",
  "tap_not_2": "A window that opens with no tap at all, as a page loads. Current browsers block that themselves when their pop-up setting is on.",
  "tap_not_3": "Trackers, cookie notices and harmful downloads.",
  "tap_not_4": "Live ad code. Each trap is our own copy of a trick, and real ad code changes from day to day.",
  "tap_not_5": "Web apps saved to the Home Screen, and the browsers inside other apps, where Safari extensions do not run.",
  "tap_not_6": "Whether a blocker breaks the sites you use. The two controls check two common cases, not every site.",
  "tap_not_7": "Speed, battery use and price.",

  "tap_who_h": "Who made it",
  "tap_who_1": "Monholt made the Tap Test. Monholt also makes Undirect, a Safari extension that is one of the blockers you might run it against. That is a reason to check our work: the code for every trap and for the score is public at <source>{source_host}</source>.",
  "tap_who_2": "The test does not look for any blocker, and it behaves the same whichever one is on. This page keeps no table of scores, and Undirect is the only blocker it names. A score belongs to the person who ran the test.",
  "tap_who_3": "If a trap scores a blocker unfairly, open an issue at <source>{source_host}</source>.",

  "tap_clear": "Clear results",
  "tap_clear_confirm": "Clear all ten results?",
  "tap_clear_yes": "Clear",
  "tap_clear_no": "Keep",

  "standin_trap_title": "Trap {n} got through · Tap Test",
  "standin_trap_h1": "This trap got through",
  "standin_trap_which": "Trap {n} of 8: {trap_name}",
  "standin_trap_body": "A real trap would have shown a fake warning, a prize or a betting site here. This page is a harmless stand-in for the Tap Test.",
  "standin_trap_stored": "It stored the trap number, the time and the random code of this test run, and nothing else.",
  "standin_trap_back": "Back to the Tap Test",
  "standin_trap_close": "This page opened in a new tab. Close it, and the Tap Test is in the tab you came from.",

  "standin_signin_title": "Sign-in window · Tap Test",
  "standin_signin_h1": "Sign-in window opened",
  "standin_signin_body": "Control 1 of 2: a window you asked for. It opened, so this control worked. There is nothing to sign in to here.",
  "standin_signin_close": "Close this window",

  "standin_link_title": "Link opened · Tap Test",
  "standin_link_h1": "Link opened",
  "standin_link_body": "Control 2 of 2: an ordinary link to another site. It opened, so this control worked.",
  "standin_link_back": "Back to the Tap Test",

  "standin_direct_title": "Tap Test stand-in page",
  "standin_direct_h1": "Tap Test stand-in page",
  "standin_direct_body": "This page is part of the Tap Test, a test for pop-up and redirect blockers. Nothing happened to your device. <test>About the Tap Test</test>"
}
```

The stand-in page shows `standin_trap_back` after a trap that moved the same tab (3, 4, 5, 6, 8) and `standin_trap_close` after one that opened a new tab (1, 2, 7). It shows the `standin_direct_*` strings when it is opened with no run code, for example from a search or a pasted link. It looks plain and calm, in the site's own type on a white page, so nobody who reaches it by accident is frightened. The builder makes `tap_how_3` and `standin_trap_stored` true: the stand-in stores those three values and no address, device or browser string.

---

## Part 3. The daily log, at /log/

### Who reads it

A journalist or researcher who wants dated evidence that ordinary sites send iPhone taps to ad pages, and who will quote a number. A person who arrived from a calm page and wants to see that the finding is real and recent. Answer engines that cite a dated source. The page has two jobs: show the rows, and stop anyone from quoting them as more than they are. So the limits sit one line under the intro, before the table, and the full list follows the table.

The rules from Part 1 hold here too: each row names the kind of site, the trick and the address, never the site. An address is described only by where the tab went, never as a scam. A missed day is never shown as a quiet day.

### Order on the page

1. h1 "Daily redirect log" and the sub-line.
2. The intro (what it is, in two sentences) and the line pointing to the limits.
3. Optional summary for the last 30 days.
4. The table, newest day first. Each day has a header row with its long date and an anchor (`#2026-11-29`). Under it come that day's rows, or the empty-day row, or the not-run row. Older days and Newer days at the foot.
5. How it is made. Why no site is named. What it cannot see (anchor `#limits`). Who keeps it, with the feed link.

On a phone the table becomes one card per row: the trick label as the card's first line, then Sent to, Then went to, Kind of site and Taps as label and value pairs. The date header stays.

### Columns

| Column | Holds | Note |
|---|---|---|
| Date | the day's long date, in the header row of each day | ISO in `<time datetime>` |
| Kind of site | `kind_*` label | from the shared values |
| Trick | `trick_*` label | from the shared values |
| Sent to | `{host}` | links to its calm page when one exists; "New" badge on the day it was first seen |
| Then went to | `{next_host}` | "Not seen" when the probe did not follow it |
| Taps | how many taps that day were sent there | a whole number |

When the page an address led to showed a fake warning, the Sent to cell links to that warning's calm page instead.

### Search title and description, and the feed

| Where | Title | Description |
|---|---|---|
| /log/ | `Daily redirect log: where ordinary sites sent an iPhone tap` | `Each day a test browser set up as an iPhone taps the same news, recipe, comic and film sites and writes down where each tap was sent. The trick and the address, never the site.` |
| /log/feed.xml | `Daily redirect log · Undirect` | `One entry a day: every address that a tap on ordinary news, recipe, comic and film sites sent a test iPhone browser to. It names the trick and the address, never the site.` |

One feed item per day, linked to the day's anchor. Its title is `log_feed_item_title` (or the empty or not-run form). Its body is one `log_feed_row` per row, which joins the two labels with the hosts and so needs no grammar from the translator. `{run_time}` is the job's fixed time in UTC, for example 03:00. `{site_count}`, `{sites}` and `{taps}` are whole numbers. `{count}` is the number of rows that day. If the kinds of site on the list ever change, the intro, title and descriptions name the new ones.

### Strings, ready to drop in

```json
{
  "log_title": "Daily redirect log: where ordinary sites sent an iPhone tap",
  "log_description": "Each day a test browser set up as an iPhone taps the same news, recipe, comic and film sites and writes down where each tap was sent. The trick and the address, never the site.",
  "log_h1": "Daily redirect log",
  "log_sub": "Where ordinary sites sent a tap, one day at a time.",
  "log_intro": "Every day, a test browser opens the same ordinary news, recipe, comic and film sites. It taps blank spots and links, scrolls and presses Back, and writes down each time a tap sent the tab, or a new tab, to an address the tap did not point to. Each row below is one of those addresses.",
  "log_intro_limits": "It is a test browser set up as an iPhone, not a real one, and it sees less than a real reader does. Read <limits>what it cannot see</limits> before you quote a number from it.",
  "log_summary": "In the last 30 days, taps were sent to {count, plural, one {# address} other {# addresses}} that the tap did not point to.",

  "log_col_date": "Date",
  "log_col_kind": "Kind of site",
  "log_col_trick": "Trick",
  "log_col_host": "Sent to",
  "log_col_next": "Then went to",
  "log_col_taps": "Taps",
  "log_new": "New",
  "log_next_unknown": "Not seen",

  "log_row_empty": "Nothing to log. The test browser visited {sites, plural, one {# site} other {# sites}} and tapped {taps, plural, one {# time} other {# times}}, and no tap was sent anywhere it did not point.",
  "log_row_notrun": "Not run. The job did not finish this day, so the day has no result.",
  "log_row_changed": "The list changed: one site was replaced with another of the same kind ({kind}).",
  "log_older": "Older days",
  "log_newer": "Newer days",

  "log_how_h": "How it is made",
  "log_how_1": "A job on a cloud server runs once a day, at {run_time} UTC. It uses WebKit, the browser engine inside Safari, with an iPhone's screen size, and it tells each site it is an iPhone. It runs without a screen, so it is not a real iPhone and it is not Safari.",
  "log_how_2": "On each site it waits for the ads to load, then taps, scrolls and presses Back in the same order every day. Each time the tab, or a new tab, goes to an address the tap did not point to, it writes down the address, the trick and the address the tab went to next.",
  "log_how_3": "It runs with no blocker of any kind, Undirect included, so the log shows what the pages do when nothing stops them.",
  "log_how_4": "The list holds {site_count} sites and stays the same from day to day, so one day can be compared with the next. When a site on it is replaced, that day's rows say so.",

  "log_names_h": "Why no site is named",
  "log_names_1": "These tricks usually come from ads that a site sells space to, not from the site's own pages, and a site that carries such an ad today may not carry it tomorrow. So each row gives the kind of site, the trick and the address, and never the site.",
  "log_names_2": "An address in the log is only where a tap was sent. The log does not say whether that page was an ad, a shop or a scam, and some of them are real shops. When an address, or the page it led to, has a page of its own on this site, its row links to it.",

  "log_limits_h": "What it cannot see",
  "log_limits_1": "It is not a real iPhone. Some ad code looks for a real phone, or for a test browser, and shows nothing to it, so real readers can be sent to places this log never sees.",
  "log_limits_2": "It runs from one server, in one place, at one time of day. Ads change with the place, the time and the visitor, and many show the same offer to one visitor only once a day.",
  "log_limits_3": "It taps the same spots each day. A person taps in other places, more often, and on more pages.",
  "log_limits_4": "It records where taps were sent, not the ads shown on the page.",
  "log_limits_5": "A day with nothing in it means this browser was sent nowhere. It does not mean the sites were clean for every reader.",

  "log_who_h": "Who keeps it",
  "log_who": "Monholt keeps this log. Monholt also makes Undirect, a Safari extension that stops these tricks, and the log runs without it. Each day is added to the <feed>RSS feed</feed>.",
  "log_feed_link": "RSS feed",

  "log_feed_title": "Daily redirect log · Undirect",
  "log_feed_description": "One entry a day: every address that a tap on ordinary news, recipe, comic and film sites sent a test iPhone browser to. It names the trick and the address, never the site.",
  "log_feed_item_title": "{date}: {count, plural, one {# address} other {# addresses}}",
  "log_feed_item_title_empty": "{date}: nothing to log",
  "log_feed_item_title_notrun": "{date}: not run",
  "log_feed_row": "{kind} · {trick} · {host} · then {next_host}",
  "log_feed_row_no_next": "{kind} · {trick} · {host}"
}
```
