# How Undirect should name itself on a phone, per language

Question: under the icon, in Safari's extension list and inside the app, should
Undirect read as Latin "Undirect", as the word written in local script (as
Cutling reads カットリング in Japanese), or as a native word with the same meaning?

Findings are added as they land, each with its source. Anything not backed by a
source is marked GUESS. The recommendation table is at the end.

## Findings

### 1. Apple's own apps: coined brand names stay Latin, descriptive names translate

Read on this Mac (macOS 27) from each app's `Contents/Resources/InfoPlist.loctable`
or `<lang>.lproj/InfoPlist.strings`, key `CFBundleDisplayName`:

| App | ja | zh-Hans | zh-Hant | ko | ru | ar | th | hi | he | uk |
|---|---|---|---|---|---|---|---|---|---|---|
| Safari | Safari | Safari浏览器 | Safari | Safari | Safari | سفاري | Safari | Safari | Safari | Safari |
| FaceTime | FaceTime | FaceTime通话 | FaceTime | FaceTime | FaceTime | فيس تايم | FaceTime | FaceTime | FaceTime | FaceTime |
| Freeform | フリーボード | 无边记 | 無邊記 | Freeform | Freeform | المساحة الحرة | Freeform | Freeform | Freeform | Freeform |
| TextEdit | テキストエディット | 文本编辑 | 文字編輯 | 텍스트 편집기 | TextEdit | TextEdit | TextEdit | TextEdit | עורך המלל | Мініредактор |
| Notes | メモ | 备忘录 | 備忘錄 | 메모 | Заметки | الملاحظات | โน้ต | नोट्स | פתקים | Нотатки |

What it shows:
- A pure brand word (Safari, FaceTime) stays Latin in every language except two:
  Arabic writes it in Arabic script (سفاري, فيس تايم), and Simplified Chinese
  keeps the Latin brand and adds a Chinese descriptor after it (Safari浏览器 =
  "Safari browser", FaceTime通话 = "FaceTime call").
- A coined name built from ordinary English words (Freeform, TextEdit) gets a
  native word in Japanese and Chinese (無邊記 "boundless notes"), in Arabic for
  Freeform, and stays Latin in most others.
- Apple never transliterates a brand into katakana, hangul, Cyrillic, Thai or
  Devanagari script; where it localises, it translates the meaning.

Source: macOS system bundles, `/Applications/Safari.app`,
`/System/Applications/{FaceTime,Freeform,TextEdit,Notes}.app` (read 2026-11-27).

### 2. WhatsApp (Meta) localises its home-screen name only in Arabic and Persian

`/Applications/WhatsApp.app/Contents/Resources/*.lproj/InfoPlist.strings`
(the iOS build running on Mac): `CFBundleDisplayName` is "WhatsApp" in all 41
languages, ja, ko, zh-Hans, zh-Hant, ru, th, hi, he and ur included, except
ar = واتساب and fa = واتساپ.

### 3. Cutling (sister app) today: transliterated in every non-Latin script except Chinese

`/Applications/Cutling.app/Contents/Resources/*.lproj/InfoPlist.strings`:
ja カットリング, ko 컷링, ru/sr Катлинг, uk Катлінг, bg Кътлинг, ar كاتلينج,
fa کاتلینگ, he קאטלינג, th คัตลิง, hi/mr कटलिंग, bn কাটলিং, gu કટલિંગ,
kn ಕಟ್ಲಿಂಗ್, ml കട്ട്‌ലിംഗ്, or କଟ୍‌ଲିଂ, pa ਕਟਲਿੰਗ, ta கட்லிங், te కట్లింగ్,
ur کٹلنگ; zh-Hans, zh-Hant, el and every Latin-script language keep "Cutling".
This is the house's current pattern, and it goes further than Apple or WhatsApp do.
