// A stand-in tab-under. A press on a link that opens in a new tab lets that
// tab open as asked, then sends the page left behind to the destination named
// in data-dest, so the reader comes back to a page they never chose.
(() => {
  const dest = document.currentScript.dataset.dest;
  let fired = false;
  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest('a[target="_blank"]');
    if (!link || fired) return;
    fired = true;
    setTimeout(() => { location.href = dest; }, 400);
  }, true);
})();
