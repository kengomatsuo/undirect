# Listings and posts, ready to paste (ASG282: ideas 14, 9, 22, 24)

Written 2026-11-29. Nothing here has been posted, sent, signed up for or opened as a pull request.
Each block is the exact text for one field. The line above a block says where it goes and its
length against that field's limit; the counts are computed by a script, and a limit is given only
where the site publishes one.

Facts were read from the two repos and the live sites on 2026-11-29. Three of them move with a
date, so these pieces must not go out early:

| Piece | Send no earlier than | Why |
|---|---|---|
| Post "Cutling 2.0" (idea 14) | the day the App Store shows 2.0 | it says "just shipped" |
| Post "Undirect 1.1.3" (idea 14) | the day 1.1.3 is on the store | 1.1.3 is in review today |
| Both Departures listings (idea 24) | the day each app's public TestFlight link exists | a public link needs Beta App Review first, and the form asks for the link |
| Post "free to download" (idea 14), the Dec 10 paragraph on AlternativeTo, the three RoutineHub listings | Dec 10, once the store shows Cutling as Free | nothing may say the iPhone app is free before that day (`Cutling/docs/plans/unlock/public-copy.md`) |

Everything about the Mac app being a free download is true today and can go now.

## Idea 14: Mastodon (iosdev.space, @monholtco) and Bluesky (matsuokengo.com)

Limits read 2026-11-29: iosdev.space `/api/v2/instance` (display name 40, bio 500, post 500 with
every link counted as 23, four profile fields of 255) and Mastodon's `user_invite_request.rb`
(sign-up reason 420); Bluesky's lexicon (display name 64, bio 256, post 300).

The bio is the one already on Threads since Nov 25, plus the promise from the X debut post, so the
three profiles say the same thing.

### Mastodon: sign-up and profile

**Username** · iosdev.space/auth/sign_up, Username · 9/30

```text
monholtco
```

**Why do you want to join?** · iosdev.space/auth/sign_up, the required reason box · 414/420

```text
I'm a solo developer with two Apple apps written in Swift: Undirect, an open-source Safari extension for iPhone, iPad and Mac, and Cutling, a snippets keyboard for iPhone with a free open-source Mac app. I want to post what I ship and what breaks while I build them (Safari extension and keyboard extension gotchas, App Review, real numbers) and follow other people doing the same. It's me writing, not an ad feed.
```

**Display name** · Preferences > Public profile > Display name · 7/40

```text
Monholt
```

**Bio** · Preferences > Public profile > Bio · 179/500

```text
Just me, making apps that do exactly what they say.
Undirect: Safari opens what you tapped.
Cutling: what you type over and over, one tap away.
I post what I ship and what breaks.
```

**Extra fields** · Preferences > Public profile > Extra fields · four rows, label and content each under 255

| Label | Content |
|---|---|
| Undirect | `https://undirect.matsuokengo.com` |
| Cutling | `https://cutling.matsuokengo.com` |
| Source | `https://github.com/kengomatsuo` |
| Monholt | `https://monholt.com` |

### Mastodon: pinned #introduction post

**Introduction** · compose box; after posting, the post's ⋯ menu > Pin on profile · 494/500 (each link counted as 23, as Mastodon does)

```text
Hey, I'm Kenneth. I make two Apple apps on my own, as Monholt.

Undirect is a Safari extension. Tap a link and you get that link, not an ad tab or a fake virus page.

Cutling is an iPhone keyboard that types what you retype all day, with a free Mac app.

Both are open source. My best marketing was an accident: 132 of Undirect's first 434 downloads came from Saudi Arabia after one Arabic deals account posted it.

I'll post what I ship and what breaks.

#introduction #iOSDev #IndieDev #macOS
```

### Mastodon: the first three posts after it

**Post 1, Cutling 2.0** · compose box, the day 2.0 is on the App Store · 372/500 (each link counted as 23, as Mastodon does)

```text
Just shipped Cutling 2.0. A saved reply can now have blanks, so one reply works for everyone: tap it, type the name, done. Dates fill themselves in.

It holds 5,000 snippets now, up from 100. I loaded the keyboard with 10,000 first to check it stays under the 77 MB iOS gives a keyboard. In the simulator it peaked at 65.

https://cutling.matsuokengo.com

#iOSDev #IndieDev #Swift
```

**Post 2, Undirect 1.1.3** · compose box, the day 1.1.3 is on the App Store · 378/500 (each link counted as 23, as Mastodon does)

