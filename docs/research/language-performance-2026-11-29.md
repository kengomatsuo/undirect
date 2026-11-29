# Video views by language, Nov 18-29 2026

Read 2026-11-29 11:22 WIB. Instagram, Facebook, Threads: Graph API (50 posts each). YouTube: Data API via `claude-house-rules/scripts/youtube.ts`. TikTok and X: Monholt HQ D1 table `posts_seen` (`bunx wrangler d1 execute monholt-hq --remote --json --command "SELECT ... FROM posts_seen WHERE at >= '2026-11-18'"`). 82 video posts. Language from the caption or title (kana/kanji = ja; Indonesian keywords = id; else en), checked 15/15 against the post log.

## Answer

Japanese is not clearly ahead. Indonesian is.

- Same film in en and ja, 17 matched sets: ja 1,181 views vs en 894 (1.32x), but the median set ratio is 0.60 and ja won only 5 of 17. Three wins carry it: Instagram address film 148 vs 11, YouTube Short bank film 232 vs 24, TikTok bank film 192 vs 61. The same ja YouTube Short got 1, 122 and 232 views on three uploads.
- Indonesian vs English, 17 sets: 2,777 vs 905 (3.07x), id won 10 of 17. On YouTube Shorts the Indonesian bank film got 265, 457, 510 and 954 views, against 24-190 for English. The 954 is the biggest single video Monholt has.
- Japanese does well on Instagram Reels (median 134 vs 19 en) and TikTok (112 vs 79). On Facebook, Threads and X it is at or below English.
- Sample: 18 ja videos from 2 films, 3 per big platform, on accounts with 0-35 followers. A hint, not a result.

## Median views by language

| Platform | en (n, median) | ja (n, median) | id (n, median) |
|---|---|---|---|
| YouTube Shorts | 8, 58 | 4, 125 | 4, 484 |
| YouTube long | 6, 8 | 3, 6 | 3, 13 |
| Instagram Reels | 8, 19 | 3, 134 | 4, 58 |
| TikTok video | 7, 79 | 3, 112 | 3, 75 |
| Facebook Reels | 6, 36 | 2, 6 | 2, 22 |
| Threads video | 9, 1 | 2, 0 | 2, 8 |
| X video | 4, 10 | 1, 9 | none |

## What follows

- YouTube Shorts: an Indonesian cut of every film, first.
- Instagram Reels and TikTok: Japanese and Indonesian cuts beside English.
- Facebook, Threads, X: English only is enough.
- Audience countries are not in these APIs: YouTube Studio > Analytics > Audience > Geography; TikTok Studio > Analytics > Viewers; Business Suite Insights > Audience (Meta and TikTok show them from about 100 followers).

## Every video post

