# Fediverse and Japanese publishing: research for ASG282

Each finding gives the URL read, the date read and what it says. Anything not read
this run is marked GUESS. Nothing was signed up for or posted.

## Mastodon servers

All read 2026-11-29 from each server's public API (`/api/v2/instance`,
`/api/v1/instance/extended_description`), which is what the About page renders.

| Server | Sign-up | Monthly active | Rules on promotion / brand accounts |
|---|---|---|---|
| iosdev.space | open, approval required, reason required, 18+ | 282 | No promotion rule. Its rules repo (github.com/iOSDevSpace/iosdevspace `docs/rules.md`, last commit 2025-07-02) has a commented-out rule 5: "Accounts solely for app promotions are not allowed. You can make an account documenting your progress, but an account for your app only is not allowed." It is disabled in the file, but it shows what the admins think: a maker documenting their work, not an app-only feed. |
| mastodon.social | open, no approval, 16+ | 269,271 | No promotion rule. Rules ask for attribution, disclosure of generative AI, and "Accounts may not solely post AI-generated content." Run by Mastodon GmbH. |
| indieweb.social | open, approval required, reason required, 18+ | 1,003 | "No Inauthentic Behaviour: Spam, ... excessive self promotion". Its topic is open web, IndieWeb and calm tech, not Apple apps. |
| mas.to | closed: "mas.to is an invitation-only server." | 7,781 | "No spam. This includes commercial advertising, promotion of services, and SEO." |
| hachyderm.io | open, approval required, reason required, 18+ | 7,525 | "Entity accounts must be visibly approved." From community.hachyderm.io/docs/account-types/ (read 2026-11-29): corporate accounts are invite-only and paid, and you must email admin@hachyderm.io before creating one ("Unofficial corporate accounts will be suspended"). A personal account may promote its owner's company ("Feel free to say whatever you want about your company"). A brand handle like monholtco counts as corporate there. |
| mstdn.jp | open, approval required, no reason needed | 10,489 | Rule 3: no flooding or follow-spam, and "スパムにしか見えないような宣伝とかもやめてね" (no ads that look like spam). Bots must not post publicly. |

Approval question: on servers with `reason_required`, Mastodon's sign-up form
shows a mandatory text field labelled "Why do you want to join?", with the hint
"This will help us review your application". Source: mastodon/mastodon
`config/locales/simple_form.en.yml` (read 2026-11-29 via GitHub API, keys
`labels.invite_request.text` and `hints.invite_request.text`).

Sign-up URL on every Mastodon server: `https://<server>/auth/sign_up`. The page is
rendered by JavaScript, so curl shows no form fields.

iosdev.space welcome message (`messages/welcomeMessages.md` in the same repo):
new members are asked to "post and introduce yourself using #introduction".
Donations go to opencollective.com/iosdevspace, and the README asks you to say so
in your reason for joining if you donated.

### Handle availability (read 2026-11-29)

Webfinger `https://<server>/.well-known/webfinger?resource=acct:<handle>@<server>`
returned 404 for both `monholt` and `monholtco` on all six servers.
`/api/v1/accounts/lookup?acct=<handle>` returned "Record not found" for both on
iosdev.space and mastodon.social. As a control, known accounts returned 200
(`ymaoka@iosdev.space`, `Gargron@mastodon.social`), so the 404s mean the handles
are free. (A suspended or deleted name can still be reserved without showing up;
only the sign-up form confirms it.)

Brand accounts already on iosdev.space (seen in its #introduction timeline, read
2026-11-29): @MartianCraft (an iOS agency, "official Mastodon account"),
@telemetrydeck and @tact (products), @waitingforreview (a podcast). So a maker
brand handle is accepted there in practice.

### Hashtags (mastodon.social `/api/v1/tags/<tag>`, read 2026-11-29, last 7 days)

| Tag | Posts | Accounts |
|---|---|---|
| #IndieDev | 1,156 | 768 |
| #macOS | 482 | 346 |
| #BuildInPublic | 475 | 299 |
| #introduction | 180 | 174 |
| #iOSDev | 104 | 86 |
| #SwiftUI | 62 | 47 |

