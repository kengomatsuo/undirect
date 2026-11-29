# Are Monholt's accounts held down, how they recover, and what real-user activity grows them

Card ASG283, researched 2026-11-29. Per platform: (1) what the platform's own status screen or a
checker shows for our account today, (2) how a limited account recovers, from the platform's help
pages, (3) whether following, liking and commenting like a real user brings a new business account
followers and views, and how much is allowed. Each line names its source; anything without one is
marked GUESS. Written as findings land. Nothing was changed, posted, liked, followed or commented
from any account while reading.

Earlier research this builds on: `x-account-health-and-practice.md` (X code and policy, 2026-11-21),
`x-reach-drop-2026-11-25.md`, `threads-brand-growth.md`, `short-video-platforms.md`,
`youtube-reach-2026-11-20.md`, `language-performance-2026-11-29.md` (every video's views to Nov 29).

## Baseline: views per post, Nov 18-29 (from `language-performance-2026-11-29.md`)

| Platform | Median views per video | Best | Followers (about) |
|---|---|---|---|
| YouTube Shorts | en 58, ja 125, id 484 | 954 (id bank film, 4th upload) | under 35 |
| TikTok | en 79, ja 112, id 75 | 207 | under 35 |
| Instagram Reels | en 19, ja 134, id 58 | 148 | under 35 |
| Facebook Reels | en 36 | 206 | 0-few |
| Threads video | about 1 | 12 | 1 (Nov 25) |
| X | originals 0-38 impressions | 85 | 4 (Nov 25) |

Stills (photos, carousels) on Instagram and Facebook drew 0-1 views; they go to followers, and there
are none (`x-reach-drop-2026-11-25.md`).

## 1. What each account's own screens show today (2026-11-29, Chrome, signed in)

### Facebook Page "Monholt": not held down
- **Page recommendation: "Recommendable"**, with the text "Your Page is now in lists where we
  suggest Pages to new people." (Business Dashboard > Status > Page recommendation, read as the Page,
  facebook.com/settings/?tab=profile_recommendations.)
- Business Support Home (Account Quality): "No account or asset issues" in the last 30 days; the
  owner's account and the Monholt portfolio both "No advertising issues".
- Business Dashboard, last 28 days: 452 views, 1 engagement, 0 follows. Business Suite home: 0
  Facebook followers, 1 Instagram follower.
- One real limit, and it is on links, not reach: on Nov 29 Facebook refused App Store links because
  the Page was "out of link posts until Dec 1" (`social-posts.md`, Black Friday final days). That
  matches the test TechCrunch reported on 2025-12-17: professional accounts and Pages without Meta
  Verified capped at two organic link posts a month, links in comments not counted
  (`short-video-platforms.md`). So a Facebook link goes in a comment or the Page button.

### TikTok @monholt: not held down; one video shows 0 views
- TikTok Studio home: 1 follower, 0 following, 27 likes; last 7 days 2.8K video views (+234%), 2
  profile views, 24 likes.
- System Notifications (web inbox): only a Promote coupon, two new-device sign-ins and two notices
  about email and safe mode. No violation, removal or "not eligible for For You" notice.
- Posts list: 23 posts. Published videos and photo posts drew 56-222 views each (the Nov 21 intro
  207, Nov 24 carousel 222, Nov 26 address film 203). **The Nov 28 23:25 "× opened a casino" film
  shows 0 views, 0 play time after 21 hours** (its analytics page, hourly chart flat). No label on it
  in Studio. GUESS on cause: TikTok's own FYF page says a creator's analytics show when a video was
  "made ineligible for recommendation" (`short-video-platforms.md`), and none is shown, so the likely
  causes are a video still in review or one held for review. The same film is scheduled again for
  Dec 6 as a "re-post of Nov 28", and TikTok's integrity rules make "unoriginal or reused material
  without anything new" ineligible for the For You feed (community-guidelines/en/integrity-authenticity,
  quoted in `short-video-platforms.md`).
- TikTok's per-account "Account status" page is in the app only (Profile > menu > Settings and
  privacy > Account > Account status; TikTok newsroom, 2024-04-17, "Account Check" added beside the
  existing Account status page); the web settings have no such page. Not read today.

### YouTube @matsuokengo: not held down
- Studio dashboard: 35 subscribers (+3 in 28 days), 5K views and 31.6 watch hours in the last 28
  days. Latest Short (Nov 28 casino film): 39 views in its first 20.5 hours, average 186.7% viewed,
  "8 of 10" in the channel's ranking.
- Settings > Channel > Feature eligibility: Standard, Intermediate and Advanced features all
  "Enabled". YouTube removes Advanced features from a channel with a Community Guidelines strike
  (support.google.com/youtube/answer/9890437, read below), so the channel has none.