| Platform | Fmt | Lang | Posted WIB | Age d | Views | Likes | Views/day | Film |
|---|---|---|---|---|---|---|---|---|
| Facebook | reel | en | 11-20 19:15 | 8.7 | 44 | 0 | 5 | cutling-bank |
| Facebook | reel | id | 11-20 19:20 | 8.7 | 17 | 0 | 2 | cutling-bank |
| Facebook | reel | en | 11-20 19:29 | 8.7 | 23 | 0 | 3 | undirect-redirect |
| Facebook | reel | id | 11-20 19:33 | 8.7 | 27 | 0 | 3 | undirect-redirect |
| Facebook | reel | ja | 11-20 19:47 | 8.6 | 5 | 0 | 1 | cutling-bank |
| Facebook | reel | en | 11-23 07:38 | 6.2 | 206 | 0 | 33 | undirect-fivetabs |
| Facebook | reel | en | 11-25 07:23 | 4.2 | 50 | 0 | 12 | cutling-address |
| Facebook | reel | en | 11-27 08:03 | 2.1 | 28 | 0 | 13 | undirect-nextchapter |
| Facebook | reel | ja | 11-27 10:17 | 2.0 | 8 | 0 | 4 | cutling-address |
| Facebook | reel | en | 11-28 23:34 | 0.5 | 28 | 0 | 57 | undirect-casino |
| Instagram | reel | en | 11-18 22:07 | 10.6 | 16 | 0 | 2 | undirect-redirect |
| Instagram | reel | id | 11-18 22:11 | 10.5 | 51 | 2 | 5 | undirect-redirect |
| Instagram | reel | en | 11-18 22:14 | 10.5 | 119 | 0 | 11 | cutling-bank |
| Instagram | reel | id | 11-18 22:17 | 10.5 | 125 | 2 | 12 | cutling-bank |
| Instagram | reel | ja | 11-18 22:20 | 10.5 | 111 | 0 | 11 | cutling-bank |
| Instagram | reel | en | 11-20 19:15 | 8.7 | 139 | 1 | 16 | cutling-bank |
| Instagram | reel | id | 11-20 19:19 | 8.7 | 36 | 0 | 4 | cutling-bank |
| Instagram | reel | en | 11-20 19:29 | 8.7 | 21 | 0 | 2 | undirect-redirect |
| Instagram | reel | id | 11-20 19:33 | 8.7 | 66 | 2 | 8 | undirect-redirect |
| Instagram | reel | ja | 11-20 19:47 | 8.6 | 134 | 1 | 15 | cutling-bank |
| Instagram | reel | en | 11-23 07:38 | 6.2 | 93 | 2 | 15 | undirect-fivetabs |
| Instagram | reel | en | 11-25 07:23 | 4.2 | 11 | 1 | 3 | cutling-address |
| Instagram | reel | en | 11-27 08:03 | 2.1 | 17 | 0 | 8 | undirect-nextchapter |
| Instagram | reel | ja | 11-27 10:18 | 2.0 | 148 | 0 | 72 | cutling-address |
| Instagram | reel | en | 11-28 23:34 | 0.5 | 1 | 0 | 2 | undirect-casino |
| Threads | video | en | 11-20 19:11 | 8.7 | 2 | 0 | 0 | cutling-bank |
| Threads | video | id | 11-20 19:15 | 8.7 | 10 | 0 | 1 | cutling-bank |
| Threads | video | en | 11-20 19:19 | 8.7 | 0 | 0 | 0 | undirect-redirect |
| Threads | video | id | 11-20 19:23 | 8.7 | 6 | 0 | 1 | undirect-redirect |
| Threads | video | ja | 11-20 19:44 | 8.7 | 0 | 0 | 0 | cutling-bank |
| Threads | video | en | 11-23 00:04 | 6.5 | 8 | 0 | 1 | other |
| Threads | video | en | 11-23 02:04 | 6.4 | 1 | 0 | 0 | other |
| Threads | video | en | 11-23 07:43 | 6.2 | 1 | 0 | 0 | undirect-fivetabs |
| Threads | video | en | 11-24 00:04 | 5.5 | 9 | 0 | 2 | other |
| Threads | video | en | 11-25 07:29 | 4.2 | 12 | 0 | 3 | cutling-address |
| Threads | video | en | 11-27 08:11 | 2.1 | 0 | 0 | 0 | undirect-nextchapter |
| Threads | video | ja | 11-27 10:13 | 2.0 | 1 | 0 | 0 | cutling-address |
| Threads | video | en | 11-28 23:39 | 0.5 | 1 | 0 | 2 | undirect-casino |
| TikTok | video | ja | 11-18 18:03 | 10.7 | 112 | 3 | 10 | cutling-bank |
| TikTok | video | en | 11-18 21:58 | 10.6 | 79 | 0 | 7 | undirect-redirect |
| TikTok | video | id | 11-18 22:01 | 10.6 | 85 | 1 | 8 | undirect-redirect |
| TikTok | video | en | 11-20 19:12 | 8.7 | 61 | 0 | 7 | cutling-bank |
| TikTok | video | id | 11-20 19:15 | 8.7 | 57 | 0 | 7 | cutling-bank |
| TikTok | video | en | 11-20 19:19 | 8.7 | 158 | 3 | 18 | undirect-redirect |
| TikTok | video | id | 11-20 19:23 | 8.7 | 75 | 0 | 9 | undirect-redirect |
| TikTok | video | ja | 11-20 19:45 | 8.6 | 192 | 9 | 22 | cutling-bank |
| TikTok | video | en | 11-23 07:35 | 6.2 | 164 | 1 | 27 | undirect-fivetabs |
| TikTok | video | en | 11-25 07:25 | 4.2 | 119 | 4 | 29 | cutling-address |
| TikTok | video | en | 11-27 07:55 | 2.1 | 56 | 0 | 26 | undirect-nextchapter |
| TikTok | video | ja | 11-27 20:05 | 1.6 | 71 | 2 | 44 | cutling-address |
| TikTok | video | en | 11-28 23:25 | 0.5 | 0 | 0 | 0 | undirect-casino |
| X | video | en | 11-23 16:15 | 5.8 | 17 | 0 | 3 | undirect-fivetabs |
| X | video | en | 11-26 11:13 | 3.0 | 8 | 0 | 3 | cutling-address |
| X | video | ja | 11-27 10:07 | 2.0 | 9 | 0 | 4 | cutling-address |
| X | video | en | 11-27 15:45 | 1.8 | 5 | 0 | 3 | undirect-nextchapter |
| X | video | en | 11-28 15:15 | 0.8 | 11 | 0 | 13 | undirect-casino |
| YouTube | short | id | 11-18 16:58 | 10.8 | 457 | 3 | 42 | cutling-bank |
| YouTube | short | en | 11-18 17:14 | 10.8 | 31 | 0 | 3 | cutling-bank |
| YouTube | short | ja | 11-18 17:25 | 10.7 | 122 | 0 | 11 | cutling-bank |
| YouTube | long | en | 11-18 18:11 | 10.7 | 25 | 0 | 2 | cutling-bank |
| YouTube | long | id | 11-18 20:51 | 10.6 | 3 | 0 | 0 | cutling-bank |
| YouTube | long | ja | 11-18 21:12 | 10.6 | 12 | 0 | 1 | cutling-bank |
| YouTube | short | en | 11-18 21:28 | 10.6 | 83 | 1 | 8 | undirect-redirect |
| YouTube | short | id | 11-18 21:31 | 10.6 | 265 | 1 | 25 | undirect-redirect |
| YouTube | long | en | 11-18 21:38 | 10.6 | 23 | 0 | 2 | undirect-redirect |
| YouTube | long | id | 11-18 21:44 | 10.6 | 20 | 0 | 2 | undirect-redirect |
| YouTube | long | en | 11-20 14:12 | 8.9 | 14 | 0 | 2 | cutling-bank |
| YouTube | long | id | 11-20 14:12 | 8.9 | 13 | 1 | 1 | cutling-bank |
| YouTube | long | ja | 11-20 14:37 | 8.9 | 6 | 0 | 1 | cutling-bank |
| YouTube | short | en | 11-20 15:03 | 8.8 | 43 | 0 | 5 | cutling-bank |
| YouTube | short | id | 11-20 16:12 | 8.8 | 510 | 4 | 58 | cutling-bank |
| YouTube | short | ja | 11-20 16:36 | 8.8 | 1 | 0 | 0 | cutling-bank |
| YouTube | short | en | 11-20 19:04 | 8.7 | 24 | 0 | 3 | cutling-bank |
| YouTube | short | id | 11-20 19:04 | 8.7 | 954 | 11 | 110 | cutling-bank |
| YouTube | short | ja | 11-20 19:37 | 8.7 | 232 | 2 | 27 | cutling-bank |
| YouTube | short | en | 11-23 07:51 | 6.1 | 79 | 0 | 13 | undirect-fivetabs |
| YouTube | long | en | 11-23 23:23 | 5.5 | 2 | 0 | 0 | undirect-fivetabs |
| YouTube | short | en | 11-25 07:47 | 4.1 | 190 | 0 | 46 | cutling-address |
| YouTube | long | en | 11-25 23:11 | 3.5 | 2 | 0 | 1 | cutling-address |
| YouTube | short | en | 11-27 08:19 | 2.1 | 72 | 0 | 34 | undirect-nextchapter |
| YouTube | short | ja | 11-27 19:37 | 1.7 | 128 | 0 | 77 | cutling-address |
| YouTube | long | ja | 11-27 20:13 | 1.6 | 1 | 0 | 1 | cutling-address |
| YouTube | long | en | 11-28 22:37 | 0.5 | 0 | 0 | 0 | undirect-nextchapter |
| YouTube | short | en | 11-28 23:47 | 0.5 | 39 | 0 | 81 | undirect-casino |