```text
Undirect 1.1.3 is out, and it fixes something I got wrong. Turning the Guard off didn't really turn it off.

The switch stopped my scripts, but the block rules I had already handed Safari kept running, so a page Undirect had stopped once stayed blocked. Off now clears those rules and on puts them back.

Source: https://github.com/kengomatsuo/undirect

#iOSDev #Safari #WebExtensions #IndieDev
```

**Post 3, free to download** · compose box, Dec 10, once the store shows Free · 387/500 (each link counted as 23, as Mastodon does)

```text
From today Cutling is free to download.

Asking $4.99 before you could even try a keyboard was a lot. So the free app is the whole app, with room for 5 snippets, and one $4.99 purchase lifts that to 5,000 on iPhone, iPad and Mac. No subscription. If you already bought it, it's unlocked.

The Mac app stays a free, open-source download.

https://cutling.matsuokengo.com

#iOSDev #IndieDev #macOS
```

If a picture or clip goes on a post, Mastodon readers expect a description in its Alt field:

- Post 1: `The Cutling keyboard on iPhone. A saved reply waits at a blank while a name is typed, then the rest of the reply types itself.`
- Post 2: `Undirect's settings in Safari on iPhone, with the Guard switch off.`
- Post 3: `Cutling on iPhone with five saved snippets and the keyboard open below them.`

### Bluesky: sign-up and profile

**Handle at sign-up** · bsky.app sign-up, step 2; switched afterwards under Settings > Account > Handle > I have my own domain, to `matsuokengo.com` · 9 characters, no limit published

```text
monholtco
```

**Display name** · Profile > Edit profile > Display name · 7/64

```text
Monholt
```

**Bio** · Profile > Edit profile > Description · 191/256

```text
Just me, making apps that do exactly what they say.
Undirect: Safari opens what you tapped.
Cutling: what you type over and over, one tap away.
I post what I ship and what breaks.
monholt.com
```

### Bluesky: pinned introduction post

**Introduction** · compose box; after posting, the post's ⋯ menu > Pin to your profile · 289/300

```text
Hey, I'm Kenneth. I make two Apple apps on my own, as Monholt.

Undirect: a Safari extension. Tap a link and you get that link, not an ad tab.
Cutling: an iPhone keyboard that types what you retype all day, with a free Mac app.

Both are open source. I'll post what I ship and what breaks.
```

Bluesky has no #introduction custom, and its Apple developer feeds pick posts up by their words, so this one carries no tag.

### Bluesky: the first three posts after it

**Post 1, Cutling 2.0** · compose box, the day 2.0 is on the App Store · 296/300

```text
Just shipped Cutling 2.0. A saved reply can now have blanks, so one reply works for everyone, and dates fill themselves in.

It holds 5,000 snippets now, up from 100. I loaded the iOS keyboard with 10,000 first to check it stays under the 77 MB a keyboard extension gets.

cutling.matsuokengo.com
```

**Post 2, Undirect 1.1.3** · compose box, the day 1.1.3 is on the App Store · 271/300

```text
Undirect 1.1.3 is out and fixes something I got wrong: turning the Guard off didn't really turn it off.

The switch stopped my scripts, but the block rules I'd already handed Safari kept running. Off now clears them and on puts them back.

github.com/kengomatsuo/undirect
```

**Post 3, free to download** · compose box, Dec 10, once the store shows Free · 259/300

```text
From today Cutling is free to download. Asking $4.99 before you could try a keyboard was a lot.

The free app is the whole app, with room for 5 snippets. One $4.99 purchase lifts that to 5,000 on iPhone, iPad and Mac. No subscription.

cutling.matsuokengo.com
```

## Idea 9: people looking for a free clipboard manager

### awesome-mac, "Clipboard Tools"

Format and placement read 2026-11-29 from `jaywcjlove/awesome-mac` (`README.md`, `README-zh.md`,
`README-ja.md`, `README-ko.md`, `docs/CONTRIBUTING.md`, and the maintainer skill, which asks for one
sentence that says what the app is, the OSS icon linked to the repository, and the Freeware icon).
No pull request or entry for Cutling exists there (`gh pr list --search Cutling --state all`: none).
The App Store icon is left off on purpose: it would put a paid page behind a Freeware badge until
Dec 10. The link text stays "Cutling" in every file because the list sorts by it.

