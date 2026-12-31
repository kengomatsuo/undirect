// Nobody aims at a cross-site link that fills the view and floats over the page, whatever it paints; a banner in the flow stays a link.
// Loaded in both worlds: guard.js refuses its click, and bridge.js must not count a press on it as aimed there.
globalThis.UndirectCover = (() => {
  const COVERAGE = 0.55; // share of the view that makes a box a screen

  // A hidden tab measures zero, and 0/0 is not "huge".
  function coverage(rect, view = globalThis) {
    const area = view.innerWidth * view.innerHeight;
    if (area <= 0) return 0;
    const w = Math.min(rect.right, view.innerWidth) - Math.max(rect.left, 0);
    const h = Math.min(rect.bottom, view.innerHeight) - Math.max(rect.top, 0);
    if (w <= 0 || h <= 0) return 0;
    return (w * h) / area;
  }

  // An about:blank frame has no host of its own; it is its maker's site.
  function siteOf(view) {
    if (view.location.hostname) return view.location.hostname;
    try {
      return new URL(view.origin).hostname;
    } catch (e) {
      return "";
    }
  }

  function floats(el) {
    const view = el.ownerDocument?.defaultView;
    if (!view) return false;
    const position = view.getComputedStyle(el).position;
    return position === "fixed" || position === "absolute";
  }

  function laidOver(el) {
    let node = el;
    while (node) {
      if (floats(node)) return true;
      if (node.parentElement) {
        node = node.parentElement;
        continue;
      }
      try {
        node = node.ownerDocument?.defaultView?.frameElement ?? null; // null across origins
      } catch (e) {
        node = null;
      }
    }
    return false;
  }

  // The link the press landed in, if it is a screen. Measured on every box
  // from what was pressed up to the link, since an inline link round a block
  // has a box of its own that says nothing of what it covers.
  function cover(target) {
    const link = target?.closest?.("a[href], area[href]");
    if (!link) return null;
    const view = link.ownerDocument?.defaultView;
    if (!view) return null;
    let to;
    try {
      to = new URL(link.href);
    } catch (e) {
      return null;
    }
    if (to.protocol !== "http:" && to.protocol !== "https:") return null;
    if (globalThis.UndirectSite.sameSite(to.hostname, siteOf(view))) return null;
    let big = false;
    for (let el = target; el && !big; el = el === link ? null : el.parentElement) {
      big = coverage(el.getBoundingClientRect(), view) >= COVERAGE;
    }
    return big && laidOver(target) ? link : null;
  }

  // Where a press honestly leads: the link or form it sits in, unless that
  // link is a screen, which leads nowhere the person chose.
  function aim(target) {
    const link = target?.closest?.("a[href], area[href]");
    if (link) return cover(target) ? "" : link.href;
    return target?.closest?.("form[action]")?.action || "";
  }

  return { COVERAGE, coverage, cover, aim, siteOf };
})();