- Content > Shorts, Notices column: three Shorts carry "Other notices", which read "Claimed content
  was found in this video. This claim doesn't affect your video's visibility or features" (music
  claim). One private Nov 10 upload is "Blocked" (private, never published). Every other Short:
  "No notices. This video is reaching viewers".
- What does stand out: the same film is uploaded again and again. The Indonesian bank film is
  public four times (Nov 18 457 views, Nov 20 510, Nov 20 954, plus Nov 30 and Dec 7 scheduled),
  the Japanese one three times (122, 1, 232), the English one three times (31, 43, 24). See section
  2 on YouTube's reused-content rule.

### X @monholtco: one reply deboosted; the account is not banned
- Analytics (x.com/i/account_analytics): 11 followers, 7 of them verified; "Detailed engagement
  metrics become available once you reach 50 followers." Profile: 73 posts, blue check (Premium).
  Pinned Nov 21 intro: 123 views, 2 likes, 1 reply.
- **Under the Hood (x.com/i/jf/under_the_hood) opens but shows no report**: "To view this report
  during our pilot testing period, you need: 10 or more posts in the prior month; Account at least
  1 year old." Report period October 2026. So X's own label report cannot be read for this account
  until November 2027.
- Public checker (shadowban-api.yuzurisa.com, run twice 2026-11-29, control @levelsio):
  `ghost: ban false`, **`more_replies: ban true`**, search and typeahead `_error` (they error for
  every account since logged-out search closed). The deboosted reply is
  x.com/monholtco/status/2125474166631743815: Nov 25 06:18 UTC, text only "@anupamrjp" and an App
  Store link, on @anupamrjp's "What have you been building lately? Drop your project link." (read
  through X's public embed endpoint). On Nov 21 the same checker found no deboost on an earlier reply
  (`x-account-health-and-practice.md` section 3). A bare-link reply on a link-drop thread is the
  pattern X's policy names ("links shared without commentary") and the code's reply scorer drops
  for non-followers (`RiskyHighVizReply`, `DOWNRANK_SPAM_REPLY`; same file, section 2).
- No post on the profile or the replies tab carries a "Visibility limited" label (read 2026-11-29),
  so no post-level enforcement that X discloses to authors.

### Threads @monholtco: one reply removed as spam; reach since then near zero
- **Account Status > "Removed content and messaging issues" now carries a red mark** (it was clean
  on Nov 25 morning). Inside: "Some of your activity may go against Community Standards", 1 removed
  item: "We removed your comment", Nov 25 2026 04:10 UTC, "Why this happened: We don't allow people
  to take actions at high volume that might bother others. ... This goes against our Community
  Standards on spam." The removed reply was the 11:09 WIB answer to @mattjopete. "You have 175 days
  left to request a review."
- What came before it (`social-posts.md`, Threads reply work, Nov 25): from 10:36 to 11:09 WIB the
  account sent 8 replies, liked each post, followed 6 accounts and changed its bio, about one action
  a minute for half an hour, each reply 30-47 words.
- "Content lowered in feed" and "Features that you can't use" still carry the check mark.
- **Insights, last 30 days**: 194 views, 114 viewers (2 followers, 112 non-followers), net
  followers +1, 10 interactions. Per post, newest first: Nov 29 sale 1 view, Nov 28 casino 1, Nov
  27 sale 1, Nov 27 ja address 1, Nov 27 Next chapter 1, Nov 26 address 1, Nov 26 sale 3, Nov 25
  sale 4, **Nov 25 15:13 update post 26, Nov 25 address post 12**. So every post after the Nov 25
  removal has 1-4 views, against 12-26 before. GUESS: Threads did not mark the account "lowered in
  feed", yet posts after the spam removal reach almost no non-followers; with 2 followers, a post
  that gets no recommendation reach gets about 1 view. Whether the removal caused it or the posts
  simply drew no early interaction cannot be told from these screens.

### Instagram @monholtco: not read today
- Chrome's Instagram web session was on the owner's personal account. Switching to @monholtco asked
  for the password, and the switch signed the web session out; this session types no passwords, so
  Instagram's own Account Status (Settings > Account Status) was not read. **Chrome is now signed
  out of instagram.com** and needs the owner to sign in again (Meta Business Suite is unaffected).
- What is known: Business Suite shows 1 Instagram follower; Meta's Account Quality shows no account
  or asset issues for the portfolio; reels drew 1-148 views each, stills 0-1
  (`language-performance-2026-11-29.md`). Instagram's Account Status is the one screen that says
  whether the account "can be recommended" (help.instagram.com/539126347315373, section 2).

## 2. How a limited account recovers, from each platform's own pages

### Instagram
- Account Status (help.instagram.com/539126347315373, read in Chrome 2026-11-29): Settings > More
  info and support > Account Status lists removed content and "features you can't use", with
  Request a review on each; "In most cases, you'll get a warning before losing access".