**English entry** · `README.md`, under `### Clipboard Tools`, a new line after `Cue` and before `iCopy` · 327 characters, no limit published

```markdown
* [Cutling](https://cutling.matsuokengo.com/mac/) - Clipboard history plus saved snippets in a picker that opens at your cursor, with the snippets synced over iCloud to an iPhone and iPad keyboard. [![Open-Source Software][OSS Icon]](https://github.com/kengomatsuo/Cutling) ![Freeware][Freeware Icon] ![Native App][Native Icon]
```

**Chinese entry** · `README-zh.md`, under `### 剪贴板工具`, a new line after `CrossPaste` and before `Flycut` (this file has `Cue` then `CrossPaste`) · 246 characters, no limit published

```markdown
* [Cutling](https://cutling.matsuokengo.com/mac/) - 在光标处弹出选择器，可粘贴剪贴板历史和保存的常用片段，片段还会通过 iCloud 同步到 iPhone 和 iPad 上的键盘。 [![Open-Source Software][OSS Icon]](https://github.com/kengomatsuo/Cutling) ![Freeware][Freeware Icon] ![Native App][Native Icon]
```

**Japanese entry** · `README-ja.md`, under `### クリップボードツール`, a new line after `Cue` and before `iCopy` · 279 characters, no limit published

```markdown
* [Cutling](https://cutling.matsuokengo.com/mac/) - カーソル位置に開くピッカーからクリップボード履歴と保存したスニペットを貼り付けられ、スニペットは iCloud で iPhone・iPad のキーボードにも同期されるクリップボードマネージャー。 [![Open-Source Software][OSS Icon]](https://github.com/kengomatsuo/Cutling) ![Freeware][Freeware Icon] ![Native App][Native Icon]
```

**Korean entry** · `README-ko.md`, under `### 클립보드 도구`, a new line after `Cue` and before `Maccy` · 276 characters, no limit published

```markdown
* [Cutling](https://cutling.matsuokengo.com/mac/) - 커서 위치에 열리는 선택 창에서 클립보드 기록과 저장해 둔 스니펫을 붙여넣을 수 있고, 스니펫은 iCloud로 iPhone·iPad 키보드와 동기화되는 클립보드 관리자. [![Open-Source Software][OSS Icon]](https://github.com/kengomatsuo/Cutling) ![Freeware][Freeware Icon] ![Native App][Native Icon]
```