| Platform | Lang | n | median views | mean views | median views/day | total views |
|---|---|---|---|---|---|---|
| Facebook | en | 6 | 36 | 63 | 13 | 379 |
| Facebook | ja | 2 | 6 | 6 | 2 | 13 |
| Facebook | id | 2 | 22 | 22 | 3 | 44 |
| Instagram | en | 8 | 19 | 52 | 5 | 417 |
| Instagram | ja | 3 | 134 | 131 | 15 | 393 |
| Instagram | id | 4 | 58 | 70 | 6 | 278 |
| Threads | en | 9 | 1 | 4 | 0 | 34 |
| Threads | ja | 2 | 0 | 0 | 0 | 1 |
| Threads | id | 2 | 8 | 8 | 1 | 16 |
| TikTok | en | 7 | 79 | 91 | 18 | 637 |
| TikTok | ja | 3 | 112 | 125 | 22 | 375 |
| TikTok | id | 3 | 75 | 72 | 8 | 217 |
| X | en | 4 | 10 | 10 | 3 | 41 |
| X | ja | 1 | 9 | 9 | 4 | 9 |
| YouTube | en | 14 | 28 | 45 | 3 | 627 |
| YouTube | ja | 7 | 12 | 72 | 1 | 502 |
| YouTube | id | 7 | 265 | 317 | 25 | 2222 |
| ALL | en | 48 | 23 | 44 | 3 | 2135 |
| ALL | ja | 18 | 42 | 72 | 7 | 1293 |
| ALL | id | 18 | 54 | 154 | 6 | 2777 |

