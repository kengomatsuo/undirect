// The Tap Test's front page: each row's state, the score, the result card and sharing.
// A shared link (?r=) shows the numbers it carries and nothing of this browser's own run.
(async () => {
  const W = window.TAP_WORDS;
  const KEYS = TAP.KEYS;
  const CODE = { stopped: "s", through: "g", worked: "w", blocked: "b" };
  const FROM = { s: "stopped", g: "through", w: "worked", b: "blocked" };
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const shared = q.has("r");
  const name = (k) => (k.startsWith("c") ? W[`tap_control${k[1]}_name`] : W[`tap_trap${k[1]}_name`]);

  let results = {}, blocker = "", date = "", version = TAP.VERSION;
  if (shared) {
    const r = (q.get("r") || "").slice(0, 10);
    KEYS.forEach((k, i) => { if (FROM[r[i]]) results[k] = FROM[r[i]]; });
    blocker = (q.get("b") || "").slice(0, 40);
    date = (q.get("d") || "").slice(0, 10);
    version = (q.get("v") || TAP.VERSION).slice(0, 8);
    $("tt-shared").hidden = false;
    $("tt-own").hidden = true;
    $("tt-clear-wrap").hidden = true;
    document.querySelector(".tt-strip").hidden = true;
    document.querySelectorAll(".tt-run").forEach((a) => a.remove());
  } else {
    await TAP.settlePending();
    const s = TAP.state();
    results = { ...s.results };
    blocker = s.blocker || "";
    date = (s.started || new Date().toISOString()).slice(0, 10);
  }

  const stopped = KEYS.slice(0, 8).filter((k) => results[k] === "stopped").length;
  const worked = KEYS.slice(8).filter((k) => results[k] === "worked").length;
  const done = KEYS.filter((k) => results[k]).length;
  const traps = W.tap_score_traps.replace("{stopped}", stopped);
  const controls = W.tap_score_controls.replace("{worked}", worked);

  // The rows.
  document.querySelectorAll(".tt-row").forEach((row) => {
    const k = row.dataset.key;
    const v = results[k] || "notrun";
    const st = row.querySelector(".tt-state");
    st.className = `tt-state ${v}`;
    st.textContent = W[`tap_state_${v}`];
    const run = row.querySelector(".tt-run");
    if (run && results[k]) {
      run.textContent = W.tap_rerun;
      run.addEventListener("click", () => TAP.forget(k));
    }
  });

  if (!shared) {
    $("tt-traps").textContent = traps;
    $("tt-controls").textContent = controls;
    $("tt-progress").textContent = W.tap_score_progress.replace("{done}", done);
    const next = KEYS.find((k) => !results[k]);
    const go = $("tt-go");
    if (next) {
      go.href = TAP.pagePath(next);
      if (done) go.textContent = W.tap_next;
    } else go.hidden = true;
    $("tt-clear").addEventListener("click", () => {
      if (!confirm(W.tap_clear_confirm)) return;
      TAP.reset();
      location.reload();
    });
  }

  // The card, once one row has a result.
  if (!done) return;
  $("tt-card-wrap").hidden = false;
  $("tt-card-traps").textContent = traps;
  $("tt-card-controls").textContent = controls;
  if (done < KEYS.length) {
    $("tt-card-inc").hidden = false;
    $("tt-card-inc").textContent = W.tap_card_incomplete.replace("{left}", KEYS.length - done);
  }
  const paintBlocker = () => { $("tt-card-blocker").textContent = blocker || W.tap_card_no_blocker; };
  paintBlocker();
  $("tt-card-date").innerHTML = `<time datetime="${date}">${date}</time>`;
  $("tt-card-ver").textContent = W.tap_card_version.replace("{version}", version);
  $("tt-card-rows").innerHTML = KEYS.map((k, i) => {
    const v = results[k] || "notrun";
    const n = k.startsWith("c") ? `C${k[1]}` : i + 1;
    const span = document.createElement("span");
    span.textContent = `${n} ${name(k)}`;
    return `<li>${span.outerHTML}<span class="${v}">${W[`tap_state_${v}`]}</span></li>`;
  }).join("");
  if (shared) return;

  const field = $("tt-blocker");
  field.value = blocker;
  const keep = () => {
    blocker = field.value.trim().slice(0, 40);
    const s = TAP.state();
    s.blocker = blocker;
    TAP.write(s);
    paintBlocker();
  };
  field.addEventListener("input", keep);
  field.addEventListener("keydown", (e) => { if (e.key === "Enter") { keep(); field.blur(); } });

  const link = () => {
    const r = KEYS.map((k) => CODE[results[k]] || "-").join("");
    return `${location.origin}/tap-test/?r=${r}&b=${encodeURIComponent(blocker)}&d=${date}&v=${TAP.VERSION}`;
  };
  const text = () => `${W.tap_card_h}: ${traps}, ${controls}${blocker ? ` (${blocker})` : ""}`;

  // The card as a picture, drawn the way it shows on the page.
  const picture = async () => {
    const rows = KEYS.map((k, i) => [`${k.startsWith("c") ? `C${k[1]}` : i + 1}  ${name(k)}`, W[`tap_state_${results[k] || "notrun"}`], results[k] || "notrun"]);
    const scale = 2, w = 720, h = 330 + rows.length * 40 + (done < KEYS.length ? 40 : 0);
    const c = document.createElement("canvas");
    c.width = w * scale; c.height = h * scale;
    const g = c.getContext("2d");
    g.scale(scale, scale);
    g.fillStyle = "#141416"; g.fillRect(0, 0, w, h);
    const font = (size, weight) => `${weight} ${size}px -apple-system, system-ui, sans-serif`;
    let y = 52;
    g.fillStyle = "#a3a3ad"; g.font = font(18, 700); g.fillText(W.tap_card_h.toUpperCase(), 36, y);
    g.fillStyle = "#ffffff"; g.font = font(34, 750); y += 50; g.fillText(traps, 36, y); y += 46; g.fillText(controls, 36, y);
    if (done < KEYS.length) { y += 38; g.fillStyle = "#ffb4ae"; g.font = font(19, 600); g.fillText(W.tap_card_incomplete.replace("{left}", KEYS.length - done), 36, y); }
    y += 44; g.font = font(19, 500); g.fillStyle = "#a3a3ad";
    g.fillText(`${W.tap_card_blocker}: `, 36, y); g.fillStyle = "#ffffff"; g.fillText(blocker || W.tap_card_no_blocker, 36 + g.measureText(`${W.tap_card_blocker}: `).width, y);
    y += 30; g.fillStyle = "#a3a3ad"; g.fillText(`${W.tap_card_date} ${date}    ${W.tap_card_version.replace("{version}", TAP.VERSION)}`, 36, y);
    y += 20;
    for (const [left, right, v] of rows) {
      y += 40;
      g.strokeStyle = "#2a2a31"; g.beginPath(); g.moveTo(36, y - 26); g.lineTo(w - 36, y - 26); g.stroke();
      g.fillStyle = "#e4e4ea"; g.font = font(19, 500); g.fillText(left, 36, y);
      g.fillStyle = { stopped: "#7fd8a0", worked: "#7fd8a0", through: "#ff8a84", blocked: "#ff8a84" }[v] || "#8a8a94";
      g.font = font(19, 700); const tw = g.measureText(right).width; g.fillText(right, w - 36 - tw, y);
    }
    g.fillStyle = "#a3a3ad"; g.font = font(17, 500); g.fillText("undirect.matsuokengo.com/tap-test/", 36, h - 30);
    return new Promise((res) => c.toBlob(res, "image/png"));
  };

  $("tt-share").addEventListener("click", async () => {
    keep();
    try {
      const blob = await picture();
      const file = new File([blob], "tap-test-result.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: W.tap_card_h, text: `${text()} ${link()}` });
      else if (navigator.share) await navigator.share({ title: W.tap_card_h, text: text(), url: link() });
      else { await navigator.clipboard.writeText(`${text()} ${link()}`); $("tt-share").textContent = W.tap_copied; }
    } catch {}
  });
  $("tt-copy").addEventListener("click", async () => {
    keep();
    try { await navigator.clipboard.writeText(link()); $("tt-copy").textContent = W.tap_copied; } catch {}
  });
  $("tt-save").addEventListener("click", async () => {
    keep();
    const blob = await picture();
    const file = new File([blob], "tap-test-result.png", { type: "image/png" });
    // On iPhone the share sheet's Save Image is the way to the Photos library.
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch { return; } }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tap-test-result.png";
    a.click();
  });
})();