**Pull request title** · GitHub, pull request title (the list's own merged titles read "Add Tietie to Clipboard Tools", "Add CoPanda (EN/ZH/JA/KO)") · 44 characters, no limit published

```text
Add Cutling to Clipboard Tools (EN/ZH/JA/KO)
```

**Pull request body** · GitHub, pull request description · 892 characters, no limit published

```markdown
Adds [Cutling](https://cutling.matsuokengo.com/mac/) to Clipboard Tools in `README.md`, `README-zh.md`, `README-ja.md` and `README-ko.md`.

Cutling is a menu-bar clipboard manager. ⇧⌘V opens a picker at the cursor with your recent copies and the snippets you saved, and the saved snippets sync over iCloud to its iPhone and iPad keyboard. The history leaves out anything a password manager marks as concealed.

- Free direct download, signed with a Developer ID and notarized: https://cutling.matsuokengo.com/download/ (macOS 15 or later, Apple silicon and Intel)
- Source, GPL-3.0: https://github.com/kengomatsuo/Cutling

I'm the developer. Checked against the contributing guide: no earlier entry or pull request for Cutling, one sentence per language, placed after Cue in each file (after CrossPaste in `README-zh.md`), with the OSS, Freeware and Native icons the neighbouring entries use.
```

### MacUpdate, the free Mac app

Form at `https://www.macupdate.com/content/submit`. Its rules (read 2026-11-29 on
`macupdate.com/help/submit-app`): no version or slogan in the name, no app name in the short
description, no pricing or promotion in the description, price left empty for a free app.
Cutling was submitted there once already on 2026-11-18 (`directory-actions.md`, "within 10 days")
and still does not show, so this is a second submission with the free download as its link.

**App name** · MacUpdate form, App name · 7 characters, no limit published

```text
Cutling
```

**Download URL** · MacUpdate form, Download URL · 91 characters, no limit published · if a newer DMG is on the releases page that day, use its address

```text
https://github.com/kengomatsuo/Cutling/releases/download/v1.5.4-mac/cutling-1.5.4-macos.dmg
```

**Product page URL** · MacUpdate form, Product page URL · 36 characters, no limit published

```text
https://cutling.matsuokengo.com/mac/
```

**Price** · MacUpdate form, Price · leave empty, which is how the form marks a free app

**Short description** · MacUpdate form, Short description · 54 characters, no limit published

```text
Clipboard history and saved snippets, one hotkey away.
```

**Description** · MacUpdate form, Description · 917 characters, no limit published

```text
Cutling keeps what you copy and what you reuse in one picker. Press Shift-Command-V in any app and it opens at your cursor. Choose something you copied earlier, or a snippet you saved such as an address, a reply or a block of code, and it is on your clipboard. With direct paste turned on, it goes straight into the app you were typing in.

Your recent copies stay on your Mac, text and pictures alike, and anything a password manager marks as concealed is left out, so a copied password never lands in the history. One click turns a copy into a saved snippet with its own name, icon and colour. A snippet can carry a date on which it deletes itself.

Saved snippets sync through your own iCloud to Cutling on iPhone and iPad, where they sit on a keyboard you can use in any app. Cutling lives in the menu bar and stays out of the Dock. It has no account and no analytics, and its source code is public under GPL-3.0.
```

**Version** · MacUpdate form, Version · 5 characters, no limit published · 2.0.0 if that DMG is the one linked

```text
1.5.4
```

**Version changes, for 1.5.4** · MacUpdate form, Version changes · 142 characters, no limit published

```text
Add from Clipboard now saves a copied picture as a picture, where it used to save the file's address. Stability and localization improvements.
```

**Version changes, for 2.0.0** · MacUpdate form, Version changes, only if the 2.0.0 DMG is linked · 370 characters, no limit published

```text
Variables: a saved snippet can hold a blank for the part that changes, such as a name. Pick it with Shift-Command-V and a short form asks for the name before it pastes. Dates fill themselves in, and a snippet can offer a choice or take in the text you last copied. Room for 5,000 text snippets and 500 pictures, up from 100 and 25, and each can run to 10,000 characters.
```

**System requirements** · MacUpdate form, System requirements · 44 characters, no limit published

```text
macOS 15.0 or later. Apple silicon or Intel.
```

### AlternativeTo, the existing Cutling listing

The listing at `alternativeto.net/software/cutling/about/` was added by the owner's account and
shows a $5 one-time purchase, which hides it from anyone who filters Maccy's, Paste's or Flycut's
alternatives by Free. Set **Cost: Free** and **License: Open Source (GPL-3.0)**, platforms Mac,
iPhone and iPad. The Mac app is free today, so this part can change now.

**Tagline** · AlternativeTo, Edit listing, the one-line summary · 106 characters, no limit published

```text
Clipboard history and saved snippets on Mac, with a keyboard that types those snippets on iPhone and iPad.
```

**Description, to paste now** · AlternativeTo, Edit listing, Description · 872 characters, no limit published

```text
Cutling keeps the things you copy and the things you type over and over, and puts them one shortcut away.

On the Mac it lives in the menu bar. Shift-Command-V opens a picker at your cursor with your recent copies and your saved snippets, and the one you choose is pasted into the app you were using. The history stays on the Mac and leaves out anything a password manager marks as concealed. The Mac app is a free direct download from cutling.matsuokengo.com/download, signed and notarized, and its source is public under GPL-3.0.

On iPhone and iPad, Cutling is a keyboard. Switch to it in any app and tap a saved address, email, reply or prompt to have it typed for you. Saved snippets sync between your devices through your own iCloud. There is no account, no ads and no tracking.

The iPhone and iPad app is on the App Store as a single purchase with no subscription.
```

**Last paragraph from Dec 10** · AlternativeTo, Edit listing, Description: replaces the last paragraph above once the store shows Free · 189 characters, no limit published

```text
The iPhone and iPad app is free to download and keeps 5 snippets, with every feature working. One purchase, paid once, lifts that to 5,000 on iPhone, iPad and Mac. There is no subscription.
```

**Features and tags** · AlternativeTo, Edit listing, features or tags, as many as the form offers · 143 characters, no limit published

```text
Clipboard manager, Clipboard history, Text snippets, Custom keyboard, Menu bar app, iCloud sync, No registration required, Ad-free, No tracking
```

Links for the listing: official site `https://cutling.matsuokengo.com`, source
`https://github.com/kengomatsuo/Cutling`, App Store
`https://apps.apple.com/app/apple-store/id6759476314?pt=127609326&ct=alternativeto&mt=8`.

The next three go in the comment box AlternativeTo shows when Cutling is added through "Add
Alternatives" on each app's page. Each is one line and true today.

**On Maccy's page** · alternativeto.net/software/maccy/ > Add Alternatives > Cutling, the reason box · 108 characters, no limit published

```text
Free and open source like Maccy, and the snippets you save on the Mac are also on a keyboard on your iPhone.
```

**On Paste's page** · alternativeto.net/software/paste/ > Add Alternatives > Cutling, the reason box · 121 characters, no limit published

```text
Clipboard history and saved snippets on Mac and iPhone with no subscription: the Mac app is a free, open-source download.
```

**On Flycut's page** · alternativeto.net/software/flycut/ > Add Alternatives > Cutling, the reason box · 127 characters, no limit published

```text
Free and open source like Flycut, with copied pictures in the history too and your saved snippets synced to an iPhone keyboard.
```

## Idea 22: RoutineHub, three Shortcuts

Route: routinehub.co > New > Share an Apple Shortcut. The form sits behind a login and was not
seen, so the fields are named by what every listing shows: name, one-line subtitle, description,
category, version note. Publish on or after Dec 10: a Shortcut that needs a paid app gets few
downloads, and the "Needs Cutling" lines below say the app is free to download. If one goes up
earlier, cut each "Needs Cutling" paragraph down to its first sentence.

RoutineHub's "Snippets" category is for pieces of Shortcuts, so all three go in **Productivity**.
Each is free. The version note for all three is `First version.`

What each one does was read from `shortcuts/build.py` and the intents it calls
(`SaveTextToCutlingIntent`, `SaveImageToCutlingIntent`, `GetLatestCutlingTextIntent`).

### 1. Keep What I Copied

**Name** · RoutineHub form, name · 18 characters, no limit published

```text
Keep What I Copied
```

**Short description** · RoutineHub form, the one-line subtitle · 73 characters, no limit published

```text
Save what you just copied to your keyboard before the next copy wipes it.
```

**Long description** · RoutineHub form, description · 1148 characters, no limit published

```text
You copy a tracking number, then you copy something else, and the tracking number is gone. An iPhone remembers one copy at a time.

Run Keep What I Copied and the text or link on your clipboard is saved as a cutling, which is what Cutling calls a saved snippet. From then on it sits on the Cutling keyboard in every app, and one tap types it. Run it twice on the same text and you still have one copy.

Put it on a button you can reach without looking:
• Action Button (iPhone 15 Pro and later): Settings > Action Button > Shortcut, then choose Keep What I Copied
• Back Tap: Settings > Accessibility > Touch > Back Tap > Double Tap, then choose Keep What I Copied

Needs Cutling from the App Store: https://apps.apple.com/app/apple-store/id6759476314?pt=127609326&ct=routinehub&mt=8 . It is free to download and keeps 5 cutlings, and one purchase gives you room for 5,000. Add the Cutling keyboard in Settings > General > Keyboard > Keyboards to use what you save.

It is two actions: Get Clipboard, then Cutling's Save Text. Cutling has no account and no server, so what you keep stays on your iPhone, or in your own iCloud if you turned sync on.
```

**Tags** · RoutineHub form, tags or keywords if the form has them · 75 characters, no limit published

```text
clipboard, copy paste, keyboard, snippets, action button, back tap, cutling
```

### 2. Screenshot to Keyboard

**Name** · RoutineHub form, name · 22 characters, no limit published

```text
Screenshot to Keyboard
```

**Short description** · RoutineHub form, the one-line subtitle · 72 characters, no limit published

```text
Take a screenshot and keep it on your keyboard, ready to paste anywhere.
```

**Long description** · RoutineHub form, description · 1040 characters, no limit published

```text
This is for the picture you keep digging out of Photos: a QR code, a ticket, the Wi-Fi card, a map of where to meet.

Open it on screen and run Screenshot to Keyboard. The screenshot is saved as an image cutling and sits on the Cutling keyboard in every app. Tap it there to copy the picture, then paste it into the chat or the form. Nothing is added to your Photos library.

Run it from a button, because it captures whatever is on screen at that moment:
• Action Button (iPhone 15 Pro and later): Settings > Action Button > Shortcut, then choose Screenshot to Keyboard
• Back Tap: Settings > Accessibility > Touch > Back Tap > Double Tap, then choose Screenshot to Keyboard

Needs Cutling from the App Store: https://apps.apple.com/app/apple-store/id6759476314?pt=127609326&ct=routinehub&mt=8 . It is free to download and keeps 5 cutlings, and one purchase gives you room for 5,000. Add the Cutling keyboard in Settings > General > Keyboard > Keyboards to use what you save.

It is two actions: Take Screenshot, then Cutling's Save Image.
```

**Tags** · RoutineHub form, tags or keywords if the form has them · 74 characters, no limit published

```text
screenshot, keyboard, qr code, clipboard, action button, back tap, cutling
```

### 3. Copy My Latest Cutling

**Name** · RoutineHub form, name · 22 characters, no limit published

```text
Copy My Latest Cutling
```

**Short description** · RoutineHub form, the one-line subtitle · 71 characters, no limit published

```text
Copy the cutling you saved last, for the fields a keyboard can't reach.
```

**Long description** · RoutineHub form, description · 1022 characters, no limit published

```text
Some fields won't take another keyboard: password boxes, and apps that only allow Apple's own. Run Copy My Latest Cutling and the text of the cutling you saved or edited last is on your clipboard, ready for Paste. If the cutling has a date variable, the date is filled in as you run it.

It goes well with Keep What I Copied: one button keeps a copy, the other brings it back.

Put it on a button you can reach without looking:
• Action Button (iPhone 15 Pro and later): Settings > Action Button > Shortcut, then choose Copy My Latest Cutling
• Back Tap: Settings > Accessibility > Touch > Back Tap > Double Tap, then choose Copy My Latest Cutling

Needs Cutling from the App Store: https://apps.apple.com/app/apple-store/id6759476314?pt=127609326&ct=routinehub&mt=8 . It is free to download and keeps 5 cutlings, and one purchase gives you room for 5,000. Add the Cutling keyboard in Settings > General > Keyboard > Keyboards to use what you save.

It is two actions: Cutling's Get Latest Cutling, then Copy to Clipboard.
```

**Tags** · RoutineHub form, tags or keywords if the form has them · 75 characters, no limit published

```text
clipboard, copy paste, keyboard, snippets, action button, back tap, cutling
```

## Idea 24: Departures, a public TestFlight beta of each app

Route: `departures.to/post/create`, then the emailed link and its developer form. That form was
not seen; a live listing shows a name, a description cut at about 300 characters with the rest
behind "more", and tags. So each description puts the whole offer in its first 300 characters, and
"what to test" is its own block that goes at the end of the description if the form has no field
for it. The same two blocks fill App Store Connect > TestFlight > Test Information (Beta App
Description and What to Test, 4,000 each), which Apple requires before a public link exists.

Tags are from Departures' own list (`departures.to/tags`). Both descriptions say iPhone and iPad;
add the 🖥 macOS tag and "and Mac" only if the public link's group holds a Mac build.

### Undirect 1.1.3

**App name** · Departures developer form, name · 8 characters, no limit published

```text
Undirect
```

**One-line** · Departures developer form, the short line under the name · 56 characters, no limit published

```text
Safari opens what you tapped, with no ad tab in between.
```

**Description** · Departures developer form, description; also TestFlight > Test Information > Beta App Description · 895/4000 · the first paragraph is 256 characters, inside the 300 a listing shows

```text
Some sites take your tap. You press Play and a casino tab opens. You close an ad and land on a fake "iPhone at risk" page. Undirect is a Safari extension for iPhone and iPad that sends your tap where you aimed it, so you watch or read the thing you opened.

Turn it on for a site by pressing Undirect in Safari's page menu. A short note on the page tells you each time it stops something, so you know it was the site and your iPhone is fine. Undirect lists every address the page tried to send you to, and you can allow or block each one.

No account, no analytics, no server. The source is public under GPL-3.0: https://github.com/kengomatsuo/undirect

New in 1.1.3: turning the Guard off now really lets everything through, the band around a swapped link sits straight while the page loads, and in 18 languages the app's name is written in that language's own script. Runs on iOS 17 and later.
```

**What to test** · Departures developer form, what to test (or the end of the description); also TestFlight > Test Information > What to Test · 1059/4000

```text
1. Start on the made-up trap sites at https://undirect.matsuokengo.com/demo/ to see what a stopped tap looks like.
2. Then use it where your taps really get taken: free streaming, sports, manga and download pages. If a tab or a redirect still got through, tell me the site.
3. If Undirect stopped something you wanted, such as a sign-in window, a payment page or a link that should open a new tab, tell me the site.
4. Turn the Guard off, behind the gear in Undirect's menu in Safari. Everything should go through, places it stopped earlier included. Turn it back on and they should be stopped again.
5. If your iPhone is set to Arabic, Bengali, Gujarati, Hebrew, Hindi, Japanese, Kannada, Korean, Malayalam, Marathi, Odia, Punjabi, Russian, Tamil, Telugu, Thai, Ukrainian or Urdu: is the name under the icon written the way you would write it?
6. On iOS 17: does one press on Undirect in the page menu turn it on for the site?

Report a site in Undirect's menu opens a filled-in GitHub issue that you send yourself. TestFlight's Send Beta Feedback works too.
```

**Tags** · Departures developer form, tags · 29 characters, no limit published

```text
🌐 Browser, 🔦 Utility, ✨ OS 27
```

### Cutling 2.0

**App name** · Departures developer form, name · 7 characters, no limit published

```text
Cutling
```

**One-line** · Departures developer form, the short line under the name · 59 characters, no limit published

```text
What you type over and over, one tap away on your keyboard.
```

**Description** · Departures developer form, description; also TestFlight > Test Information > Beta App Description · 838/4000 · the first paragraph is 220 characters, inside the 300 a listing shows

```text
Your address, your email, the reply you send ten times a week, the prompt you paste into ChatGPT: save each one once in Cutling and it sits on a keyboard you can switch to in any app on iPhone and iPad. One tap types it.

New in 2.0 is Variables. A saved reply can hold a blank for the part that changes: tap the reply, type the name, and the keyboard types the rest. Dates fill themselves in, and a cutling can offer a choice or take in the text you last copied. There is room for 5,000 text cutlings and 500 pictures, and long text gets a full page with bold, lists and links.

No account, no ads, no tracking. Cutlings sync through your own iCloud, and the Mac app is a free download from https://cutling.matsuokengo.com/download/ . The source is public under GPL-3.0: https://github.com/kengomatsuo/Cutling . Runs on iOS 17 and later.
```

**What to test** · Departures developer form, what to test (or the end of the description); also TestFlight > Test Information > What to Test · 874/4000

```text
1. Add a blank. Edit a text cutling, open Variables and add a Name blank. Then tap that cutling on the Cutling keyboard in Messages, Mail, WhatsApp or wherever you write. Does it wait for the name, then type the rest?
2. Tell me the app and the field where the Cutling keyboard would not type, or would not show up at all.
3. Try a date, a choice (Basic or Pro, say) and the text you last copied.
4. Save fifty or more cutlings and see whether the keyboard still opens fast.
5. Write a cutling with bold, a list and a link. A tap should type it, and touch and hold should copy it with its formatting.
6. With Cutling on a second iPhone, an iPad or a Mac, check that a cutling saved on one turns up on the other.
7. On iOS 17 or an iPhone Duo: anything cut off or out of place.

Send it with TestFlight's Send Beta Feedback (a screenshot helps) or to kenneth@matsuokengo.com.
```

**Tags** · Departures developer form, tags · 32 characters, no limit published

```text
🔦 Utility, ⚙️ Shortcuts, ✨ OS 27
```

## Not checked, so look before pressing

- The RoutineHub, Departures, MacUpdate and AlternativeTo forms sit behind a login or an emailed
  link. Field names above follow what their public listings and help pages show; a form may name a
  field differently or cap a length that is not published.
- The Chinese, Japanese and Korean awesome-mac lines were written from the meaning, in the style of
  the entries around them, and have not been read by a native speaker.
- What a Cutling 2.0 TestFlight copy does after Dec 10 (whether a tester is held to 5 cutlings) was
  not run. The Departures text says nothing about a limit either way.
- The Maccy, Paste and Flycut reason lines say what Cutling does. Whether AlternativeTo still shows
  a reason box when an alternative is added was not seen.
- Post 2's account of the Guard switch is from `docs/rules-and-record.md` and commit caa20313 (Guard
  off now empties Safari's dynamic rules, Guard on restores them). The 77 MB and 65 MB in post 1 are the simulator measurement noted
  in `social/cutling-release-posts.md`. The 434 and 132 in the introduction are App Store Connect's
  first downloads for Aug 20 to Nov 17 (board card ASG18).