These are what mastodon.social's server sees federated, not the whole fediverse.
#IndieDev is mixed with game developers (GUESS, from the name and volume; not
checked post by post).

### How #introduction posts are written (iosdev.space `/api/v1/timelines/tag/introduction?local=true`, read 2026-11-29)

Real examples read:
- https://iosdev.space/@yurybrei/117610588342692618 (2026-11-13): name, years as
  a developer, "now building indie iOS and Mac apps", what he spends his time on
  (ASO), the app he is building, an offer to help, one question to the reader,
  then tags `#Introduction #iOSDev #ASO`.
- https://iosdev.space/@NeonRost/117477646449411267 (2026-10-21): "I build small,
  free, open-source Mac apps in Swift", then one line per app saying what it does
  for you, "No accounts, no tracking", a GitHub link, then tags
  `#introduction #macOS #Swift #SwiftUI #OpenSource #indiedev`.
- https://iosdev.space/@slooft/117477459527855561 (2026-10-21): name and place,
  "I build apps in my spare time under the name slooft", the two apps with what
  each does, "This is my personal account, where I'll share app updates, Swift
  discoveries, and side-project stories", the site link, then tags.
- https://iosdev.space/@igor/117268917122809284 (2026-09-14): one app, what it
  does, a concrete fact from this week (App Review took seven hours, the first
  wait was eight days), what he will post ("engineering gotchas and the App Store
  numbers"), "Say hi if you do networking on iOS too."

The pattern: first person, a person's name even under a studio name, apps in one
line each by what they do, what the account will post, an open invitation to
talk, and 3 to 6 tags at the end. The posts with the most engagement carry a real
detail (numbers, a review time) rather than a slogan. Follower counts on these
are small (0 to 22), so an introduction alone brings little reach.

## Bluesky

**Sign-up.** Sign up at https://bsky.app (bsky.social/about/faq, read 2026-11-29:
"No invites required!"). The fields come from the app's own source,
bluesky-social/social-app `src/screens/Signup/` (read 2026-11-29 via GitHub):
step 1 (`StepInfo`) asks for a hosting provider (default bsky.social), Email,
Password, Date of birth, and an Invite code only "Required for this provider";
step 2 (`StepHandle`) picks the handle; step 3 (`StepCaptcha`) is a captcha the
owner must pass himself.

**Handle availability** (`public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle`,
read 2026-11-29): `monholtco.bsky.social`, `monholt.bsky.social`,
`matsuokengo.com` and `monholt.matsuokengo.com` all return "Unable to resolve
handle", so none is taken. Control: `pfrazee.com` resolved to a DID. `dig TXT
_atproto.matsuokengo.com` returned nothing and
`https://matsuokengo.com/.well-known/atproto-did` returned 404, so the domain is
not linked to any account yet.

**Custom domain handle: how it is set** (bsky.social/about/blog/4-28-2023-domain-handle-tutorial,
read 2026-11-29): Settings > Account > Handle > "I have my own domain". Add a DNS
TXT record named `_atproto` (for a subdomain such as `monholt.matsuokengo.com`,
`_atproto.monholt`) with value `did=did:plc:<your DID>`, then press "Verify DNS
Record". Or serve the DID as plain text at
`https://<handle>/.well-known/atproto-did` with 200. The account is created first
under a `.bsky.social` handle, then switched; the old one is freed.

**Is a custom domain the norm for makers?** Counted from starter-pack member lists
(`app.bsky.graph.getStarterPack` and `getList`, read 2026-11-29):
- "Apple Developers 🍎" by mergesort.me: 49 of 99 members on their own domain
  (steipete.me, krausefx.com, hey.jaywilson.zip ...).
- "Indie Apple Platform Developers" by jeehut.bsky.social: 47 of 99.
- "Indie Apps" by ryanashcraft.com (app accounts): 64 of 96, mostly the app's own
  domain (odio.app, cardpointers.com, everywordapp.com ...).

