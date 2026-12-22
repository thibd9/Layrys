
  /* ================= v72: the tools of a daily user =================
     Typed values on every slider, return to the original value, copy and paste of a finish, saved styles, and one search for everything (Ctrl K). */

  /* ---- a finish as something one can carry: its preset, its zone and all its settings ---- */
  function fxGrab(l) { return { presetId: l.presetId, fx: { ...l.fx, clip: 0 }, picks: l.picks.map(p => [...p]), pickTol: l.pickTol, win: [...l.win], mask: l.fx.mask === 4 && l.maskImg ? l.maskImg : null }; }
  function fxPut(l, s) {
    const p = PRESET_BY_ID[s.presetId]; if (!p) return false; const blur = l.fx.blur, clip = l.fx.clip; l.presetId = s.presetId; l.fx = { ...presetFx(p), ...s.fx, clip }; l.picks = (s.picks || []).map(c => [...c]); if (s.pickTol != null) l.pickTol = s.pickTol; if (s.win) l.win = [...s.win]; ui.baseScale = p.scale;
    if (l.fx.mask === 4) { if (s.mask) { const [c, x] = cv(1024, Math.max(1, Math.round(1024 * l.h / l.w))); x.drawImage(s.mask, 0, 0, c.width, c.height); c.dataset.brush = "1"; l.maskImg = c; l.maskVersion++; } else if (!l.maskImg) l.fx.mask = zoneOf(p); } /* a painted zone belongs to its picture: a saved style falls back on the usual zone of the finish */
    if (l.src && l.fx.blur !== blur) { l.analysis = analysisFor(l.src, l.fx.blur, l.lite); l.version++; } ui.dirty = true; return true;
  }
  function fxTake(l, s) { if (!fxPut(l, s)) return; fxView(); syncInspector(); refreshLayers(); commit(); shimmer(); }
  const PRO = { clip: null, name: "" };
  function fxCopy() { const l = fxTarget(); if (!l) { toast("Choisis d'abord une illustration"); return; } PRO.clip = fxGrab(l); PRO.name = (PRESET_BY_ID[l.presetId] || {}).label || "Finition"; proSync(); toast("Copié : " + PRO.name + ", avec sa zone et ses réglages"); }
  function fxPaste() { if (!PRO.clip) { toast("Copie d'abord une finition"); return; } const l = fxTarget(); if (!l) { toast("Choisis d'abord une illustration"); return; } if (ui.page !== "atelier") { ui.selDoc = ui.face === "back" ? "back" : "front"; ui.selId = l.id; } fxTake(l, PRO.clip); toast(PRO.name + " collée sur « " + l.name + " »"); }

  /* ---- saved styles: kept on this device and carried by the project file ---- */
  var STYLES_KEY = "layrys-styles", styles = [];
  const styleOk = s => s && typeof s.name === "string" && PRESET_BY_ID[s.presetId] && s.fx && typeof s.fx === "object";
  try { styles = (JSON.parse(localStorage.getItem(STYLES_KEY) || "[]") || []).filter(styleOk).slice(0, 80); } catch (e) { styles = []; }
  function stylesKeep() { try { localStorage.setItem(STYLES_KEY, JSON.stringify(styles)); } catch (e) { toast("Style gardé pour cette session seulement : le stockage du navigateur est plein"); } }
  const styleData = () => styles.map(s => ({ id: s.id, name: s.name, presetId: s.presetId, fx: s.fx, picks: s.picks, pickTol: s.pickTol, win: s.win }));
  /* the styles of an opened project join those of this device */
  function stylesJoin(list) { if (!Array.isArray(list)) return; let n = 0; for (const s of list) if (styleOk(s) && !styles.some(x => x.id === s.id || (x.name === s.name && x.presetId === s.presetId))) { styles.push(s); n++; } if (n) { stylesKeep(); renderEffects(); } }
  function fxUserSig() { return (styles || []).map(s => s.id + s.name).join("|"); }
  function styleSave(name) { const l = fxTarget(); if (!l) return; const g = fxGrab(l); delete g.mask; styles.unshift({ id: uid(), name: name.trim().slice(0, 40) || PRESET_BY_ID[l.presetId].label, ...g }); stylesKeep(); ui.cat = "mine"; ui.fxq = ""; $("#fxSearch").value = ""; renderCatTabs(); renderEffects(); toast("Style enregistré. Tu le retrouves dans « Mes styles »."); }
  function styleDrop(id) { const i = styles.findIndex(s => s.id === id); if (i < 0) return; const [s] = styles.splice(i, 1); stylesKeep(); renderEffects(); toastUndo("Style « " + s.name + " » supprimé.", () => { styles.splice(Math.min(i, styles.length), 0, s); stylesKeep(); renderEffects(); }); }
  { const f = $("#styleForm"), n = $("#styleName"), shut = () => { f.hidden = true; };
    $("#fxSave").addEventListener("click", () => { const l = fxTarget(); if (!l || l.presetId === "i-none") { toast("Pose d'abord une finition"); return; } if (!f.hidden) return shut(); n.value = PRESET_BY_ID[l.presetId].label + (l.fx.mask ? ", " + (MASK_LABEL[l.fx.mask] || "zone").toLowerCase() : ""); f.hidden = false; n.focus(); n.select(); });
    f.addEventListener("submit", e => { e.preventDefault(); shut(); styleSave(n.value); }); n.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); shut(); $("#fxSave").focus(); } }); }
  $("#fxCopy").addEventListener("click", fxCopy); $("#fxPaste").addEventListener("click", fxPaste);

  /* ---- original values ---- */
  /* what a slider goes back to: the value of the finish for its settings, the value written in the page for the others */
  function sliderHome(el) {
    if (NUM[el.id] || el.id === "scale") { const l = sel(), p = l && PRESET_BY_ID[l.presetId]; if (!p) return null; if (el.id === "scale") return 100; if (/^mask(Edge|Shift)$/.test(el.id)) return 0; const k = el.id === "foil" ? mainKey(l) : el.id, b = presetFx(p); return k && b[k] != null ? b[k] * NUM[k === "foil" ? "foil" : k][0] : null; }
    return el.hasAttribute("value") && !/^(st|mk|me)/.test(el.id) ? +el.defaultValue : null;
  }
  const SET_IDS = () => [...$$('#insp [data-pane="set"] .slider input[type="range"]')];
  /* a dot on what differs from the finish as delivered, and one way back for all of it */
  function modSync() {
    const l = sel(), has = l && l.presetId !== "i-none"; let n = 0;
    for (const el of $$('#insp .slider input[type="range"]')) { if (!NUM[el.id] && el.id !== "scale") continue; const h = has ? sliderHome(el) : null, m = h != null && !el.disabled && Math.abs(+el.value - h) > (+el.step || 1) * 0.51 + 0.001; el.closest(".slider").classList.toggle("is-mod", m); if (m && el.closest('[data-pane="set"]')) n++; }
    $("#setMod").hidden = !n; $("#setModT").textContent = n > 1 ? n + " réglages modifiés" : "1 réglage modifié";
  }
  function slideTo(el, v, done = true) { el.value = String(v); el.dispatchEvent(new Event("input", { bubbles: true })); if (done) el.dispatchEvent(new Event("change", { bubbles: true })); }
  $("#setModReset").addEventListener("click", () => { const l = sel(); if (!l) return; const p = PRESET_BY_ID[l.presetId], b = presetFx(p), was = fxGrab(l), blur = l.fx.blur; for (const el of SET_IDS()) if (NUM[el.id] && b[el.id] != null) l.fx[el.id] = b[el.id]; l.fx.scale = b.scale; ui.baseScale = p.scale; if (l.src && blur !== l.fx.blur) { l.analysis = analysisFor(l.src, l.fx.blur, l.lite); l.version++; } syncInspector(); ui.dirty = true; commit(); toastUndo("Réglages d'origine de « " + p.label + " ».", () => fxTake(l, was)); });
  document.addEventListener("dblclick", e => { const t = e.target.closest && e.target.closest(".slider > span"); if (!t || e.target.closest(".hint")) return; const el = t.parentElement.querySelector('input[type="range"]'), h = el && !el.disabled ? sliderHome(el) : null; if (h == null) return; e.preventDefault(); slideTo(el, h); modSync(); });

  /* ---- typed values: a click on the figure of a slider opens a field. The figure shown may be a percentage, a factor or degrees; the slider is moved until it shows what was typed ---- */
  const figure = t => { const m = String(t).replace(",", ".").replace("−", "-").match(/-?\d+(\.\d+)?/); if (!m) return NaN; return /froid/.test(t) ? -Math.abs(+m[0]) : +m[0]; };
  function typeInto(el, out, want) {
    const lo = +el.min || 0, hi = el.max === "" ? 100 : +el.max, was = +el.value, st = +el.step || 1, show = v => { slideTo(el, v, false); return figure(out.value || out.textContent); };
    const a = show(lo), b = show(hi); if (!isFinite(a) || !isFinite(b) || a === b) { slideTo(el, Math.min(hi, Math.max(lo, want))); return; }
    const up = b > a, w = Math.min(Math.max(a, b), Math.max(Math.min(a, b), want)); let x = lo + (w - a) / (b - a) * (hi - lo), d = show(x);
    if (Math.abs(d - w) > Math.abs(b - a) * 0.012) { let l = lo, h = hi; for (let i = 0; i < 24 && h - l > st * 0.5; i++) { x = (l + h) / 2; d = show(x); if ((d < w) === up) l = x; else h = x; } }
    if (!isFinite(d)) x = was; slideTo(el, x);
  }
  function typeOpen(out) {
    const box = out.closest(".slider"), el = box && box.querySelector('input[type="range"]'); if (!el || el.disabled || box.querySelector(".numin")) return; const cur = figure(out.value || out.textContent), inp = document.createElement("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.className = "numin"; inp.value = isFinite(cur) ? String(cur).replace(".", ",") : ""; inp.setAttribute("aria-label", "Valeur : " + (box.querySelector("span") || {}).textContent.replace("?", "")); out.hidden = true; out.after(inp); inp.focus(); inp.select(); let shut = false;
    const end = ok => { if (shut) return; shut = true; const v = figure(inp.value); inp.remove(); out.hidden = false; if (ok && isFinite(v) && v !== cur) { typeInto(el, out, v); fillSync(el); modSync(); } };
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { end(true); out.focus(); } else if (e.key === "Escape") { end(false); out.focus(); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); const v = figure(inp.value), k = (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1); if (isFinite(v)) inp.value = String(+(v + k).toFixed(2)).replace(".", ","); } }); inp.addEventListener("blur", () => end(true));
  }
  /* the coloured part of a track */
  function fillSync(el) { const lo = +el.min || 0, hi = el.max === "" ? 100 : +el.max, at = v => (v - lo) / (hi - lo || 1) * 100, z = lo < 0 && hi > 0 ? at(0) : 0, v = at(+el.value); el.style.setProperty("--f0", Math.min(z, v).toFixed(1) + "%"); el.style.setProperty("--f1", Math.max(z, v).toFixed(1) + "%"); } /* a setting that goes both ways is filled from its middle */
  function fillAll(root) { for (const el of (root || document).querySelectorAll('input[type="range"]')) fillSync(el); }
  document.addEventListener("input", e => { if (e.target.type === "range") { fillSync(e.target); if (e.target.closest("#insp")) { clearTimeout(modSync.t); modSync.t = setTimeout(modSync, 60); } } }, true);
  document.addEventListener("click", e => { const o = e.target.closest && e.target.closest(".slider output"); if (o) typeOpen(o); });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".slider output")) { e.preventDefault(); typeOpen(e.target); } });
  for (const o of $$(".slider output")) { o.tabIndex = 0; o.title = "Clique pour taper une valeur"; } for (const s of $$(".slider > span")) if (!s.title) s.title = "Double-clic : valeur d'origine";
  /* sliders are also moved by the code (another layer, undo, a style): their tracks follow once per frame */
  function proSync() { if (proSync.on) return; proSync.on = true; requestAnimationFrame(() => { proSync.on = false; fillAll($(".main .page:not([hidden])")); modSync(); const l = sel(); $("#fxPaste").disabled = !PRO.clip || !l; $("#fxCopy").disabled = $("#fxSave").disabled = !l || l.presetId === "i-none"; if (PRO.clip) $("#fxPaste").title = "Applique « " + PRO.name + " » à ce calque (Ctrl Alt V)"; const w = $("#fxNowSw"), n = fxSwatch(l ? l.presetId : ""); w.style.backgroundPosition = n.style.backgroundPosition || ""; w.style.backgroundImage = n.style.backgroundPosition ? "" : "none"; }); }

  /* ---- one search for everything ---- */
  const CMD = { items: [], shown: [], i: 0, back: null };
  function cmdItems() {
    const out = [], add = (g, label, sub, ic, run, x) => out.push({ g, label, sub, ic, run, hay: plain(label + " " + (sub || "") + " " + (x && x.hay || "")), sw: x && x.sw });
    const icon = { accueil: "home", format: "ruler", image: "image", atelier: "atelier", creation: "type", serie: "grid", plans: "scissors", maquettes: "cube", studio: "play", guide: "book" };
    for (const k in PAGE_TEXT) { const nav = document.querySelector('.nav--pages [data-page="' + k + '"] use'); add("Pages", PAGE_TEXT[k][0], PAGE_TEXT[k][1].split(".")[0], nav ? nav.getAttribute("href").slice(3) : icon[k], () => setPage(k)); }
    const A = (l, s, ic, f, h) => add("Actions", l, s, ic, f, { hay: h });
    A("Nouvelle carte", "", "plus", homeAdd, "ajouter"); A("Dupliquer la carte", "", "copy", () => duplicateCard(project.cardIndex)); A("Importer une illustration", "", "upload", () => { setPage("image"); $("#file").click(); }, "image photo"); A("Une carte par image", "", "upload", () => $("#serieFiles").click(), "importer plusieurs"); A("Ouvrir un projet", "", "boxo", () => $("#loadProject").click(), "json charger");
    A("Annuler", "Ctrl Z", "undo", undo); A("Rétablir", "Ctrl Y", "redo", redo); A("Retourner la carte", "F", "flip", () => { if (!["image", "atelier", "creation"].includes(ui.page)) setPage("atelier"); setFace(ui.face === "back" ? "front" : "back"); }, "verso recto dos"); A("Comparer sans finition", "C", "compare", () => { setPage("atelier"); toggleCompare(); }, "avant apres"); A("Épreuve papier", "P", "proof", () => { setPage("atelier"); toggleProof(); }, "cmjn"); A("Peindre la zone", "E", "brush", () => { setPage("atelier"); openMaskEditor(); }, "masque editeur");
    A("Copier la finition", "Ctrl Alt C", "copy", fxCopy); A("Coller la finition", "Ctrl Alt V", "proof", fxPaste); A("Appliquer la finition à toute la série", "", "grid", syncFinishes, "harmoniser"); A(isDark() ? "Interface claire" : "Interface sombre", "", isDark() ? "sun" : "moon", () => setTheme(isDark() ? "light" : "dark"), "theme mode"); A("Tutoriel", "", "book", () => { const t = document.querySelector("[data-tour]"); if (t) t.click(); }, "aide apprendre");
    for (const b of $$("#exportMenu [data-export]")) { const t = b.cloneNode(true), sm = t.querySelector("small"); const sub = sm ? sm.textContent : ""; if (sm) sm.remove(); add("Exporter", t.textContent.trim(), sub, "download", () => b.click(), { hay: "export telecharger fichier" }); }
    project.cards.forEach((c, i) => add("Cartes", c.name || "Carte " + (i + 1), (i + 1) + " sur " + project.cards.length, "image", () => { setCard(i); if (!["image", "atelier", "creation", "plans", "maquettes"].includes(ui.page)) setPage(cardHasArt(c) ? "atelier" : "image"); }, { hay: "carte" }));
    for (const s of styles) add("Mes styles", s.name, PRESET_BY_ID[s.presetId].label, "", () => { const l = fxTarget(); if (!l) { toast("Choisis d'abord une illustration"); return; } setPage("atelier"); fxTake(sel() || l, s); }, { hay: "style", sw: s.presetId });
    for (const p of PRESETS) if (p.id !== "i-none") add("Finitions", p.label, CAT_LABEL[p.cat], "", () => homeFxApply(p.id), { hay: (p.sub || "") + " " + p.id, sw: p.id });
    for (const [g, list] of PRODUCTS) for (const p of list) add("Maquettes", p[1], g, "cube", () => { if (ui.page !== "maquettes") { project.mock.product = p[0]; MK.slotSel = 0; mkAnimInit(true); setPage("maquettes"); autosave(); } else mockSet(p[0]); }, { hay: "3d maquette" });
    for (const [id, label, small] of LIGHTS) add("Lumières", label.replace("Fixe · ", "").replace("Animée · ", ""), small || "", "sun", () => setLight(id), { hay: "lumiere eclairage" });
    return out;
  }
  function cmdFind(q) {
    const w = plain(q).trim().split(/\s+/).filter(Boolean); if (!w.length) return CMD.items.filter(i => i.g === "Pages" || i.g === "Actions" || i.g === "Exporter");
    const hit = []; for (const it of CMD.items) { let s = 0; const l = plain(it.label); for (const k of w) { if (l.startsWith(k)) s += 6; else if (l.includes(" " + k)) s += 4; else if (l.includes(k)) s += 3; else if (it.hay.includes(k)) s += 1; else { s = -1; break; } } if (s > 0) hit.push([s, it]); }
    const best = new Map(); for (const [s, it] of hit) best.set(it.g, Math.max(best.get(it.g) || 0, s)); const order = [...new Set(CMD.items.map(i => i.g))]; hit.sort((a, b) => best.get(b[1].g) - best.get(a[1].g) || order.indexOf(a[1].g) - order.indexOf(b[1].g) || b[0] - a[0]); return hit.slice(0, 60).map(h => h[1]);
  }
  function cmdDraw() {
    const ul = $("#cmdList"); CMD.shown = cmdFind($("#cmdIn").value); CMD.i = 0; ul.textContent = ""; let g = "";
    if (!CMD.shown.length) { const li = document.createElement("li"); li.className = "cmd__none"; li.setAttribute("role", "presentation"); li.textContent = "Rien ne correspond. Essaie « or », « slab », « PDF » ou le nom d'une carte."; ul.append(li); }
    CMD.shown.forEach((it, i) => { if (it.g !== g) { g = it.g; const h = document.createElement("li"); h.className = "cmd__g"; h.setAttribute("role", "presentation"); h.textContent = g; ul.append(h); }
      const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("small"); li.className = "cmd__it"; li.id = "cmd-" + i; li.setAttribute("role", "option"); if (it.sw) li.append(fxSwatch(it.sw)); else li.innerHTML = ICO(it.ic, 1); b.textContent = it.label; s.textContent = it.sub || ""; li.append(b, s); li.addEventListener("click", () => cmdRun(it)); li.addEventListener("pointermove", () => { if (CMD.i !== i) cmdMark(i, true); }); ul.append(li); });
    ul.scrollTop = 0; cmdMark(0, true);
  }
  function cmdMark(i, still) { const n = CMD.shown.length; CMD.i = n ? (i + n) % n : 0; for (const li of $$("#cmdList .cmd__it")) { const on = li.id === "cmd-" + CMD.i; li.setAttribute("aria-selected", String(on)); if (on && !still) li.scrollIntoView({ block: "nearest" }); } $("#cmdIn").setAttribute("aria-activedescendant", n ? "cmd-" + CMD.i : ""); }
  function cmdOpen() { if (ME.layer || FS.el || !$("#gallery").hidden) return; closeMenus(); CMD.back = document.activeElement; CMD.items = cmdItems(); $("#cmd").hidden = false; const f = $("#cmdIn"); f.value = ""; cmdDraw(); f.focus(); }
  function cmdShut(keep) { if ($("#cmd").hidden) return; $("#cmd").hidden = true; if (!keep && CMD.back && CMD.back.isConnected) CMD.back.focus(); }
  function cmdRun(it) { cmdShut(true); if (it) it.run(); }
  $("#cmdBtn").addEventListener("click", e => { e.stopPropagation(); cmdOpen(); }); $("#cmdIn").addEventListener("input", cmdDraw); $("#cmd").addEventListener("pointerdown", e => { if (e.target === $("#cmd")) { e.preventDefault(); cmdShut(); } });
  $("#cmdIn").addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "ArrowDown") { e.preventDefault(); cmdMark(CMD.i + 1); } else if (e.key === "ArrowUp") { e.preventDefault(); cmdMark(CMD.i - 1); } else if (e.key === "Enter") { e.preventDefault(); cmdRun(CMD.shown[CMD.i]); } else if (e.key === "Escape") { e.preventDefault(); cmdShut(); } else if (e.key === "Tab") e.preventDefault(); else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmdShut(); } });
  document.addEventListener("keydown", e => { const m = e.ctrlKey || e.metaKey; if (m && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); cmdOpen(); return; }
    if (m && e.altKey && !e.shiftKey && (e.code === "KeyC" || e.code === "KeyV") && !ME.layer && !/input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || "")) { e.preventDefault(); if (e.code === "KeyC") fxCopy(); else fxPaste(); } });
  renderCatTabs(); proSync();