| Platform | Film | Fmt | posted (WIB) | en | ja | id | ja/en | id/en |
|---|---|---|---|---|---|---|---|---|
| Facebook | cutling-address | reel | 11-25 | 50 (25 07h, 4.2d) | 8 (27 10h, 2.0d) | - | 0.2x | - |
| Facebook | cutling-bank | reel | 11-20 | 44 (20 19h, 8.7d) | 5 (20 19h, 8.6d) | 17 (20 19h, 8.7d) | 0.1x | 0.4x |
| Facebook | undirect-redirect | reel | 11-20 | 23 (20 19h, 8.7d) | - | 27 (20 19h, 8.7d) | - | 1.2x |
| Instagram | cutling-address | reel | 11-25 | 11 (25 07h, 4.2d) | 148 (27 10h, 2.0d) | - | 13.5x | - |
| Instagram | cutling-bank | reel | 11-18 | 119 (18 22h, 10.5d) | 111 (18 22h, 10.5d) | 125 (18 22h, 10.5d) | 0.9x | 1.1x |
| Instagram | cutling-bank | reel | 11-20 | 139 (20 19h, 8.7d) | 134 (20 19h, 8.6d) | 36 (20 19h, 8.7d) | 1.0x | 0.3x |
| Instagram | undirect-redirect | reel | 11-18 | 16 (18 22h, 10.6d) | - | 51 (18 22h, 10.5d) | - | 3.2x |
| Instagram | undirect-redirect | reel | 11-20 | 21 (20 19h, 8.7d) | - | 66 (20 19h, 8.7d) | - | 3.1x |
| Threads | cutling-address | video | 11-25 | 12 (25 07h, 4.2d) | 1 (27 10h, 2.0d) | - | 0.1x | - |
| Threads | cutling-bank | video | 11-20 | 2 (20 19h, 8.7d) | 0 (20 19h, 8.7d) | 10 (20 19h, 8.7d) | 0.0x | 5.0x |
| Threads | undirect-redirect | video | 11-20 | 0 (20 19h, 8.7d) | - | 6 (20 19h, 8.7d) | - | - |
| TikTok | cutling-address | video | 11-25 | 119 (25 07h, 4.2d) | 71 (27 20h, 1.6d) | - | 0.6x | - |
| TikTok | cutling-bank | video | 11-20 | 61 (20 19h, 8.7d) | 192 (20 19h, 8.6d) | 57 (20 19h, 8.7d) | 3.1x | 0.9x |
| TikTok | undirect-redirect | video | 11-18 | 79 (18 21h, 10.6d) | - | 85 (18 22h, 10.6d) | - | 1.1x |
| TikTok | undirect-redirect | video | 11-20 | 158 (20 19h, 8.7d) | - | 75 (20 19h, 8.7d) | - | 0.5x |
| X | cutling-address | video | 11-26 | 8 (26 11h, 3.0d) | 9 (27 10h, 2.0d) | - | 1.1x | - |
| YouTube | cutling-address | long | 11-25 | 2 (25 23h, 3.5d) | 1 (27 20h, 1.6d) | - | 0.5x | - |
| YouTube | cutling-address | short | 11-25 | 190 (25 07h, 4.1d) | 128 (27 19h, 1.7d) | - | 0.7x | - |
| YouTube | cutling-bank | long | 11-18 | 25 (18 18h, 10.7d) | 12 (18 21h, 10.6d) | 3 (18 20h, 10.6d) | 0.5x | 0.1x |
| YouTube | cutling-bank | long | 11-20 | 14 (20 14h, 8.9d) | 6 (20 14h, 8.9d) | 13 (20 14h, 8.9d) | 0.4x | 0.9x |
| YouTube | cutling-bank | short | 11-18 | 31 (18 17h, 10.8d) | 122 (18 17h, 10.7d) | 457 (18 16h, 10.8d) | 3.9x | 14.7x |
| YouTube | cutling-bank | short | 11-20 | 43 (20 15h, 8.8d) | 1 (20 16h, 8.8d) | 510 (20 16h, 8.8d) | 0.0x | 11.9x |
| YouTube | cutling-bank | short | 11-20 | 24 (20 19h, 8.7d) | 232 (20 19h, 8.7d) | 954 (20 19h, 8.7d) | 9.7x | 39.8x |
| YouTube | undirect-redirect | long | 11-18 | 23 (18 21h, 10.6d) | - | 20 (18 21h, 10.6d) | - | 0.9x |
| YouTube | undirect-redirect | short | 11-18 | 83 (18 21h, 10.6d) | - | 265 (18 21h, 10.6d) | - | 3.2x |
ja/en over 17 matched sets with en>0: median ratio 0.60, ratios [0.0, 0.0, 0.1, 0.1, 0.2, 0.4, 0.5, 0.5, 0.6, 0.7, 0.9, 1.0, 1.1, 3.1, 3.9, 9.7, 13.5], ja/id-wins 5
id/en over 17 matched sets with en>0: median ratio 1.08, ratios [0.1, 0.3, 0.4, 0.5, 0.9, 0.9, 0.9, 1.1, 1.1, 1.2, 3.1, 3.2, 3.2, 5.0, 11.9, 14.7, 39.8], ja/id-wins 10
pooled ja vs en over 17 sets: 1181 vs 894 views = 1.32x
pooled id vs en over 18 sets: 2777 vs 905 views = 3.07x