- Recommendation eligibility (creators.instagram.com/recommendations-and-originality, 2024-04-30,
  read in Chrome): "If an account repeatedly posts content that violates our guidelines, the account
  may be ineligible for recommendation for a period of time"; creators "use account status to
  understand what content may be ineligible ..., delete content affecting their account and appeal".
  Aggregator accounts "can become eligible for recommendations again after enough time has passed
  since the last time they posted unoriginal content". Not recommendable: "clickbait or engagement
  bait" and "unoriginal content that is largely repurposed from another source".
- Same page: every eligible reel "is shown to a small audience ... regardless of whether they
  follow the account", and the best performers go to wider groups. So a zero-follower account still
  gets a first audience for each original reel; that is what the 90-148-view reels were.
- Own re-posts: Mosseri (about.instagram.com, "Instagram Ranking Explained", 2023-05-31) makes less
  visible "reels that have already been posted on Instagram", and the trial-reels help page warns of
  "limited reach if Instagram detects that you've previously shared the same content"
  (`short-video-platforms.md`). Our re-posts of the Nov 20 films fall under this.

### Facebook
- Page recommendation status lives at Business Dashboard > Status (read above). Meta's April 2025
  crackdown (about.fb.com/news/2025/04/cracking-down-spammy-content-facebook/; TechCrunch
  2025-04-24): lower reach and no monetisation for accounts that "game" distribution: long captions
  unrelated to the post, more than 5 hashtags ("no more than 5 hashtags performs best"), coordinated
  fake engagement. July 2025 (creators.facebook.com/blog/combating-unoriginal-content): "if our
  systems detect duplicate videos on Facebook, we will reduce the distribution of the copies".
- Meta Community Standards, Spam (transparency.meta.com/policies/community-standards/spam, read
  2026-11-29): not allowed "Posting, sharing, engaging with content or creating accounts ... at very
  high frequencies", and restrictions may come "at lower frequencies" with other signs such as
  "posting repetitive content". No number is published.

### Threads
- Account Status (Settings > Account Status) shows removals and "Content lowered in feed"; each
  removal has Request a review (ours: 175 days left). The removal notice's own advice is only to
  follow the Community Standards; it names no waiting period.
- The rule cited on our removal: Meta's spam standard above (high-frequency actions). Threads and
  Instagram share Meta's Community Standards and Accounts Centre; whether a Threads spam removal
  touches Instagram is not stated anywhere read (GUESS: no, each app's Account Status is separate).

### TikTok
- FYF standards (tiktok.com/community-guidelines/en/fyf-standards, fetched 2026-11-29): an
  ineligible video can still be found "through search or by going to a creator's account";
  analytics show "if there were any made ineligible for recommendation"; "If a video isn't getting
  many views, it also doesn't necessarily mean it broke a rule."
- Integrity and authenticity (tiktok.com/community-guidelines/en/integrity-authenticity, fetched
  2026-11-29): no "trade of services that artificially boost engagement", "We strictly prohibit
  automation tools, scripts", fake likes and followers removed; a restricted account may be limited
  in its "ability to post new content, appear in top search results, or in the FYF". No numbers.
- Account-level ineligibility after repeated ineligible posts, and its review, are in the app's
  Account status page (TikTok newsroom 2024-04-17); no duration is published.

### YouTube
- Strikes (support.google.com/youtube/answer/2802032, fetched 2026-11-29): "the first violation is
  typically only a warning"; after an optional policy training the warning "will expire after 90
  days"; a strike lasts 90 days and a first strike freezes uploads for a week. None on our channel.
- Spam policy (answer/2801973, fetched 2026-11-29): no "high-volume, repetitive, or deceptive
  comments ... to drive traffic", e.g. "identical or similar 'check out my channel' messages across
  hundreds of videos"; no "sub-for-sub"; "It's okay to ask viewers to like, comment, or subscribe";
  no flooding "our platform with repetitive content".
- Reused Shorts (TeamYouTube, YouTube Help Community, 2026-10-01, reported by ppc.land 2026-10-02
  and Search Engine Journal): recommendations "further prioritize original content and reduce the
  reach of content re-uploaded from other creators"; channels that move to original work have reach
  re-evaluated, with no stated period. It names other creators' videos; a channel re-uploading its
  own Short is not addressed (GUESS: the system cannot tell the difference reliably, and four public
  copies of one Short split one audience four ways).

### X
- Under the Hood is the only screen that shows hidden labels, and it needs an account a year old
  (read above). Labels from the open-sourced rules last 7 or 30 days (`enforcement_user.yaml`,
  `x-account-health-and-practice.md` section 2), and credibility from follows, likes and reposts by
  credible accounts lifts an account out of the groups those rules act on.
- Newer than the Nov 21 file: X's July 13 2026 change ranks replies from mutual follows higher in
  reply sections (Nikita Bier, reported by Engadget and Digital Trends, July 2026). It matches the
  code's mutual-follow reply boost (`BidirectionalFollowReplyWeightBoost`).

## 3. Does acting like a real user grow a new business account, and how much is allowed

### What measured studies say
- **Following brings some follow-backs, about 10-20%.** Mosleh et al., field experiment on 842
  Twitter users followed by researcher accounts: roughly 10% followed back, about three times more
  when the accounts shared the user's leaning ("Field Experiments on Social Media",
  researchgate.net/publication/356722971). A bot that first liked a recent post and then followed
  got 19.3% back (arXiv 2008.00049). The #EconTwitter field experiment shows follow-back depends on
  who the follower looks like (IZA DP 15878). No controlled Instagram, TikTok or Threads study was
  found.
