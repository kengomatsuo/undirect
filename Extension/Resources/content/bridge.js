// Runs in the page's own world, where the pop code lives. Everything it does is
// a veto or a note about where the page tried to go; it reads no page data.
(() => {
  "use strict";

  const Site = globalThis.UndirectSite;
  const selfUrl = document.currentScript?.src ?? "";

  let table = { policy: "block", everywhere: {}, here: {} };
  try {
    table = JSON.parse(document.currentScript?.dataset?.table ?? "") || table;
  } catch (e) {
    // the defaults above are the safe reading
  }


  const hostOf = (url) => {
    try {
      return new URL(url, location.href).hostname;
    } catch (e) {
      return "";
    }
  };

  // cdn.site.com and www.site.com are the same site. jsdelivr.net is not.
  const withinSite = (host) => !!host && Site.sameSite(host, location.hostname);

  const blankTarget = (el) => {
    const t = el?.getAttribute?.("target") ?? "";
    return t === "_blank" || t === "blank";
  };

  // A window asked for at a size is one the page means the user to work in: a
  // sign-in, a share sheet. The background page takes this as the page
  // vouching for the window; nothing else does. A size alone is not enough:
  // reelfren.net's pop asks for 800x600 (2026-11-07). A sign-in names its way
  // back (Google's popup flow defaults redirect_uri to the page's origin) and
  // a share sheet names the page, so ruling() asks for both.
  const sized = (features) => {
    const f = String(features ?? "");
    return (
      /\b(width|height|innerwidth|innerheight)\s*=\s*[1-9]/i.test(f) ||
      /\bpopup\s*=\s*(1|yes|true)\b/i.test(f)
    );
  };

  function tell(kind, host, url, blocked, deliberate, because, blank) {
    const msg = {
      __undirect: 1,
      kind,
      host: host || "",
      url: url || "",
      blocked,
      sized: !!deliberate,
      because: because || "",
      blank: !!blank,
    };
    try {
      postMessage(msg, location.origin);
    } catch (e) {
      try {
        postMessage(msg, "*");
      } catch (e2) {
        // no way to say it; the veto still stands
      }
    }
  }

  // The nearest caller, not any frame in the stack: page code calling a
  // third-party helper would otherwise vouch for whatever that helper does.
  function callerBelongsToPage() {
    let stack = "";
    try {
      stack = new Error().stack ?? "";
    } catch (e) {}
    if (stack === "") return false;
    for (const line of stack.split("\n")) {
      const frame = line.trim();
      if (!frame || !frame.includes("://")) continue; // header and native frames
      if (selfUrl && frame.includes(selfUrl)) continue; // this file
      if (!selfUrl && frame.includes("bridge.js")) continue;
      const caller = /[a-z][a-z0-9+.-]*:\/\/([^/:)\s]+)/i.exec(frame);
      return caller ? withinSite(caller[1]) : false;
    }
    return false;
  }

  const blankAddress = (url) => {
    const s = String(url ?? "").trim();
    return s === "" || /^(about|javascript):/i.test(s);
  };

  // A sign-in or a checkout carries a way back to this site in its own query
  // string almost every time - an ad has no reason to. lib/site.js holds the
  // reading; the background asks it about a same-tab redirect, and this asks
  // it about a window that never reaches the background in time.
  const carriesAWayBack = (url) => {
    try {
      return Site.namesSite(new URL(url, location.href).href, location.hostname);
    } catch (e) {
      return false;
    }
  };

  // The press the user last made in this document, and where it pointed.
  // Safari's background judges a new tab on the same two facts and closes it
  // when the press was aimed elsewhere (navigation.js judge()); deciding it
  // here instead stops the window before Safari opens a tab and switches to
  // it, so the page draws the stop at the press rather than after the trip
  // (lunarx.to, 2026-11-24). Same window as TAP_MS there.
  const TAP_MS = 1500;
  const press = { at: -Infinity, expected: new Set() };
  function pressed(target) {
    const now = performance.now();
    if (now - press.at > TAP_MS) press.expected = new Set();
    press.at = now;
    const link = target?.closest?.("a[href], area[href]");
    const form = target?.closest?.("form[action]");
    const host = hostOf(link?.href || form?.action || "");
    if (host) press.expected.add(Site.baseDomain(host));
  }
  addEventListener("pointerdown", (e) => {
    if (!e.isTrusted) return;
    pressed(e.target);
  }, true);
  addEventListener("keydown", (e) => {
    if (!e.isTrusted) return;
    if (e.key === "Enter" || e.key === " ") pressed(e.target);
  }, true);
  const takesThePress = (host) =>
    performance.now() - press.at <= TAP_MS && !press.expected.has(Site.baseDomain(host));

  // A press invites nothing on its own: these networks pick a real click and
  // ride it. What decides is the destination, what the user said about it, and
  // whose code is asking - caller, size, or a way back all count as asking.
  function ruling(url, features) {
    // A window with no address yet is pointed somewhere once it is open, where
    // nothing here sees it: refused open("https://ad…"), lunarx.cz's tag tried
    // open("") on the next press and set the new window's location
    // (2026-12-07). The page's own code and a window at a size (a sign-in or a
    // checkout opened before its address is known) may still have one.
    if (blankAddress(url)) {
      if (sized(features) || callerBelongsToPage()) return { host: "", verdict: "allow", quiet: true };
      if (table.policy === "allow") return { host: "", verdict: "allow", quiet: true };
      return { host: "", verdict: "block", blank: true, because: "an empty window, to be sent on later" };
    }

    const host = hostOf(url);
    const deliberate = sized(features) && carriesAWayBack(url);
    if (!host || withinSite(host)) return { host, verdict: "allow", quiet: true, sized: deliberate };

    const base = Site.baseDomain(host);
    const explicit = table.here?.[base] ?? table.everywhere?.[base];
    if (explicit) {
      return { host, verdict: explicit, sized: deliberate, because: "a rule says so" };
    }

    if (deliberate) return { host, verdict: "allow", sized: deliberate, because: "asked for at a size" };
    if (carriesAWayBack(url)) {
      return { host, verdict: "allow", sized: deliberate, because: "carries a way back here" };
    }
    // The page's own code may open a window, but not on a press the user
    // aimed somewhere else: on lunarx.to the pop network is served from the
    // site itself, so the caller vouches for nothing there.
    if (callerBelongsToPage() && !takesThePress(host)) {
      return { host, verdict: "allow", sized: deliberate, because: "the page's own code" };
    }
    return {
      host,
      sized: deliberate,
      verdict: table.policy === "allow" ? "allow" : "block",
      because: table.policy === "allow" ? "allowed by default" : "took the press",
    };
  }

  function refuses(kind, url, features) {
    const { host, verdict, quiet, sized: deliberate, because, blank } = ruling(url, features);
    if (quiet) return false;
    tell(kind, host, String(url ?? ""), verdict === "block", deliberate, because, blank);
    return verdict === "block";
  }

  // Every window this page can script gets the same vetoes. A fresh
  // same-origin iframe is a window of its own, with its own open() and
  // prototypes untouched, and pop networks take their window from one: on
  // lunarx.to, tag.min.js reads a new iframe's contentWindow and calls its
  // open("//ay267.com/…", "_blank") on the user's press (2026-11-24), so the
  // top window's open() never saw it and Safari opened the tab. A guarded
  // window's own ways of putting a frame into a page and reaching its window
  // are guarded too, since otherwise one fresh frame's untouched appendChild
  // and contentWindow make a second frame nobody here sees (lunarx.cz,
  // 2026-12-07).
  //
  // A frame's window object outlives its first document: the same handle
  // points at a fresh window, with a native open() again, once the frame's
  // about:blank finishes loading. So "guarded" is asked of open() itself, and
  // of each realm's prototypes, never of the handle.
  const ours = new WeakSet();
  const realms = new WeakSet();
  function guardWindow(w) {
    try {
      if (!w || ours.has(w.open)) return;
      guardOpener(w);
      const realm = w.EventTarget.prototype;
      if (realms.has(realm)) return;
      realms.add(realm);
      guardPrototypes(w);
      guardFrameAccess(w);
      guardInsertion(w);
    } catch (e) {
      // another origin's window: not this page's to script, nor the pop's
    }
  }

  function guardOpener(w) {
    const open = w.open;
    const guardedOpen = function (url, ...rest) {
      if (refuses("window-open", url, rest[1])) return null;
      return open.call(w, url, ...rest);
    };
    ours.add(guardedOpen);
    w.open = guardedOpen;
  }

  function guardPrototypes(w) {
    const submit = w.HTMLFormElement.prototype.submit;
    const click = w.HTMLElement.prototype.click;
    const dispatch = w.EventTarget.prototype.dispatchEvent;

    w.HTMLFormElement.prototype.submit = function () {
      if (blankTarget(this) && refuses("form-submit", this.action)) return undefined;
      return submit.call(this);
    };

    w.HTMLElement.prototype.click = function () {
      if (
        this.tagName === "A" &&
        blankTarget(this) &&
        !this.hasAttribute("download") &&
        refuses("synthetic-click", this.href)
      ) {
        return undefined;
      }
      return click.call(this);
    };

    w.EventTarget.prototype.dispatchEvent = function (event) {
      const el = this;
      if (
        event?.type === "click" &&
        el?.tagName === "A" &&
        blankTarget(el) &&
        !el.hasAttribute?.("download") &&
        refuses("synthetic-click", el.href)
      ) {
        return true;
      }
      return dispatch.call(this, event);
    };
  }

  // A frame's window is reached through contentWindow, contentDocument, or
  // window.frames once it is in the document, so it is guarded at each: the
  // two getters, and the moment a frame is put into the page by any route.
  function guardFrameAccess(w) {
    for (const Frame of [w.HTMLIFrameElement, w.HTMLFrameElement]) {
      const proto = Frame?.prototype;
      if (!proto) continue;
      const win = Object.getOwnPropertyDescriptor(proto, "contentWindow");
      const doc = Object.getOwnPropertyDescriptor(proto, "contentDocument");
      if (win?.get) {
        Object.defineProperty(proto, "contentWindow", {
          ...win,
          get() {
            const frameWindow = win.get.call(this);
            guardWindow(frameWindow);
            return frameWindow;
          },
        });
      }
      if (doc?.get) {
        Object.defineProperty(proto, "contentDocument", {
          ...doc,
          get() {
            const d = doc.get.call(this);
            guardWindow(d?.defaultView);
            return d;
          },
        });
      }
    }
  }

  const watchedFrames = new WeakSet();
  const frameWindowOf = (frame) => {
    try {
      return frame.contentWindow;
    } catch (e) {
      return null;
    }
  };
  const guardFrames = (node) => {
    if (node?.nodeType !== 1 && node?.nodeType !== 9 && node?.nodeType !== 11) return;
    const frames = node.tagName === "IFRAME" || node.tagName === "FRAME"
      ? [node]
      : node.querySelectorAll?.("iframe, frame") ?? [];
    for (const frame of frames) {
      guardWindow(frameWindowOf(frame));
      if (!watchedFrames.has(frame)) {
        watchedFrames.add(frame);
        frame.addEventListener("load", () => guardWindow(frameWindowOf(frame)));
      }
    }
  };

  function guardInsertion(w) {
    const wrap = (proto, name, after) => {
      const native = proto?.[name];
      if (!proto || !Object.hasOwn(proto, name) || typeof native !== "function") return;
      proto[name] = function (...args) {
        const out = native.apply(this, args);
        after(this, args);
        return out;
      };
    };
    const each = (_, nodes) => nodes.forEach(guardFrames);
    const first = (_, [node]) => guardFrames(node);
    const self = (el) => guardFrames(el);
    const around = (el) => guardFrames(el.parentNode ?? el);
    for (const name of ["appendChild", "insertBefore", "replaceChild"]) wrap(w.Node.prototype, name, first);
    for (const proto of [w.Element.prototype, w.Document.prototype, w.DocumentFragment.prototype]) {
      for (const name of ["append", "prepend", "after", "before", "replaceWith", "replaceChildren"]) {
        wrap(proto, name, name === "replaceChildren" ? self : each);
      }
    }
    wrap(w.Element.prototype, "insertAdjacentElement", (_, [, el]) => guardFrames(el));
    wrap(w.Element.prototype, "insertAdjacentHTML", around);
    wrap(w.Element.prototype, "setHTMLUnsafe", self);
    for (const name of ["write", "writeln"]) wrap(w.Document.prototype, name, (d) => guardFrames(d));
    // innerHTML lives on Element in WebKit, and on ShadowRoot for a shadow
    // root's; outerHTML replaces the element, so its parent is what to look in.
    for (const [proto, name, root] of [
      [w.Element.prototype, "innerHTML", self],
      [w.ShadowRoot?.prototype, "innerHTML", self],
      [w.Element.prototype, "outerHTML", around],
    ]) {
      const d = proto && Object.getOwnPropertyDescriptor(proto, name);
      if (!d?.set) continue;
      Object.defineProperty(proto, name, {
        ...d,
        set(value) {
          const parent = this.parentNode;
          d.set.call(this, value);
          root(name === "outerHTML" ? { parentNode: parent } : this);
        },
      });
    }
  }

  guardWindow(window);

  // Whatever frame got in by a road not listed above is guarded before the
  // press reaches the page's own listeners, since a pop rides that press.
  const sweep = (w, depth = 0) => {
    if (depth > 4) return;
    for (let i = 0; i < w.length; i += 1) {
      let child = null;
      try {
        child = w[i];
        void child.document; // throws for another origin's frame
      } catch (e) {
        continue;
      }
      guardWindow(child);
      sweep(child, depth + 1);
    }
  };
  for (const type of ["pointerdown", "touchstart", "mousedown", "keydown"]) {
    addEventListener(type, () => sweep(window), true);
  }
  // This file lands after the storage read, by which time the page's first
  // scripts may already have made frames: lunarx.cz's challenge frame was
  // there before it, and its untouched realm is what a tag borrows to make a
  // frame of its own (2026-12-07). So the frames already here are guarded now.
  sweep(window);
  addEventListener("load", () => sweep(window), true);

  // The Back-button trap: a page stacks copies of the address already showing,
  // so Back stays put, and re-stacks one each time Back pops it. WebKit already
  // skips entries pushed with no gesture (bug 241885); these ride a real tap
  // or answer the Back press itself. One copy is kept, since a sheet or a menu
  // that Back should close pushes exactly that; past one, or in reply to Back,
  // the push only replaces the entry, which the page cannot tell apart.
  const nativePush = History.prototype.pushState;
  const nativeReplace = History.prototype.replaceState;
  const BACK_MS = 700;
  let lastPop = -Infinity;
  let copies = 0;
  addEventListener("popstate", () => {
    lastPop = performance.now();
    copies = 0;
  }, true);

  History.prototype.pushState = function (state, unused, url) {
    let target = null;
    try {
      target = new URL(url ?? location.href, location.href).href;
    } catch (e) {
      // the native call throws the page's own error
    }
    if (target !== null && target === location.href) {
      const answeringBack = performance.now() - lastPop < BACK_MS;
      if (copies >= 1 || answeringBack) {
        tell("back-hijack", location.hostname, target, true, false, "the same page again");
        return nativeReplace.apply(this, arguments);
      }
      copies += 1;
    } else if (target !== null) {
      copies = 0;
    }
    return nativePush.apply(this, arguments);
  };

  tell("ready", "", "", false);
})();