So about half of Apple developers and two thirds of indie app accounts use their
own domain. It works as Bluesky's verification badge for a brand, since only the
domain owner can set it.

**Starter packs iOS devs use** (`app.bsky.graph.searchStarterPacks`, read 2026-11-29),
with all-time joins: "Apple Developers I" by mergesort.me (23), "Apple Developers
II" by mergesort.me, "Swift / iOS Community" parts 1 and 2 by peterfriese.dev,
"Indie Apple Platform Developers" by jeehut.bsky.social, "Indie Apps" by
ryanashcraft.com, "macOS & iOS Devs" by zottmann.dev, "Apple Developers" by
useyourloaf.com, "Swift Folks (and feeds)" by iamkonstantin.eu. Joins are small;
the packs matter more as a list of who to follow and who might add you.
"Indie Apps" is the pack where a product account like Undirect fits.

**Feeds** (`app.bsky.unspecced.getPopularFeedGenerators`, read 2026-11-29):
"Mac & iOS Dev" by mackuba.eu, 274 likes, "Posts from Mac/iOS/Swift developers
building apps for Apple platforms" (the leading one); "Indie Dev" by
idreesinc.com, 347 likes; "Indie Devs & Games" by patrickhenschel.de, 975 likes
(mixed with games). How mackuba's feed picks posts is not in his public
`bluesky-feeds-rb` repo (read 2026-11-29); GUESS: keyword matching on Swift, iOS
and Mac developer terms.

## Japanese teardown: Zenn, note or Qiita

### Zenn

- https://zenn.dev/guideline (read 2026-11-29): "製品や採用の宣伝が主目的の投稿は避けてください。"
  Zenn wants promotion kept to a minimum, the example given being a fixed
  message at the end of the article. Also warned against: clickbait titles that
  promise more than the article delivers, and AI text posted unchecked or in bulk.
  There is no rule requiring a disclosure tag for your own product.
- https://zenn.dev/terms (read 2026-11-29), 第4条第1項第15号 forbids
  "広告または採用を主な目的としたコンテンツを投稿する行為". Nothing forbids
  writing about your own app; the test is the article's main purpose.
- https://zenn.dev/tech-or-idea (read 2026-11-29): Tech is for "実際に動かして検証した内容や自身の技術的洞察";
  Idea is for career, management and abstract summaries. For your own product:
  "アーキテクチャや内部実装など技術的な深掘りが主の場合はTechを選び、サービスや機能の紹介が主の場合はIdeaを選びます。"
  Zenn may change the type without notice. A teardown of how the fake × button
  works, with code, is Tech.
- https://zenn.dev/zenn/articles/zenn-cli-guide (read 2026-11-29): front matter
  `type: "tech" | "idea"`, `topics` up to five ("トピック（5つまで）"), and one
  emoji as the cover.
- Topic sizes (`zenn.dev/api/topics/<name>`, read 2026-11-29, article count):
  javascript 14,036; 個人開発 12,125; security 7,708; ios 6,258; swift 5,089;
  html 4,325; frontend 3,345; web 3,173; chrome 960; browser 320; safari 179.
  Suggested five for the teardown: `javascript`, `security`, `browser`, `safari`,
  `個人開発` (GUESS that this mix is best: big topics bring readers, small ones
  make the article easy to find; not tested).

### Qiita

- https://help.qiita.com/ja/articles/qiita-community-guideline (read 2026-11-29):
  "宣伝や販売を主目的とした記事投稿は、別途利用規約で承諾されていない場合は行わないでください。"
  and explicitly "自社や自作の技術的な解説等を主目的としている記事は、宣伝や販売には当たりません。"
  Articles should bring engineers reusable technical information. No disclosure
  tag is required.

### note