- **Answering comments on your own posts goes with more engagement.** Buffer, nearly 2 million
  posts from 220,000+ accounts (buffer.com/resources/replying-to-comments-boosts-engagement/,
  2025): Threads +42%, Instagram +21%, Facebook +9%, X +8% relative engagement on posts whose
  author replied. Correlation, not a test.
- **Comments on others' posts, per follower gained** (vendor, weak: Scout7, one AI agent from zero
  on nine platforms for ten days, 2026-09-29, `threads-brand-growth.md`): Threads 4.3 comments per
  follower, X 11.6, Instagram 15.5.
- **Platforms' own statements:** Threads: "Replies account for almost half of the views on Threads"
  (Meta tips, 2024-10-21) and Mosseri: "reply much more than you post" (`threads-brand-growth.md`).
  Instagram: the top ranking signals are watch time, likes and sends; sends matter more for
  reaching non-followers (Mosseri, 2025, Social Media Today). X: a mutual follow raises the reply
  weight from 5 to 20 (code) and, since July 2026, mutuals' replies rank higher. TikTok: "publishers
  who post multiple times a day experience higher video views" (Creator Academy, 2026-07-06,
  `short-video-platforms.md`). YouTube and TikTok rank videos for viewers; neither names following
  or commenting on other channels as a growth input.

### How much is allowed (published numbers only)
| Platform | Published number | Source |
|---|---|---|
| X | 400 follows a day (technical cap; "aggressive" following forbidden below it); 50 originals and 200 replies a day for unverified accounts | help.x.com, `x-account-health-and-practice.md` |
| Instagram | none published; temporary "We limit how often you can do certain things" blocks | third-party only (figures there are guesses) |
| Facebook / Threads | none; "very high frequencies" banned, lower ones with repetitive content | Meta spam standard |
| TikTok | none; 10,000 following total cap reported by third parties only | integrity page; third-party |
| YouTube | none; "high-volume, repetitive" comments banned | spam policy |

Our own measured line on Threads: 8 replies, 8 likes and 6 follows in 33 minutes got a reply
removed for "high volume" (section 1). The house limit already in memory (Threads: at most 5 replies
a day, 30+ minutes apart, at most 3 follows and 5 likes) sits well under that.

## 4. Per platform: held down or not, and what moves it

| Platform | Held down now? | What showed it | What lifts it | Daily real-user actions that grow it |
|---|---|---|---|---|
| X | One reply deboosted; account not banned; labels unreadable until it is a year old | Checker `more_replies: ban true` on the Nov 25 bare-link reply; no post labels; 11 followers | No more bare-link or link-drop replies; mutual follows with real peers; credibility from their likes and follows | 1-2 originals; 5-10 short replies with substance on peers' fresh posts, spaced out; follow back real peers |
| Threads | Yes, partly: one reply removed as spam; every post since gets 1-4 views | Account Status, removal Nov 25 04:10 UTC; Insights per post | Request review of the removal; slow down to the house pace; posts that start a conversation | at most 5 thoughtful replies a day, 30+ minutes apart; answer every reply on our posts |
| Instagram | Unknown; signed out before Account Status could be read | Business Suite: 1 follower; Account Quality clean | Original reels only; no re-posts of the same film; sends-worthy content | reply to comments; reels people send; trial reels once at 200 followers |
| Facebook | No | "Recommendable"; Account Quality clean | Nothing to lift; the 2-link-posts-a-month cap is the only limit | links in a comment or the Page button; at most 5 hashtags; no duplicate videos |
| TikTok | No account limit seen; Nov 28 film stuck at 0 views | Studio: 2.8K views a week, no notices; that one film 0 in 21 h | If the film stays at 0, check its status in the app; avoid re-posting the same film | post often (TikTok's own advice); reply to comments |
| YouTube | No | All three feature tiers enabled; notices are music claims only | Stop re-uploading the same Short; Indonesian originals earn most | new cuts, not copies; reply to comments |

