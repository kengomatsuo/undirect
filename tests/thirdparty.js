// Loaded from a different origin than the page. The timer matters: it clears
// the page's own frames out of the stack, which is how real pop code runs.
window.__thirdPartyOpen = (url) =>
  new Promise((resolve) => setTimeout(() => resolve(window.open(url)), 0));
// A window asked for at a size, from code that is not the page's own - the
// shape a real "Sign in with Google" popup takes, called from Google's own
// script rather than the site's.
window.__thirdPartyOpenSized = (url) =>
  new Promise((resolve) =>
    setTimeout(() => resolve(window.open(url, "_blank", "width=500,height=600")), 0)
  );
window.__thirdPartyClickAnchor = (a) => a.click();
// The window taken from a fresh iframe, as lunarx.to's tag.min.js does
// (2026-11-24): its open() is not the top window's.
window.__thirdPartyIframeOpen = (url) =>
  new Promise((resolve) =>
    setTimeout(() => {
      const frame = document.createElement("iframe");
      frame.style.display = "none";
      document.body.appendChild(frame);
      resolve(frame.contentWindow.open(url, "_blank"));
    }, 0)
  );
// An empty window, to be pointed at the ad once it is open: lunarx.cz's tag
// fell back to this after its open("https://…") was refused (2026-12-07).
window.__thirdPartyOpenBlank = (url, features) =>
  new Promise((resolve) => setTimeout(() => resolve(window.open(url, "_blank", features)), 0));
// One fresh frame's untouched appendChild and contentWindow getter, used to
// make a second frame and take its window (lunarx.cz, 2026-12-07).
window.__thirdPartyCleanRealmOpen = (url) =>
  new Promise((resolve) =>
    setTimeout(() => {
      const a = document.createElement("iframe");
      a.style.display = "none";
      document.body.appendChild(a);
      const realm = a.contentWindow;
      const b = document.createElement("iframe");
      b.style.display = "none";
      realm.Node.prototype.appendChild.call(document.body, b);
      const getter = Object.getOwnPropertyDescriptor(realm.HTMLIFrameElement.prototype, "contentWindow").get;
      resolve(getter.call(b).open(url, "_blank"));
    }, 0)
  );
// A frame written in as markup and reached through window.frames.
window.__thirdPartyMarkupFrameOpen = (url) =>
  new Promise((resolve) =>
    setTimeout(() => {
      const box = document.createElement("div");
      document.body.appendChild(box);
      box.innerHTML = '<iframe style="display:none"></iframe>';
      resolve(window.frames[window.frames.length - 1].open(url, "_blank"));
    }, 0)
  );
// A frame's window handle taken at once and used after the frame has loaded,
// by which time the handle points at a fresh window.
window.__thirdPartyLoadedFrameOpen = (url) =>
  new Promise((resolve) =>
    setTimeout(() => {
      const frame = document.createElement("iframe");
      frame.style.display = "none";
      frame.src = "about:blank";
      let handle = null;
      frame.addEventListener("load", () => { handle ??= frame.contentWindow; }, { once: true });
      document.body.appendChild(frame);
      handle ??= frame.contentWindow;
      setTimeout(() => resolve(handle.open(url, "_blank")), 300);
    }, 0)
  );
// A frame the page made before the extension's page-world half arrived, as
// lunarx.cz's challenge frame is: its realm is untouched, and a tag borrows
// its appendChild and contentWindow getter to make a frame of its own.
const earlyFrame = document.createElement("iframe");
earlyFrame.style.display = "none";
(document.body ?? document.documentElement).appendChild(earlyFrame);
window.__thirdPartyEarlyRealmOpen = (url) =>
  new Promise((resolve) =>
    setTimeout(() => {
      const realm = window[0];
      const b = document.createElement("iframe");
      b.style.display = "none";
      realm.Node.prototype.appendChild.call(document.body, b);
      const getter = Object.getOwnPropertyDescriptor(realm.HTMLIFrameElement.prototype, "contentWindow").get;
      resolve(getter.call(b).open(url, "_blank"));
    }, 0)
  );
