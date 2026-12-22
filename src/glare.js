  /* ================= the white reflections: their switch, their shape, their settings =================
     project.glare holds them (see GLARE_DEF): they are saved, undone and filmed with the project. They are off until they are asked for; a new project takes up the last settings made here, not the reflections themselves. */
  /* what suits each shape: lean, place across, place along */
  const GLARE_HOME = { 1: [20, 40, 0], 2: [8, 30, 20], 3: [24, 40, 5], 4: [11, 32, 24], 5: [6, 30, 20], 6: [0, 10, 15] };
  const GLARE_NAME = { 1: "Bandes", 2: "Fenêtre", 3: "Néon", 4: "Softbox", 5: "Store", 6: "Anneau" };
  const sgn = v => (v > 0 ? "+" : "") + Math.round(v);
  const GLARE_CTL = { glK: ["k", v => v + " %"], glW: ["w", v => v + " %"], glS: ["sharp", v => v + " %"], glA: ["ang", v => v + "°"], glX: ["x", v => sgn(v) + " %"], glY: ["y", v => sgn(v) + " %"], glM: ["move", v => v + " %"], glH: ["halo", v => v + " %"] };
  function glareSync() {
    const g = project.glare, off = !g.on; $("#beams").checked = g.on; $("#glZone").value = String(g.zone); $('[data-lbp="glare"]').classList.toggle("is-off", off);
    for (const id in GLARE_CTL) { const [k, f] = GLARE_CTL[id]; $("#" + id).value = g[k]; $("#o-" + id).value = f(g[k]); }
    for (const b of $$("[data-gk]")) b.setAttribute("aria-pressed", String(g.on && +b.dataset.gk === g.kind));
  }
  function glareLive() { ui.dirty = true; glareSync(); }
  function glareDone() { try { localStorage.setItem("layrys-glare", JSON.stringify(project.glare)); } catch (e) {} commit(); }
  function glareToggle(v) { project.glare.on = v; glareLive(); glareDone(); }
  $("#beams").addEventListener("change", e => glareToggle(e.target.checked));
  for (const b of $$("[data-gk]")) b.addEventListener("click", () => {
    const g = project.glare, k = +b.dataset.gk, h = GLARE_HOME[g.kind], n = GLARE_HOME[k]; /* a place chosen by hand is kept, the usual one follows the shape */
    if (g.ang === h[0] && g.x === h[1] && g.y === h[2]) [g.ang, g.x, g.y] = n; g.kind = k; g.on = true; glareLive(); glareDone();
  });
  $("#glZone").addEventListener("change", e => { project.glare.zone = +e.target.value; project.glare.on = true; glareLive(); glareDone(); });
  for (const id in GLARE_CTL) { const el = $("#" + id), k = GLARE_CTL[id][0]; el.addEventListener("input", () => { project.glare[k] = +el.value; if (k !== "halo") project.glare.on = true; glareLive(); }); el.addEventListener("change", glareDone); }
  /* three tabs: the reflections, the lamp, the movement */
  function lbTab(t) { for (const b of $$("[data-lb]")) b.setAttribute("aria-pressed", String(b.dataset.lb === t)); for (const p of $$("[data-lbp]")) p.hidden = p.dataset.lbp !== t; $(".gts__z").hidden = t !== "glare"; $("#mlReset").hidden = t === "move"; ui.lbTab = t; try { localStorage.setItem("layrys-lbtab", t); } catch (e) {} mlSync(); }
  for (const b of $$("[data-lb]")) b.addEventListener("click", () => lbTab(b.dataset.lb));
  $("#mlReset").addEventListener("click", () => {
    if (ui.lbTab === "lamp") { Object.assign(ML, { x: 30, y: 22, z: 1, warm: 0, power: 1, soft: 0.2 }); project.glare.halo = GLARE_DEF.halo; mlApply(); }
    else { const g = project.glare, h = GLARE_HOME[g.kind]; glareSet({ ...GLARE_DEF, on: g.on, kind: g.kind, halo: g.halo, ang: h[0], x: h[1], y: h[2] }); }
    glareLive(); glareDone();
  });
  { let t = "glare"; try { t = localStorage.getItem("layrys-lbtab") || t; } catch (e) {} lbTab(["glare", "lamp", "move"].includes(t) ? t : "glare"); }
  glareSync();

  /* ================= every slider: a figure can be typed, a double click on the name gives the original value back ================= */
  const figure = t => { const m = String(t).replace(",", ".").replace("−", "-").match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; };
  /* what a slider goes back to: the value of the finish for its settings, the value of the shape for the reflections, the value written in the page for the others */
  function sliderHome(el) {
    const id = el.id, g = GLARE_CTL[id]; if (g) { const h = GLARE_HOME[project.glare.kind], i = ["ang", "x", "y"].indexOf(g[0]); return i < 0 ? GLARE_DEF[g[0]] : h[i]; }
    if (NUM[id] || id === "scale") { const l = sel(), p = l && PRESET_BY_ID[l.presetId]; if (!p) return null; if (id === "scale") return 100; if (/^mask(Edge|Shift)$/.test(id)) return 0; const k = id === "foil" ? mainKey(l) : id, b = presetFx(p); return k && b[k] != null ? b[k] * NUM[id === "foil" ? "foil" : k][0] : null; }
    return el.hasAttribute("value") && !/^(st|mk|me)/.test(id) ? +el.defaultValue : null;
  }
  function slideTo(el, v, done = true) { el.value = String(v); el.dispatchEvent(new Event("input", { bubbles: true })); if (done) el.dispatchEvent(new Event("change", { bubbles: true })); }
  document.addEventListener("dblclick", e => { const t = e.target.closest && e.target.closest(".slider > span"); if (!t || e.target.closest(".hint")) return; const el = t.parentElement.querySelector('input[type="range"]'), h = el && !el.disabled ? sliderHome(el) : null; if (h == null) return; e.preventDefault(); slideTo(el, h); });
  /* the figure shown may be a percentage, a factor or degrees: the slider is moved until it shows what was typed */
  function typeInto(el, out, want) {
    const lo = +el.min || 0, hi = el.max === "" ? 100 : +el.max, was = +el.value, st = +el.step || 1, show = v => { slideTo(el, v, false); return figure(out.value || out.textContent); };
    const a = show(lo), b = show(hi); if (!isFinite(a) || !isFinite(b) || a === b) { slideTo(el, was); return; }
    const up = b > a, w = Math.min(Math.max(a, b), Math.max(Math.min(a, b), want)); let x = lo + (w - a) / (b - a) * (hi - lo), d = show(x);
    if (Math.abs(d - w) > Math.abs(b - a) * 0.012) { let l = lo, h = hi; for (let i = 0; i < 24 && h - l > st * 0.5; i++) { x = (l + h) / 2; d = show(x); if ((d < w) === up) l = x; else h = x; } }
    slideTo(el, isFinite(d) ? x : was);
  }
  function typeOpen(out) {
    const box = out.closest(".slider"), el = box && box.querySelector('input[type="range"]'); if (!el || el.disabled || box.querySelector(".numin")) return; const cur = figure(out.value || out.textContent); if (!isFinite(cur)) return;
    const inp = document.createElement("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.className = "numin"; inp.value = String(cur).replace(".", ","); inp.setAttribute("aria-label", "Valeur : " + (box.querySelector("span") || {}).textContent.replace("?", "")); out.hidden = true; out.after(inp); inp.focus(); inp.select(); let shut = false;
    const end = ok => { if (shut) return; shut = true; const v = figure(inp.value); inp.remove(); out.hidden = false; if (ok && isFinite(v) && v !== cur) typeInto(el, out, v); };
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { end(true); out.focus(); } else if (e.key === "Escape") { end(false); out.focus(); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); const v = figure(inp.value), k = (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1); if (isFinite(v)) inp.value = String(+(v + k).toFixed(2)).replace(".", ","); } }); inp.addEventListener("blur", () => end(true));
  }
  document.addEventListener("click", e => { const o = e.target.closest && e.target.closest(".slider output"); if (o) typeOpen(o); });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".slider output")) { e.preventDefault(); typeOpen(e.target); } });
  for (const o of $$(".slider output")) { o.tabIndex = 0; if (!o.title) o.title = "Clique pour taper une valeur"; } for (const s of $$(".slider > span")) if (!s.title) s.title = "Double-clic : valeur d'origine";