YouTube by format
  short en: n=8 views=[24, 31, 39, 43, 72, 79, 83, 190] median=58
  short ja: n=4 views=[1, 122, 128, 232] median=125
  short id: n=4 views=[265, 457, 510, 954] median=484
  long en: n=6 views=[0, 2, 2, 14, 23, 25] median=8
  long ja: n=3 views=[1, 6, 12] median=6
  long id: n=3 views=[3, 13, 20] median=13

Per-platform, ja views list vs en views list (video, all)
  Facebook en: n=6 [23, 28, 28, 44, 50, 206]
  Facebook ja: n=2 [5, 8]
  Facebook id: n=2 [17, 27]
  Instagram en: n=8 [1, 11, 16, 17, 21, 93, 119, 139]
  Instagram ja: n=3 [111, 134, 148]
  Instagram id: n=4 [36, 51, 66, 125]
  Threads en: n=9 [0, 0, 1, 1, 1, 2, 8, 9, 12]
  Threads ja: n=2 [0, 1]
  Threads id: n=2 [6, 10]
  TikTok en: n=7 [0, 56, 61, 79, 119, 158, 164]
  TikTok ja: n=3 [71, 112, 192]
  TikTok id: n=3 [57, 75, 85]
  X en: n=4 [5, 8, 11, 17]
  X ja: n=1 [9]
  YouTube en: n=8 [24, 31, 39, 43, 72, 79, 83, 190]
  YouTube ja: n=4 [1, 122, 128, 232]
  YouTube id: n=4 [265, 457, 510, 954]