- https://www.help-note.com/hc/ja/articles/4409925863193 (コミュニティガイドライン,
  read 2026-11-29 in Chrome; WebFetch got 403): open to "アマチュア、プロ、個人、法人"
  alike; bans spam, misleading claims such as 「必ずもうかる」, breaches of the
  Premiums and Representations Act (景品表示法), and points to a separate page on
  superlatives and "No.1" claims. Nothing bans writing about your own product.
  Paid or commissioned posts must say so (search result summarising
  help-note.com; that page itself not opened, so GUESS on the exact wording).
- note is a general writing platform: a tech teardown there has no tech-only
  audience and no topic system like Zenn's.

### Hatena Bookmark

- Official, https://hatena.zendesk.com/hc/ja/articles/900001839846 (read
  2026-11-29 in Chrome): new entries are picked by "独自のアルゴリズム". "サービス開始当初は3ブックマークで注目エントリーとして掲載されていましたが、現在はそのような仕様ではありません。"
  Bookmark count is not the only signal, so no fixed number guarantees a listing.
  Hatena publishes no threshold for 人気エントリー either (none found this run).
- Measured, `b.hatena.ne.jp/entrylist/it.rss` and `hotentry/it.rss` (read
  2026-11-29): the 30 current テクノロジー new entries had 3 to 390 bookmarks,
  median 30; the 30 current hot entries had 4 to 390, median 38. The count is
  today's total, not the count when an entry first appeared.
- Measured, the daily テクノロジー hot-entry archives
  `b.hatena.ne.jp/hotentry/it/20261122` to `20261128` (read 2026-11-29): 41 to 53
  entries a day; the lowest entry each day had 7 to 22 users, most days about 20.
  Domains over those seven days: speakerdeck.com 33, **zenn.dev 25**,
  itmedia.co.jp 23, gigazine.net 21, togetter.com 14, **note.com 9**,
  github.com 8, **qiita.com 7** (counted from the same pages). Zenn
  articles listed ranged from 19 to 626 users. One close match to our topic:
  https://zenn.dev/akagumi/articles/catch-all-phishing-invisible-chars, a
  security teardown of invisible characters in phishing, at 122 users.
- Unofficial: many blogs say three bookmarks in a short time was enough for a new
  entry (z-gardening.hatenablog.com 2020, sukeblog.com 2018, from search
  snippets, not opened). Hatena's own page says this is out of date. Bookmarking
  your own post from several accounts is banned (from search snippets; the terms
  themselves not read, GUESS on wording).

## Recommendation

**Mastodon: iosdev.space, handle @monholtco** (free on every server checked). It
is the one server built for Swift and Apple developers, sign-up is open with
approval, the question is "Why do you want to join?", and maker brand accounts
(MartianCraft, TelemetryDeck, Tact) already live there. Its admins' disabled rule
shows they expect a maker documenting the work, not an app-only feed, which fits
"I" posts by the maker. It is small (282 monthly active), but federation carries
its posts and hashtags to every server. mastodon.social is the fallback (open,
no approval, 269k active, no promotion rule). Skip hachyderm.io (brand accounts
need prior approval and payment), mas.to (invite only, bans commercial
promotion) and indieweb.social (bans excessive self-promotion, off-topic).
mstdn.jp is only for a later Japanese-language account.

**Bluesky: sign up, then switch to the domain handle `matsuokengo.com`** (or
`monholt.matsuokengo.com`). Both are free and the domain is not linked yet. Half
of Apple developers and two thirds of indie app accounts in the leading starter
packs use their own domain, and it proves the account belongs to the site.
`monholtco.bsky.social` is free as a fallback. Follow from "Apple Developers
I/II", "Indie Apple Platform Developers" and "Indie Apps", and post where the
"Mac & iOS Dev" feed picks posts up.

**Teardown: Zenn, type Tech.** Over a measured week of Hatena テクノロジー hot entries
Zenn had 25 entries, against 9 for note and 7 for Qiita. A teardown with working
code is exactly what its Tech type describes, and its rules allow writing about
your own app if the technique is the main subject and the product comes in only
at the end. Qiita's rules are just as clear ("自作の技術的な解説" is not
promotion) but it reached Hatena's hot list less often. note suits a story post,
not code.
