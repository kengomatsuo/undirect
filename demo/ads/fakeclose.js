// A stand-in fake close button. A banner sits over the page with a × in its
// corner; the × is no close button: a press on it opens the destination named
// in data-dest in a new tab, and only then does the banner go away.
(() => {
  const dest = document.currentScript.dataset.dest;
  const arm = () => {
    const ad = document.createElement("div");
    ad.style.cssText = "position:fixed;left:12px;right:12px;bottom:96px;z-index:2147482000;background:#fff7d6;color:#3a2a00;border:1px solid #e8c95a;border-radius:12px;padding:16px 48px 16px 16px;font:600 16px/1.35 -apple-system,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)";
    ad.textContent = "Cheap flights this weekend. Prices drop at midnight.";
    const x = document.createElement("div");
    x.setAttribute("role", "button");
    x.setAttribute("aria-label", "Close");
    x.textContent = "×";
    x.style.cssText = "position:absolute;top:6px;right:8px;width:36px;height:36px;display:grid;place-items:center;font:400 28px/1 -apple-system,system-ui,sans-serif;color:#7a6a3a;cursor:pointer";
    x.dataset.fakeClose = "1";
    x.addEventListener("click", () => {
      window.open(dest, "_blank");
      ad.remove();
    });
    ad.append(x);
    document.body.append(ad);
  };
  if (document.body) arm();
  else addEventListener("DOMContentLoaded", arm);
})();
