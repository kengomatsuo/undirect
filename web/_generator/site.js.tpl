/* Keep the chosen language for the 404 page. Document URLs stay where the visitor opens them. */
(function () {
  var LANGS = /*LANGS*/{};
  var KEY = "undirect_lang";
  var codes = Object.keys(LANGS);

  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function match(list) {
    for (var i = 0; i < list.length; i++) {
      var tag = String(list[i]).toLowerCase().replace("_", "-");
      var parts = tag.split("-");
      var base = parts[0];
      if (base === "zh") {
        var hant = parts.indexOf("hant") > -1 || /^zh-(tw|hk|mo)$/.test(tag);
        return hant ? "zh-hant" : "zh-hans";
      }
      if (base === "nb" || base === "nn") base = "no";
      if (tag === "en-gb" || tag === "en") return "root";
      if (codes.indexOf(tag) > -1) return tag;
      var found = codes.filter(function (c) { return c.split("-")[0] === base; });
      if (found.length) return found.indexOf(base) > -1 ? base : found[0];
    }
    return null;
  }

  function choose() {
    var s = stored();
    if (s && LANGS[s]) return s;
    return match(navigator.languages || [navigator.language || "en"]);
  }

  var script = document.currentScript;
  if (script && script.hasAttribute("data-404")) {
    var el = document.getElementById("nf-data");
    if (!el) return;
    var data = JSON.parse(el.textContent);
    var d = data[choose() || "root"];
    if (d) {
      document.documentElement.lang = d.lang;
      document.documentElement.dir = d.rtl ? "rtl" : "ltr";
      document.getElementById("nf-title").textContent = d.title;
      document.getElementById("nf-text").textContent = d.text;
      var a = document.getElementById("nf-link");
      a.textContent = d.link;
      a.href = d.home;
    }
    return;
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-lang]");
    if (a) store(a.getAttribute("data-lang"));
  });

  if (location.search || location.hash) {
    var links = document.querySelectorAll("a[data-lang]");
    for (var i = 0; i < links.length; i++) {
      var target = new URL(links[i].href);
      target.search = location.search;
      target.hash = location.hash;
      links[i].href = target.href;
    }
  }
})();
