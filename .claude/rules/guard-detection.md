---
paths:
  - "Extension/Resources/content/**"
  - "Extension/Resources/lib/**"
  - "Extension/Resources/sites/**"
  - "Extension/Resources/background.js"
---

- Safari does not support `world: "MAIN"`, so the content script appends the page-world half as a script element.
- A sweep on `pointerdown` removes a trap but kills the click with it, so traps are cleared on hover and the click is forwarded when a press had to do the removing.
- `coverage()` divides by the viewport area, which is zero in a hidden tab; it returns 0 there, and any new geometry check needs the same guard.
- `window.location` cannot be hooked, so the background page judges a same-tab redirect: a cross-site navigation just after a press aimed elsewhere is recorded, blocked and undone. The press is recorded without awaiting anything, or it lands after the navigation.
- A user's click authorises nothing by itself, since pop networks ride real clicks: a cross-site `window.open` passes by a user rule, by an address that names a way back to the page, or by the page's own base domain in the nearest stack frame (`lib/site.js`, which approximates the Public Suffix List) when the press was not aimed elsewhere (`ruling()` in `content/bridge.js`).
- The background page counts a new tab as vouched for only when it was asked for at a size and its address names a way back to the page (a sign-in or share sheet). `ruling()` lets an empty window open when it is asked for at a size or by the page's own code.
- A network-layer stop is invisible to the guard, so the record asks `getMatchedRules()`; Safari leaves out the rule id, so the host comes from the request URL.
- A cross-site trip nobody pressed for is cancelled in the page through the Navigation API `navigate` event (never raised by the address bar, bookmarks or Back), decided by `judgeUnasked()` in `lib/navigation.js`, and not learned as a network block.
- A link laid over the page as a screen (most of the view, positioned or in a positioned frame, leading to another site) is never where a press was aimed, painted or not: `lib/cover.js` is the one reading, loaded in both worlds. The guard refuses only its default at the click, so the page's own handler on it still runs (primesrc.me's starts the film); the sweep removes only a link or form whose whole subtree shows nothing.
- Content scripts also run in about:blank frames (`match_about_blank`), where the site is the maker's (`UndirectCover.siteOf`); the maker's bridge already guards those windows, so none is injected there. A stop inside any frame is told to the top page, which alone draws the note.
