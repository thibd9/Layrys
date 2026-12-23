  /* ================= Layris extras: series of cards, zone editor, compare, paper proof, video, shortcuts ================= */

  /* ---- text tokens: {n} card number, {total}, {nom} card name, {serie} series title ---- */
  function resolveTokens(t, layer) {
    if (!t || t.indexOf("{") < 0) return t; const cards = project.cards || [];
    let i = cards.findIndex(c => c.front.layers.includes(layer) || c.back.layers.includes(layer)); if (i < 0) i = project.cardIndex || 0; const c = cards[i] || {};
    return t.replace(/\{n\}/g, pad3(i + 1)).replace(/\{total\}/g, pad3(cards.length)).replace(/\{nom\}/g, c.name || "").replace(/\{serie\}/g, project.title || "");
  }
  function regenTokens() { for (const c of project.cards) for (const doc of [c.front, c.back]) for (const l of doc.layers) if (l.kind === "text" && l.text.text.indexOf("{") >= 0) { regen(l); stale(c); } ui.dirty = true; }
  function addTokenText(kind) {
    const doc = curDoc(); const l = newLayer("text", kind === "serial" ? "Numéro de série" : "Nom de la carte");
    if (kind === "serial") { Object.assign(l.text, { text: "{n}/{total}", font: "JetBrains Mono", weight: "700", size: 3.4, spacing: 1, upper: false, shadow: true }); l.x = 0.5 + 0.34; l.y = 0.5 + 0.455; applyPreset(l, "i-none"); }
    else { Object.assign(l.text, { text: "{nom}", font: "Unbounded", weight: "700", size: 6, spacing: 1, upper: true, shadow: true }); l.y = 0.5 + 0.4; applyPreset(l, "i-none"); }
    doc.layers.push(l); regen(l); ui.selDoc = doc.id; ui.selId = l.id; refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit();
  }

  /* ---- cards of the series ---- */
  function cloneLayer(l) {
    const c = JSON.parse(JSON.stringify({ ...l, src: null, analysis: null, maskImg: null, depthImg: null, reliefImg: null, _bb: null, _rk: null })); c.id = uid(); c.src = l.src; c.analysis = l.analysis; c.depthImg = l.depthImg; c.reliefImg = l.reliefImg; c.version = 1; c.maskVersion = 1; c.depthVersion = 1; c.maskImg = null;
    if (l.maskImg) { const w = l.maskImg.naturalWidth || l.maskImg.width, h = l.maskImg.naturalHeight || l.maskImg.height; const [m, x] = cv(w, h); x.drawImage(l.maskImg, 0, 0); m.dataset.brush = "1"; c.maskImg = m; }
    return c;
  }
  function cloneCard(c, name) { return { id: uid(), name, rarity: c.rarity || "", qty: c.qty == null ? 1 : c.qty, notes: c.notes || "", thumb: c.thumb || "", stale: true, pre: null, front: { id: "front", stock: c.front.stock, fill: c.front.fill || "", coat: c.front.coat, layers: c.front.layers.map(cloneLayer) }, back: { id: "back", stock: c.back.stock, fill: c.back.fill || "", coat: c.back.coat, layers: c.back.layers.map(cloneLayer) } }; }
  /* the illustration of a card is the image layer one actually sees: the top-most visible one */
  function mainLayer(card) { const imgs = card.front.layers.filter(l => l.kind === "image"); return [...imgs].reverse().find(l => l.src && l.visible) || imgs.find(l => l.src) || imgs[0] || null; }
  function setCard(i) {
    if (i < 0 || i >= project.cards.length) return; project.cardIndex = i; const c = project.cards[i]; project.front = c.front; project.back = c.back;
    if (ui.face === "back") { ensureBack(); ensureBackLayer(); }
    ui.selDoc = ui.face === "back" ? "back" : "front"; const doc = project[ui.selDoc]; ui.selId = doc.layers[doc.layers.length - 1]?.id || null;
    history.stack = []; history.idx = -1; history.muted = false; setPicking(0); setBrush(false);
    refreshLayers(); syncInspector(); invalidateThumbs(); renderSeries(false); if (ui.compare) updateCmp(); if (ui.page === "plans") { renderDieline(); renderPreflight(); renderPrintPanel(); } if (ui.page === "creation") crSync(); mockInvalidate(true); ui.dirty = true; commit();
  }
  function duplicateCard(i) { if (tooFast("dupCard")) return; const src = project.cards[i]; const c = cloneCard(src, copyName(src.name)); project.cards.splice(i + 1, 0, c); regenTokens(); setCard(i + 1); autosave(); toastUndo(`« ${src.name} » dupliquée.`, () => dropCards([c], src, "Copie retirée")); }
  function dropCards(made, back, msg) { const cur = curCard(); project.cards = project.cards.filter(c => !made.includes(c)); if (!project.cards.length) return; regenTokens(); setCard(Math.max(0, project.cards.indexOf(made.includes(cur) ? back : cur))); renderSeries(true); autosave(); toast(msg); }
  /* "Ariane copie", then "Ariane copie 2", "Ariane copie 3"… */
  function copyName(name) { const root = name.replace(/ copie( \d+)?$/, ""), has = new Set(project.cards.map(c => c.name)); for (let n = 1; ; n++) { const s = " copie" + (n > 1 ? " " + n : ""), t = root.slice(0, 40 - s.length) + s; if (!has.has(t)) return t; } }
  function deleteCard(i) {
    if (project.cards.length <= 1) { toast("Une série contient au moins une carte"); return; } const c = project.cards[i];
    for (const doc of [c.front, c.back]) for (const l of doc.layers) for (const g of [R, RB, T, PK]) if (g) g.drop(l.id);
    project.cards.splice(i, 1); regenTokens(); setCard(Math.min(i, project.cards.length - 1)); autosave();
    toastUndo("« " + (c.name || "Carte") + " » supprimée.", () => { if (project.cards.includes(c)) return; project.cards.splice(Math.min(i, project.cards.length), 0, c); regenTokens(); setCard(project.cards.indexOf(c)); autosave(); toast("Carte rétablie"); });
  }
  function moveCard(i, dir) { const j = i + dir; if (j < 0 || j >= project.cards.length) return; const cur = curCard(); [project.cards[i], project.cards[j]] = [project.cards[j], project.cards[i]]; project.cardIndex = project.cards.indexOf(cur); regenTokens(); renderSeries(false); autosave(); }
  function recipeOn(l, r) { const keep = ui.baseScale; applyPreset(l, r.preset); ui.baseScale = keep; l.fx.mask = r.mask; l.fx.maskInvert = 0; l.fx.zoneUser = 1; if (r.thr) l.fx.maskThr = r.thr; if (r.accent) { l.fx.accent = 1; l.fx.accentType = r.accent[0]; l.fx.accentMask = r.accent[1]; l.fx.accentColor = ""; } else l.fx.accent = 0; }
  var RARITIES = [
    ["Commune", "impression seule", { preset: "i-none", mask: 0 }],
    ["Peu commune", "vernis sélectif sur le sujet", { preset: "v-gloss", mask: 9 }],
    ["Rare", "holo sur le fond", { preset: "h-rainbow", mask: 7 }],
    ["Super rare", "holo mosaïque à l'intérieur, bordure argent", { preset: "h-mosaic", mask: 1, accent: [1, 2] }],
    ["Ultra rare", "holo gravé et traits argentés", { preset: "h-etched", mask: 0, accent: [1, 10] }],
    ["Secrète", "holo micro-stries et traits dorés", { preset: "h-starlight", mask: 0, accent: [0, 10] }],
    ["Hyper rare", "carton métallisé or", { preset: "h-goldboard", mask: 0 }],
  ];
  function declineRarities() {
    const src = curCard(); const base = src.name.split(" · ")[0]; const li = src.front.layers.indexOf(mainLayer(src)); if (li < 0) { toast("Ajoute d'abord une illustration à la carte"); return; }
    const made = RARITIES.map(([label, , r]) => { const c = cloneCard(src, base + " · " + label); c.rarity = label; recipeOn(c.front.layers[li], r); return c; });
    project.cards.splice(project.cardIndex + 1, 0, ...made); regenTokens(); renderSeries(true); autosave();
    toastUndo(`${made.length} raretés créées à partir de « ${base} ».`, () => { const cur = curCard(); project.cards = project.cards.filter(c => !made.includes(c)); regenTokens(); setCard(Math.max(0, project.cards.indexOf(made.includes(cur) ? src : cur))); autosave(); toast("Versions retirées"); });
  }
  function syncFinishes() {
    const src = curCard(); const srcImgs = src.front.layers.filter(l => l.kind === "image"); if (!srcImgs.length || project.cards.length < 2) { toast("Il faut au moins deux cartes dans la série"); return; }
    const was = []; for (const c of project.cards) if (c !== src) for (const l of c.front.layers) if (l.kind === "image") was.push([c, l, { fx: { ...l.fx }, presetId: l.presetId, picks: l.picks.map(p => [...p]), pickTol: l.pickTol, win: [...l.win], opacity: l.opacity, blend: l.blend }]);
    for (const c of project.cards) { if (c === src) continue; c.front.layers.filter(l => l.kind === "image").forEach((l, i) => { const s = srcImgs[Math.min(i, srcImgs.length - 1)]; const blur = l.fx.blur; const mask = s.fx.mask === 4 ? (l.maskImg ? 4 : 0) : s.fx.mask; l.fx = { ...s.fx, mask }; l.presetId = s.presetId; l.picks = s.picks.map(p => [...p]); l.pickTol = s.pickTol; l.win = [...s.win]; l.opacity = s.opacity; l.blend = s.blend; if (l.src && blur !== l.fx.blur) { l.analysis = analysisFor(l.src, l.fx.blur); l.version++; } }); stale(c); }
    renderSeries(true); autosave();
    toastUndo(`Finitions de « ${src.name} » appliquées à ${project.cards.length - 1} carte${project.cards.length > 2 ? "s" : ""}.`, () => { for (const [c, l, o] of was) { const blur = l.fx.blur; Object.assign(l, o); if (l.src && blur !== l.fx.blur) { l.analysis = analysisFor(l.src, l.fx.blur); l.version++; } stale(c); } renderSeries(true); mockInvalidate(true); ui.dirty = true; autosave(); toast("Finitions d'origine rétablies"); });
  }
  function newCard() {
    if (tooFast("newCard")) return;
    const src = curCard(); const c = cloneCard(src, "Carte " + (project.cards.length + 1)); c.front.layers = []; c.stale = true; c.rarity = ""; c.qty = 1; c.notes = "";
    project.cards.push(c); regenTokens(); renderSeries.focus = [project.cards.length - 1, "name"]; setCard(project.cards.length - 1); autosave(); toastUndo(c.name + " ajoutée. Elle est vide : choisis son illustration.", () => dropCards([c], src, "Carte retirée"));
  }
  function cardsFromFiles(files) {
    const list = [...files].filter(isPic); if (!list.length) { if ([...files].length) toast(NOT_PIC); return; } const tpl = curCard(); let left = list.length, fill = !cardHasArt(tpl); const made = [], bad = [];
    const landed = () => { if (--left > 0) return; regenTokens(); setCard(project.cardIndex); renderSeries(true); autosave(); const n = list.length - bad.length, no = bad.length ? ` ${bad.length === 1 ? `« ${bad[0]} » n'a pas pu être lue` : bad.length + " fichiers n'ont pas pu être lus"}.` : ""; if (!n) { toast(no.trim()); return; } const msg = `${n} image${n > 1 ? "s" : ""} : une carte chacune, avec les finitions de la carte active.` + no; if (made.length) toastUndo(msg, () => dropCards(made, tpl, "Cartes retirées")); else toast(msg); };
    list.forEach(f => loadFile(f, (im, name) => {
      const nm = name.replace(/\.[^.]+$/, "").slice(0, 32); const onTpl = fill; fill = false; const c = onTpl ? tpl : cloneCard(tpl, nm); if (onTpl) { if (/^Carte \d+$/.test(c.name)) c.name = nm; stale(c); }
      let l = mainLayer(c); if (!l) { l = newLayer("image", nm); applyPreset(l, "i-none"); c.front.layers.push(l); }
      setSrc(l, im); delete l.assetId; l.name = nm; fitLayer(l, "cover"); if (l.fx.mask === 4) { const cat = (PRESET_BY_ID[l.presetId] || {}).cat; l.fx.mask = (cat === "foil" || cat === "varnish" || cat === "emboss") ? 10 : 0; l.maskImg = null; }
      if (!onTpl) { project.cards.push(c); made.push(c); } landed();
    }, () => { bad.push(f.name || "image"); landed(); }));
  }
  function finishSummary(c) {
    const names = []; for (const l of c.front.layers) { if (!l.visible) continue; const p = PRESET_BY_ID[l.presetId]; if (p && p.id !== "i-none" && !names.includes(p.label)) names.push(p.label); if (l.fx.accent) { const a = ACCENTS.find(a => a.type === l.fx.accentType); if (a && !names.includes(a.label)) names.push(a.label); } }
    return names.length ? names.join(" + ") : "Impression seule";
  }
  function updateCardNav() { const n = project.cards.length, i = project.cardIndex; { const b = $("#cardNavName"), nm = curCard().name; b.textContent = n > 1 ? `${i + 1}/${n} · ${nm}` : nm; b.title = (n > 1 ? `Carte ${i + 1} sur ${n} : ${nm}. ` : "") + "Ouvrir la série"; } $("#cardPrev").disabled = i <= 0; $("#cardNext").disabled = i >= n - 1; if (ui.page === "atelier") { renderCardList(); renderSheet(); } checkStray(); }
  function syncBacks() { for (const c of project.cards) { if (c.back === project.back) continue; for (const l of c.back.layers) if (l.kind === "back") regen(l); c.stale = true; } }
  /* ---- Série (v67): the cards of the set as a list. One row per card: order, number, thumbnail, name, rarity, copies to print, state, actions ---- */
  const cardQty = c => c.qty == null ? 1 : Math.max(0, c.qty | 0);
  function serieSum() {
    const n = project.cards.length, total = project.cards.reduce((s, c) => s + cardQty(c), 0), d = fmtDims(), L = imposeLayout(project.impose.sheet, d.w, d.h, project.print.bleed), sheets = L.per ? Math.ceil(total / L.per) : 0, fr = v => v.toLocaleString("fr-FR");
    const sheetName = { A4: "A4", A3: "A3", SRA3: "SRA3", LETTER: "Lettre" }[project.impose.sheet] || project.impose.sheet;
    $("#serieSum").innerHTML = `<div><dt>${fr(n)}</dt><dd>carte${n > 1 ? "s" : ""} dans la série</dd></div><div><dt>${fr(total)}</dt><dd>exemplaire${total > 1 ? "s" : ""} à imprimer</dd></div><div title="Estimation : ${L.per || 0} cartes par feuille ${sheetName}, recto verso. La feuille se choisit dans Planche d'imposition."><dt>${L.per ? "≈ " + fr(sheets) : "–"}</dt><dd>feuille${sheets > 1 ? "s" : ""} ${sheetName}${L.per ? ", " + L.per + " cartes par feuille" : ""}</dd></div>`;
    $("#serieCount").textContent = `· ${n}`; $("#serieCurName").textContent = `${pad3(project.cardIndex + 1)} ${curCard().name}`;
    const one = n === 1, empty = !cardHasArt(curCard());
    $("#serieHint").textContent = one && empty ? "Ta série contient une carte, encore vide. Choisis son illustration, puis ajoute les autres cartes ici." : one ? "Ta série contient une seule carte. Ajoute les autres une par une, ou crée-les d'un coup avec « Une carte par image », plus bas." : "La carte active, surlignée, est celle que montrent Illustration, Finitions, Impression et les maquettes. Clique sur une vignette pour en changer.";
  }
  function renderSeries(full) {
    if (typeof railSync === "function") railSync();
    updateCardNav(); if (ui.page !== "serie") return; renderPull();
    const el = $("#contact"), n = project.cards.length; if (document.activeElement !== $("#serieTitle")) $("#serieTitle").value = project.title;
    /* the list is rebuilt: the control that had the focus gets it back */
    let foc = renderSeries.focus || null; renderSeries.focus = null; { const fa = document.activeElement; if (!foc && fa && el.contains(fa) && fa.closest(".srow")) foc = [+fa.closest(".srow").dataset.i, fa.dataset.k]; }
    el.innerHTML = ""; el.setAttribute("role", "list");
    const head = document.createElement("div"); head.className = "srow srow--head"; head.setAttribute("aria-hidden", "true"); head.innerHTML = "<span></span><span>N°</span><span></span><span>Nom</span><span>Rareté</span><span>Exemplaires</span><span>État</span><span></span>"; el.append(head);
    const rar = RARITIES.map(r => r[0]);
    const btn = (cls, html, title, fn, k) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; if (title) { b.title = title; b.setAttribute("aria-label", title); } b.dataset.k = k; b.addEventListener("click", fn); return b; };
    const open = (i, p) => { if (i !== project.cardIndex) setCard(i); setPage(p); };
    project.cards.forEach((c, i) => {
      const has = cardHasArt(c), cur = i === project.cardIndex, nm = c.name || "Carte " + (i + 1);
      if (has && (full || c.pre == null)) { try { c.pre = swapCard(c, () => preflightItems(true).filter(it => it.level === "warn").length); } catch (e) { c.pre = 0; } }
      const row = document.createElement("div"); row.className = "srow" + (has ? "" : " is-empty"); row.dataset.i = i; row.setAttribute("role", "listitem"); if (cur) row.setAttribute("aria-current", "true");
      const ord = document.createElement("span"); ord.className = "srow__ord"; const up = btn("", ICO("up", 1), "Monter « " + nm + " » dans la série", () => { renderSeries.focus = [i - 1, "up"]; moveCard(i, -1); }, "up"), dn = btn("", ICO("down", 1), "Descendre « " + nm + " » dans la série", () => { renderSeries.focus = [i + 1, "down"]; moveCard(i, 1); }, "down"); up.disabled = i === 0; dn.disabled = i === n - 1; ord.append(up, dn);
      const num = document.createElement("span"); num.className = "srow__num"; num.textContent = pad3(i + 1);
      const img = btn("srow__img", "", cur ? "Carte active" : "Rendre « " + nm + " » active", () => { if (i !== project.cardIndex) setCard(i); }, "img"); img.setAttribute("aria-pressed", String(cur)); img.addEventListener("dblclick", () => open(i, has ? "atelier" : "image"));
      if (has) thumbOn(img, c); else img.innerHTML = ICO("image");
      const main = document.createElement("div"); main.className = "srow__main";
      const name = document.createElement("input"); name.type = "text"; name.className = "srow__name"; name.maxLength = 40; name.value = c.name; name.dataset.k = "name"; name.setAttribute("aria-label", "Nom de la carte " + pad3(i + 1)); name.autocomplete = "off";
      name.addEventListener("input", () => { c.name = name.value; updateCardNav(); if (cur) $("#serieCurName").textContent = `${pad3(i + 1)} ${c.name}`; }); name.addEventListener("change", () => { if (!name.value.trim()) { c.name = name.value = "Carte " + (i + 1); updateCardNav(); if (cur) $("#serieCurName").textContent = `${pad3(i + 1)} ${c.name}`; } regenTokens(); autosave(); });
      const sub = document.createElement("span"); sub.className = "srow__sub"; if (cur) { const t = document.createElement("em"); t.textContent = "Carte active"; sub.append(t); }
      if (has) { const f = document.createElement("span"); f.textContent = f.title = finishSummary(c); sub.append(f); } else sub.append(btn("link-btn", "Choisir son illustration " + ICO("right", 1), "", () => open(i, "image"), "pick"));
      main.append(name, sub);
      const rt = document.createElement("span"); rt.className = "rtag"; const ri = rar.indexOf(c.rarity || ""); rt.dataset.rar = ri; const dot = document.createElement("i"); const sel = document.createElement("select"); sel.dataset.k = "rar"; sel.setAttribute("aria-label", "Rareté de « " + nm + " »");
      for (const [v, t] of [["", "Sans rareté"], ...rar.map(r => [r, r])]) { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.append(o); } if (c.rarity && ri < 0) { const o = document.createElement("option"); o.value = c.rarity; o.textContent = c.rarity; sel.append(o); } sel.value = c.rarity || "";
      sel.addEventListener("change", () => { c.rarity = sel.value; rt.dataset.rar = rar.indexOf(c.rarity); renderPull(); mockInvalidate(true); autosave(); }); rt.append(dot, sel);
      const ql = document.createElement("label"); ql.className = "srow__qty"; const qi = document.createElement("input"); qi.type = "number"; qi.min = "0"; qi.max = "999999"; qi.step = "1"; qi.value = cardQty(c); qi.dataset.k = "qty"; qi.setAttribute("aria-label", "Exemplaires à imprimer de « " + nm + " »"); const qs = document.createElement("span"); qs.textContent = "ex.";
      qi.addEventListener("change", () => { c.qty = clamp(Math.round(+qi.value || 0), 0, 999999); qi.value = c.qty; serieSum(); renderImposition(); autosave(); }); ql.append(qi, qs);
      const st = !has ? btn("stag none", "<i></i>Vide", "Sans illustration : la choisir", () => open(i, "image"), "st") : c.pre ? btn("stag warn", "<i></i>À vérifier", c.pre + " point" + (c.pre > 1 ? "s" : "") + " à vérifier avant impression : ouvrir le contrôle", () => open(i, "plans"), "st") : btn("stag ok", "<i></i>Prête", "Prête pour l'impression : ouvrir Impression", () => open(i, "plans"), "st");
      const acts = document.createElement("span"); acts.className = "srow__acts";
      acts.append(btn("btn small", ICO("image", 1) + "<span>Illustration</span>", "Ouvrir « " + nm + " » dans Illustration", () => open(i, "image"), "aimg"));
      const fb = btn("btn small", ICO("atelier", 1) + "<span>Finitions</span>", has ? "Ouvrir « " + nm + " » dans Finitions" : "Choisis d'abord une illustration", () => open(i, "atelier"), "afx"); fb.disabled = !has; acts.append(fb);
      acts.append(btn("srow__ic", ICO("copy", 1), "Dupliquer « " + nm + " »", () => { renderSeries.focus = [i + 1, "name"]; duplicateCard(i); }, "dup"));
      const del = btn("srow__ic", ICO("trash", 1), n > 1 ? "Supprimer « " + nm + " »" : "Une série contient au moins une carte", () => { renderSeries.focus = [Math.min(i, n - 2), "img"]; deleteCard(i); }, "del"); del.disabled = n <= 1; acts.append(del);
      row.append(ord, num, img, main, rt, ql, st, acts); el.append(row);
    });
    const add = document.createElement("button"); add.type = "button"; add.className = "srow-add"; add.innerHTML = ICO("plus", 1) + " Ajouter une carte"; add.dataset.k = "add"; add.addEventListener("click", newCard); el.append(add);
    if (foc) { const r = el.querySelector('.srow[data-i="' + foc[0] + '"]'); let t = r && r.querySelector('[data-k="' + foc[1] + '"]'); if (t && t.disabled) t = r.querySelector('[data-k="' + (foc[1] === "up" ? "down" : foc[1] === "down" ? "up" : "img") + '"]'); if (t) { t.focus({ preventScroll: foc[1] !== "name" }); if (foc[1] === "name" && t.select) t.select(); } }
    serieSum(); renderImposition();
  }
  function renderImposition() {
    const d = fmtDims(); const o = project.impose; const L = imposeLayout(o.sheet, d.w, d.h, project.print.bleed); const who = (o.what === "card" ? [curCard()] : project.cards).filter(cardHasArt), slotOf = []; for (const c of who) for (let k = Math.min(sheetCopies(c), L.per - slotOf.length); k > 0; k--) slotOf.push(project.cards.indexOf(c) + 1); const count = who.reduce((t, c) => t + sheetCopies(c), 0); const sheetsN = L.per ? Math.ceil(count / L.per) : 0;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.pw} ${L.ph}" width="${L.pw > L.ph ? 300 : 210}" role="img" aria-label="Aperçu de la planche"><rect width="${L.pw}" height="${L.ph}" fill="#fff" stroke="#cfc9bb"/>`;
    for (let k = 0; k < L.per; k++) { const col = k % L.cols, row = Math.floor(k / L.cols); const x = L.x0 + col * L.cw, y = L.y0 + row * L.ch; const on = k < count; svg += `<rect x="${x}" y="${y}" width="${L.cw}" height="${L.ch}" fill="${on ? "#ffe3c4" : "#f3f1ea"}"/><rect x="${x + L.b}" y="${y + L.b}" width="${L.w}" height="${L.h}" rx="${d.r}" fill="${on ? "#f47a1a" : "#e2ded3"}"/>`; if (on) svg += `<text x="${x + L.cw / 2}" y="${y + L.ch / 2 + 4}" font-size="11" font-family="Figtree, sans-serif" font-weight="700" text-anchor="middle" fill="#241300">${pad3(slotOf[k])}</text>`; }
    for (const [x1, y1, x2, y2] of cropLines(L)) svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1c1a16" stroke-width="0.5"/>`;
    $("#impPreview").innerHTML = svg + "</svg>";
    $("#impNote").textContent = L.per ? `${L.cols} × ${L.rows} = ${L.per} cartes par feuille ${L.pw > L.ph ? "(paysage)" : "(portrait)"} · ${count} carte${count > 1 ? "s" : ""} à monter · ${sheetsN} feuille${sheetsN > 1 ? "s" : ""}${o.back ? " recto verso" : ""}. Traits de coupe sur chaque ligne de coupe, gouttière de ${2 * L.b} mm entre les cartes.` : "La carte est trop grande pour cette feuille : choisis un format de feuille plus grand.";
  }
  function fabricationSteps() {
    const steps = []; const front = project.front, back = project.back; const hasBack = back.layers.some(l => l.visible && l.src); steps.push("Impression quadri CMJN " + (hasBack ? "recto verso" : "recto"));
    const procs = new Set([...procsOf(front), ...(hasBack ? procsOf(back) : [])]);
    if (procs.has("holo")) steps.push("Support ou film holographique, avec blanc de soutien sélectif sous les zones mates");
    if (procs.has("ink")) steps.push("Encre spéciale : un groupe d'impression supplémentaire");
    if (procs.has("foil")) { const tints = new Set(); for (const doc of [front, back]) for (const l of doc.layers) { if (!l.visible) continue; const p = PRESET_BY_ID[l.presetId]; if (p && p.cat === "foil") tints.add(p.label.replace(/^Dorure /, "")); if (l.fx.accent && ACCENT_PROCESS(l.fx.accentType) === "foil") { const a = ACCENTS.find(a => a.type === l.fx.accentType); if (a) tints.add(a.label.toLowerCase()); } } steps.push(`Dorure à chaud : ${tints.size} film${tints.size > 1 ? "s" : ""} (${[...tints].join(", ")}), un cliché par film`); }
    if (procs.has("emboss")) steps.push("Embossage : une forme et sa contre-forme");
    if (procs.has("varnish")) steps.push("Vernis sélectif : un écran de sérigraphie");
    steps.push("Laminage " + ({ gloss: "brillant", satin: "satiné", matte: "mat", none: "aucun" })[project.coatKind]); const d = fmtDims(); steps.push(`Découpe à la forme, angles r ${d.r} mm` + (project.edge ? ", puis teinte de tranche" : ""));
    return steps;
  }

  /* ---- preflight helpers ---- */
  /* share of a process plate that is thinner than 0.3 mm: binary opening with a 3 px square at 10 px/mm */
  function thinRatio(doc, prc) {
    const d = fmtDims(); const m = processMaskCanvas(doc, prc, d.w, d.h, 0, 254); if (!m) return null; const w = m.width, h = m.height; const px = m.getContext("2d").getImageData(0, 0, w, h).data; const n = w * h; const a = new Uint8Array(n); let total = 0;
    for (let i = 0; i < n; i++) if (px[i * 4] > 127) { a[i] = 1; total++; } if (total < 60) return null;
    const er = new Uint8Array(n); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (a[i] && a[i - 1] && a[i + 1] && a[i - w] && a[i + w] && a[i - w - 1] && a[i - w + 1] && a[i + w - 1] && a[i + w + 1]) er[i] = 1; }
    let kept = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (a[i] && (er[i] || er[i - 1] || er[i + 1] || er[i - w] || er[i + w] || er[i - w - 1] || er[i - w + 1] || er[i + w - 1] || er[i + w + 1])) kept++; }
    return 1 - kept / total;
  }
  function alphaBox(l) {
    if (l._bb && l._bb.v === l.version) return l._bb.box; const w = 250, h = Math.max(8, Math.round(250 * l.h / l.w)); const [c, x] = cv(w, h); x.drawImage(l.src, 0, 0, w, h); const px = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) if (px[(y * w + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const box = x1 < 0 ? null : [x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h]; l._bb = { v: l.version, box }; return box;
  }
  /* card, when given: that card, and only what is known without drawing it (definition, bleed, hidden layers) */
  function preflightItems(quick, card) {
    const d = fmtDims(); const b = project.print.bleed, safe = project.print.safe; const items = []; const add = (level, text) => items.push({ level, text });
    for (const [face, doc] of [["Recto", card ? card.front : project.front], ["Verso", card ? card.back : project.back]]) {
      const imgs = doc.layers.filter(l => l.kind === "image" && l.visible && l.src);
      if (!imgs.length) add(face === "Recto" ? "warn" : "ok", `${face} : ${face === "Recto" ? "aucune illustration importée" : "pas d'image, motif généré"}`);
      for (const l of imgs) {
        const wmm = l.scale * d.w; const dpi = l.w / (wmm / 25.4); add(dpi >= 300 ? "ok" : "warn", `${face} · « ${l.name} » : ${Math.round(dpi)} dpi à l'impression (${l.w} × ${l.h} px)` + (dpi >= 300 ? "" : ". Vise 300 dpi ou plus"));
        const hmm = wmm * l.h / l.w; const covers = wmm >= d.w + 2 * b - 0.01 && hmm >= d.h + 2 * b - 0.01 && Math.abs(l.x - 0.5) * d.w <= (wmm - d.w - 2 * b) / 2 + 0.01 && Math.abs(l.y - 0.5) * d.h <= (hmm - d.h - 2 * b) / 2 + 0.01; if (l === imgs[0]) add(covers ? "ok" : "warn", covers ? `${face} · le visuel couvre le fond perdu de ${b} mm` : `${face} · le visuel ne couvre pas le fond perdu (${b} mm) : agrandis-le dans Illustration, panneau « Cadrer »`);
        if (!card && l.analysis && l.analysis.data) { const px = l.analysis.data; let hot = 0, tot = 0; for (let i = 0; i < px.length; i += 16) { const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]); tot++; if (mx > 232 && (mx - mn) / mx > 0.88) hot++; } const r = hot / Math.max(1, tot); if (r > 0.06) add("warn", `${face} · « ${l.name} » : ${Math.round(r * 100)} % de couleurs très saturées, plus ternes une fois imprimées en CMJN. Vérifie avec « Couleurs imprimées » (touche P dans Finitions)`); }
      }
      for (const l of doc.layers) {
        if (!l.visible) { add("info", `${face} · calque « ${l.name} » masqué : il ne sera pas exporté`); continue; }
        if (!card && (l.kind === "text" || l.kind === "badge") && l.src && !l.rot) { const bb = alphaBox(l); if (bb) { const x0 = l.x + (bb[0] - 0.5) * l.scale, x1 = l.x + (bb[2] - 0.5) * l.scale, y0 = l.y + (bb[1] - 0.5) * l.scale, y1 = l.y + (bb[3] - 0.5) * l.scale; const sx = safe / d.w, sy = safe / d.h; const inside = x0 >= sx && x1 <= 1 - sx && y0 >= sy && y1 <= 1 - sy; add(inside ? "ok" : "warn", inside ? `${face} · « ${l.name} » est dans la zone de sécurité` : `${face} · « ${l.name} » dépasse la zone de sécurité de ${safe} mm : il risque d'être coupé`); } }
      }
      if (T && !card) for (const prc of procsOf(doc)) { if (prc !== "foil" && prc !== "varnish" && prc !== "emboss") continue; let r = null; try { r = thinRatio(doc, prc); } catch (e) { r = null; } if (r == null) continue; const nm = { foil: "dorure", varnish: "vernis", emboss: "embossage" }[prc]; add(r > 0.25 ? "warn" : "ok", r > 0.25 ? `${face} · ${nm} : ${Math.round(r * 100)} % de la zone est plus fine que 0,3 mm et risque de mal marquer. Épaissis-la dans l'éditeur de zone (Dilater)` : `${face} · ${nm} : traits d'au moins 0,3 mm`); }
    }
    if (!quick) { add(safe >= 2 ? "ok" : "warn", `Sécurité ${safe} mm` + (safe >= 2 ? "" : " : 3 mm recommandés")); add(b >= 2 ? "ok" : "warn", `Fond perdu ${b} mm` + (b >= 2 ? "" : " : 3 mm recommandés")); }
    return items;
  }

  /* ---- before / after slider ---- */
  function updateCmp() {
    card.classList.toggle("comparing", !!ui.compare); $("#cmpBtn").setAttribute("aria-pressed", String(!!ui.compare)); const selEl = $("#cmpWith"); $("#cmpBar").hidden = !ui.compare; if (!ui.compare || !T) return;
    const opts = [["art", "Sans finition"]].concat(project.cards.filter(c => c !== curCard()).map(c => ["card:" + c.id, "Carte : " + c.name])); if (!opts.some(o => o[0] === ui.cmpWith)) ui.cmpWith = "art";
    selEl.innerHTML = ""; for (const [v, t] of opts) { const o = document.createElement("option"); o.value = v; o.textContent = t; selEl.append(o); } selEl.value = ui.cmpWith;
    const back = ui.face === "back"; const px = Math.max(300, Math.min(1400, Math.round(card.clientWidth * Math.min(window.devicePixelRatio || 1, 2)))); const a = aspect(); let url, label; { const w = ui.cmpWith === "art" ? curDoc() : (o => back ? o.back : o.front)(project.cards.find(c => "card:" + c.id === ui.cmpWith)); if (!docReady(w, { view: ui.cmpWith === "art" ? 1 : 0, viewAll: true })) { clearTimeout(updateCmp.t); updateCmp.t = setTimeout(updateCmp, 60); return; } }
    if (ui.cmpWith === "art") { thumbCanvas.width = px; thumbCanvas.height = Math.round(px / a); T.renderDoc(curDoc(), { pointer: [0.5, 0.5], tilt: [0, 0], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 1, viewAll: true, proof: ui.proof }); url = thumbCanvas.toDataURL("image/jpeg", 0.92); label = "Sans finition"; }
    else { const c = project.cards.find(c => "card:" + c.id === ui.cmpWith); url = snapshotDoc(back ? c.back : c.front, px, [0.35, 0.3], [0, 0], { proof: ui.proof, glare: glareO() }); label = c.name; }
    $(back ? "#cmpBack" : "#cmpFront").src = url; $("#cmpTagL").textContent = label; $("#cmpTagR").textContent = ui.cmpWith === "art" ? "Avec finition" : curCard().name;
  }
  function toggleCompare() { ui.compare = !ui.compare; if (ui.compare && !card.style.getPropertyValue("--cmp")) card.style.setProperty("--cmp", "50%"); updateCmp(); }
  function toggleProof() { ui.proof = !ui.proof; bench.classList.toggle("proofing", ui.proof); $("#proofBtn").setAttribute("aria-pressed", String(ui.proof)); if (ui.compare) updateCmp(); ui.dirty = true; if (ui.proof) toast("Épreuve papier : couleurs CMJN simulées sur l'image imprimée, les reflets restent ceux des finitions"); }
  (function () {
    const h = $("#cmpHandle"); let drag = false; const setPos = x => { const r = card.getBoundingClientRect(); card.style.setProperty("--cmp", clamp((x - r.left) / r.width * 100, 2, 98).toFixed(1) + "%"); };
    h.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); drag = true; h.setPointerCapture(e.pointerId); setPos(e.clientX); });
    h.addEventListener("pointermove", e => { if (drag) { e.stopPropagation(); setPos(e.clientX); } });
    const end = e => { if (drag) { drag = false; e.stopPropagation(); } }; h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
    h.addEventListener("keydown", e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); e.stopPropagation(); const cur = parseFloat(card.style.getPropertyValue("--cmp")) || 50; card.style.setProperty("--cmp", clamp(cur + (e.key === "ArrowLeft" ? -4 : 4), 2, 98) + "%"); });
    $("#cmpBtn").addEventListener("click", toggleCompare); $("#cmpStop").addEventListener("click", toggleCompare); $("#cmpBar").addEventListener("pointerdown", e => e.stopPropagation()); $("#viewsPop").addEventListener("click", e => { if (e.target.closest("button")) $("#viewsPop").hidden = true; }); $("#cmpWith").addEventListener("change", e => { ui.cmpWith = e.target.value; updateCmp(); }); $("#proofBtn").addEventListener("click", toggleProof);
  })();

  /* ---- hook called after every committed change ---- */
  var commitTimer = null;
  function onCommit() { clearTimeout(commitTimer); commitTimer = setTimeout(() => { if (ui.page === "image") imgSync(); if (ui.page === "creation") crList(); const c = curCard(); if (c) { stale(c); } if (ui.compare) updateCmp(); if (ui.page === "serie") renderSeries(false); if (ui.page === "plans") renderPreflight(); if (ui.page === "atelier") { renderCardList(); renderSheet(); } railSync(); mockInvalidate(false); }, 300); }

  /* ================= zone editor (full screen) ================= */
  var ME = { layer: null, w: 0, h: 0, mask: null, mx: null, px: null, tool: "brush", mode: "add", size: 44, hard: 0.85, tol: 0.18, contig: true, view: "over", undo: [], drawing: false, last: null, rect0: null, zoom: 1 };
  function meAlpha() { const d = ME.mx.getImageData(0, 0, ME.w, ME.h).data; const a = new Uint8ClampedArray(ME.w * ME.h); for (let i = 0, j = 3; i < a.length; i++, j += 4) a[i] = d[j]; return a; }
  function mePut(a) { const im = ME.mx.createImageData(ME.w, ME.h); const d = im.data; for (let i = 0, j = 0; i < a.length; i++, j += 4) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = a[i]; } ME.mx.putImageData(im, 0, 0); }
  function mePush() { ME.undo.push(meAlpha()); if (ME.undo.length > 12) ME.undo.shift(); }
  function meUndo() { const a = ME.undo.pop(); if (a) { mePut(a); meRender(); meStats(); } else toast("Rien à annuler"); }
  function meRender() {
    const x = $("#meOv").getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, ME.w, ME.h); if (ME.view === "img") return;
    if (ME.view === "mask") { x.fillStyle = "#000"; x.fillRect(0, 0, ME.w, ME.h); x.drawImage(ME.mask, 0, 0); return; }
    x.drawImage(ME.mask, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#ff7a1a"; x.fillRect(0, 0, ME.w, ME.h); x.globalCompositeOperation = "source-over"; meHoverDraw(x);
  }
  function meStats() { const a = meAlpha(); let s = 0; for (let i = 0; i < a.length; i += 4) s += a[i]; const pct = s / 255 / (a.length / 4) * 100; $("#meInfo").textContent = `Zone : ${pct < 10 ? pct.toFixed(1).replace(".", ",") : Math.round(pct)} % de l'illustration. Orange = finition appliquée.`; }
  function meFit() { const st = $("#meStage"); const aw = Math.max(120, st.clientWidth - 40), ah = Math.max(120, st.clientHeight - 40); const k = Math.min(aw / ME.w, ah / ME.h) * ME.zoom; const wrap = $("#meWrap"); wrap.style.width = Math.round(ME.w * k) + "px"; wrap.style.height = Math.round(ME.h * k) + "px"; }
  function meFromLum(source) { const [c, x] = cv(ME.w, ME.h); x.fillStyle = "#000"; x.fillRect(0, 0, ME.w, ME.h); x.drawImage(source, 0, 0, ME.w, ME.h); const z = x.getImageData(0, 0, ME.w, ME.h).data; const a = new Uint8ClampedArray(ME.w * ME.h); for (let i = 0, j = 0; i < a.length; i++, j += 4) a[i] = z[j]; return a; }
  function meZoneAlpha(mode, invert) {
    const l = ME.layer; const la = l.w / l.h; thumbCanvas.width = ME.w; thumbCanvas.height = ME.h; const temp = { ...l, x: 0.5, y: 0.5, scale: 1, rot: 0, opacity: 1, blend: "normal", visible: true, fx: { ...l.fx, mask: mode, maskInvert: invert ? 1 : 0, accent: 0 } };
    T.renderDoc({ stock: "#000000", layers: [temp], coat: 0 }, { pointer: [0.5, 0.5], tilt: [0, 0], aspect: la, intensity: 1, seed: ui.seed, selectedId: null, view: 9, viewAll: true, clearColor: [0, 0, 0], noCoat: true });
    return meFromLum(thumbCanvas);
  }
  function meZone(mode) { if (!T) return; mePush(); const z = meZoneAlpha(mode, 0); const a = meAlpha(); const add = ME.mode === "add"; for (let i = 0; i < a.length; i++) a[i] = add ? Math.max(a[i], z[i]) : Math.min(a[i], 255 - z[i]); mePut(a); meRender(); meStats(); }
  function meStamp(x, y) {
    const r = ME.size / 2; const g = ME.mx; g.globalCompositeOperation = ME.mode === "add" ? "source-over" : "destination-out";
    if (ME.hard >= 0.98) g.fillStyle = "#fff"; else { const gr = g.createRadialGradient(x, y, r * ME.hard, x, y, r); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; }
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.globalCompositeOperation = "source-over";
  }
  function meLine(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.ceil(d / Math.max(1, ME.size / 6))); for (let i = 1; i <= n; i++) meStamp(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); }
  /* Shapes: the illustration is cut along its contours into closed regions. A click, or a drag across several, adds or removes whole regions. */
  function meShapes() {
    const w = ME.w, h = ME.h, n = w * h, px = ME.px, key = ME.tol.toFixed(2); if (ME.shapes && ME.shapes.key === key) return ME.shapes;
    const { lab, count } = segmentRegions(px, w, h, ME.tol);
    const box = new Int32Array(count * 4); for (let k = 0; k < count; k++) { box[k * 4] = w; box[k * 4 + 1] = h; } for (let i = 0; i < n; i++) { const L = lab[i]; if (L < 0) continue; const x = i % w, y = (i - x) / w, o = L * 4; if (x < box[o]) box[o] = x; if (y < box[o + 1]) box[o + 1] = y; if (x > box[o + 2]) box[o + 2] = x; if (y > box[o + 3]) box[o + 3] = y; }
    return (ME.shapes = { key, lab, count, box });
  }
  const meLabAt = (x, y) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= ME.w || y >= ME.h) return -1; return meShapes().lab[y * ME.w + x]; };
  function meShapeAt(x, y) { const L = meLabAt(x, y); if (L < 0 || (ME.shapeDone && ME.shapeDone.has(L))) return; if (ME.shapeDone) ME.shapeDone.add(L); const S = ME.shapes, w = ME.w, o = L * 4, a = meAlpha(), val = ME.mode === "add" ? 255 : 0; for (let yy = S.box[o + 1]; yy <= S.box[o + 3]; yy++) for (let xx = S.box[o]; xx <= S.box[o + 2]; xx++) { const i = yy * w + xx; if (S.lab[i] === L) a[i] = val; } mePut(a); meRender(); meStats(); }
  function meShapeHover(x, y) { const L = meLabAt(x, y); if (L === ME.hoverLab) return; ME.hoverLab = L; meRender(); }
  function meHoverDraw(x) { const L = ME.hoverLab, S = ME.shapes; if (ME.tool !== "shape" || L == null || L < 0 || !S || ME.view === "mask") return; const o = L * 4, bx = S.box[o], by = S.box[o + 1], bw = S.box[o + 2] - bx + 1, bh = S.box[o + 3] - by + 1; if (bw < 1 || bh < 1) return; const [c, cx] = cv(bw, bh), im = cx.createImageData(bw, bh), d = im.data, w = ME.w;
    for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) if (S.lab[(by + yy) * w + bx + xx] === L) { const j = (yy * bw + xx) * 4; d[j] = 40; d[j + 1] = 150; d[j + 2] = 255; d[j + 3] = 105; } cx.putImageData(im, 0, 0); x.drawImage(c, bx, by); }
  function meWand(x0, y0) {
    const w = ME.w, h = ME.h, px = ME.px; x0 = Math.floor(x0); y0 = Math.floor(y0); if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return; mePush();
    const i0 = (y0 * w + x0) * 4; const r0 = px[i0], g0 = px[i0 + 1], b0 = px[i0 + 2], a0 = px[i0 + 3]; const tol = ME.tol * 255 * 1.2; const tol2 = tol * tol * 3;
    const match = i => { const j = i * 4; const dr = px[j] - r0, dg = px[j + 1] - g0, db = px[j + 2] - b0, da = px[j + 3] - a0; return dr * dr + dg * dg + db * db + da * da <= tol2; };
    const a = meAlpha(); const val = ME.mode === "add" ? 255 : 0;
    if (!ME.contig) { for (let i = 0; i < w * h; i++) if (match(i)) a[i] = val; }
    else { const seen = new Uint8Array(w * h); const stack = new Int32Array(w * h); let sp = 0; stack[sp++] = y0 * w + x0; seen[y0 * w + x0] = 1;
      while (sp) { const i = stack[--sp]; a[i] = val; const x = i % w, y = (i - x) / w;
        if (x > 0 && !seen[i - 1] && match(i - 1)) { seen[i - 1] = 1; stack[sp++] = i - 1; } if (x < w - 1 && !seen[i + 1] && match(i + 1)) { seen[i + 1] = 1; stack[sp++] = i + 1; }
        if (y > 0 && !seen[i - w] && match(i - w)) { seen[i - w] = 1; stack[sp++] = i - w; } if (y < h - 1 && !seen[i + w] && match(i + w)) { seen[i + w] = 1; stack[sp++] = i + w; } } }
    mePut(a); meRender(); meStats();
  }
  function boxBlurU8(a, w, h, r) {
    const t = new Float32Array(a.length), o = new Uint8ClampedArray(a.length); const n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const row = y * w; for (let x = -r; x <= r; x++) s += a[row + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[row + x] = s / n; s += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    return o;
  }
  function meMorph(kind) {
    mePush(); const w = ME.w, h = ME.h; let a = meAlpha(); const r = 3;
    if (kind === "soft") a = boxBlurU8(a, w, h, r);
    else if (kind === "invert") { for (let i = 0; i < a.length; i++) a[i] = 255 - a[i]; }
    else if (kind === "fill") a.fill(255); else if (kind === "clear") a.fill(0);
    else { const grow = kind === "grow"; const t = new Uint8ClampedArray(a.length);
      for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) { let v = a[o + x]; const k1 = Math.min(w - 1, x + r); for (let k = Math.max(0, x - r); k <= k1; k++) { const q = a[o + k]; if (grow ? q > v : q < v) v = q; } t[o + x] = v; } }
      for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let v = t[y * w + x]; const k1 = Math.min(h - 1, y + r); for (let k = Math.max(0, y - r); k <= k1; k++) { const q = t[k * w + x]; if (grow ? q > v : q < v) v = q; } a[y * w + x] = v; } }
    mePut(a); meRender(); meStats();
  }
  function openMaskEditor(...args) {
    { const l0 = sel(); if (l0 && l0.src && l0.analysis && l0.analysis.pending) { if (!openMaskEditor.wait) { openMaskEditor.wait = true; toast("Lecture des contours de l'image…"); anWhen(l0.analysis, () => { openMaskEditor.wait = false; if (sel() === l0) openMaskEditor(...args); }); } return; } } /* the editor reads the subject and the contours of the picture */
    const l = sel(); if (!l || !l.src) { toast("Importe d'abord une illustration"); return; } if (!T) { toast("WebGL indisponible"); return; }
    setBrush(false); setPicking(0); closeMenus(); ME.shapes = null; ME.hoverLab = -1; ME.tool = "shape"; for (const b of $$("#meTools [data-tool]")) b.setAttribute("aria-pressed", String(b.dataset.tool === "shape")); ME.layer = l; ME.w = 1024; ME.h = Math.max(16, Math.round(1024 * l.h / l.w)); ME.undo = []; ME.zoom = 1; $("#meZoom").value = 100; $("#o-meZoom").value = "100%";
    const imgC = $("#meImg"), ov = $("#meOv"); imgC.width = ov.width = ME.w; imgC.height = ov.height = ME.h; const ix = imgC.getContext("2d", { willReadFrequently: true }); ix.clearRect(0, 0, ME.w, ME.h); ix.drawImage(l.src, 0, 0, ME.w, ME.h); ME.px = ix.getImageData(0, 0, ME.w, ME.h).data;
    const [m, mx] = cv(ME.w, ME.h); ME.mask = m; ME.mx = mx;
    ME.target = arguments[0] === "relief" ? "relief" : arguments[0] === "subject" ? "subject" : "zone"; /* the same editor paints the zone of the finish or the zone of its relief */
    if (ME.target === "subject") mePut(meFromLum(l.analysis.canvas2)); else if (ME.target === "relief") { if (arguments[1] === "detect") mePut(meZoneAlpha(9, 0)); else if (l.reliefImg) mePut(meFromLum(l.reliefImg)); else if (l.fx.reliefZone === 2) mePut(meZoneAlpha(10, 0)); else if (l.fx.reliefZone === 1) mePut(meZoneAlpha(9, 0)); }
    else if (l.fx.mask === 4 && l.maskImg) mePut(meFromLum(l.maskImg)); else if (l.fx.mask !== 0 && l.fx.mask !== 4) mePut(meZoneAlpha(l.fx.mask, l.fx.maskInvert));
    const p = PRESET_BY_ID[l.presetId]; $("#meTitle").textContent = `${l.name} · ${p ? p.label : ""}` + ({ relief: " · zone du relief", subject: " · sujet de l'illustration" }[ME.target] || ""); $("#meApply").textContent = ({ relief: "Appliquer au relief", subject: "Appliquer au sujet" }[ME.target] || "Appliquer la zone"); $("#maskEditor").hidden = false; dialogIn($("#meApply")); document.documentElement.style.overflow = "hidden"; meFit(); meRender(); meStats();
  }
  function closeMaskEditor() { const was = !$("#maskEditor").hidden; $("#maskEditor").hidden = true; if (was) dialogOut(); document.documentElement.style.overflow = ""; ME.layer = null; ME.undo = []; ME.px = null; }
  function applyMaskEditor() {
    const l = ME.layer; if (!l) return; const [c, x] = cv(ME.w, ME.h); x.fillStyle = "#000"; x.fillRect(0, 0, ME.w, ME.h); x.drawImage(ME.mask, 0, 0); c.dataset.brush = "1";
    if (ME.target === "subject") { setSubject(l.src, c); closeMaskEditor(); syncInspector(); refreshLayers(); invalidateThumbs(); autosave(); toast("Sujet corrigé. Les finitions posées sur « Sujet » ou « Fond » le suivent"); return; }
    const rel = ME.target === "relief"; if (rel) { l.reliefImg = c; l.reliefVersion = (l.reliefVersion || 0) + 1; l.fx.reliefZone = 3; } else { l.maskImg = c; l.maskVersion++; l.fx.mask = 4; l.fx.maskInvert = 0; l.fx.zoneUser = 1; } closeMaskEditor(); syncInspector(); refreshLayers(); invalidateThumbs(); ui.dirty = true; commit(); toast(rel ? "Zone du relief appliquée" : "Zone appliquée au calque");
  }
  (function () {
    const wrap = $("#meWrap"), cur = $("#meCursor"), rectEl = $("#meRect");
    const pos = e => { const r = wrap.getBoundingClientRect(); return [(e.clientX - r.left) * ME.w / r.width, (e.clientY - r.top) * ME.h / r.height, r]; };
    wrap.addEventListener("pointerdown", e => { if (!ME.layer) return; e.preventDefault(); const [x, y] = pos(e); if (ME.tool === "wand") { meWand(x, y); return; } if (ME.tool === "shape") { mePush(); ME.drawing = true; ME.shapeDone = new Set(); wrap.setPointerCapture(e.pointerId); meShapeAt(x, y); return; } mePush(); ME.drawing = true; wrap.setPointerCapture(e.pointerId); if (ME.tool === "brush") { meStamp(x, y); ME.last = [x, y]; meRender(); } else ME.rect0 = [x, y]; });
    wrap.addEventListener("pointermove", e => {
      if (!ME.layer) return; const [x, y, r] = pos(e); const k = r.width / ME.w; cur.style.left = (e.clientX - r.left) + "px"; cur.style.top = (e.clientY - r.top) + "px"; const dsz = ME.tool === "brush" ? Math.max(4, ME.size * k) : 12; cur.style.width = cur.style.height = dsz + "px"; cur.hidden = false;
      if (ME.tool === "shape") { if (ME.drawing) meShapeAt(x, y); else meShapeHover(x, y); return; }
      if (!ME.drawing) return;
      if (ME.tool === "brush") { meLine(ME.last, [x, y]); ME.last = [x, y]; meRender(); }
      else if (ME.rect0) { rectEl.hidden = false; rectEl.style.left = Math.min(ME.rect0[0], x) * k + "px"; rectEl.style.top = Math.min(ME.rect0[1], y) * k + "px"; rectEl.style.width = Math.abs(x - ME.rect0[0]) * k + "px"; rectEl.style.height = Math.abs(y - ME.rect0[1]) * k + "px"; }
    });
    const end = e => { if (!ME.drawing) return; ME.drawing = false; if (ME.tool === "rect" && ME.rect0) { const [x, y] = pos(e); const rx = Math.min(ME.rect0[0], x), ry = Math.min(ME.rect0[1], y), rw = Math.abs(x - ME.rect0[0]), rh = Math.abs(y - ME.rect0[1]); if (ME.mode === "add") { ME.mx.fillStyle = "#fff"; ME.mx.fillRect(rx, ry, rw, rh); } else ME.mx.clearRect(rx, ry, rw, rh); rectEl.hidden = true; ME.rect0 = null; meRender(); } meStats(); };
    wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end); wrap.addEventListener("pointerleave", () => { cur.hidden = true; if (ME.hoverLab >= 0) { ME.hoverLab = -1; meRender(); } });
    const setTool = t => { ME.tool = t; for (const b of $$("#meTools [data-tool]")) b.setAttribute("aria-pressed", String(b.dataset.tool === t)); };
    const setMode = m => { ME.mode = m; for (const b of $$("#meMode [data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === m)); };
    const setView = v => { ME.view = v; for (const b of $$("#meView [data-v]")) b.setAttribute("aria-pressed", String(b.dataset.v === v)); wrap.classList.toggle("v-mask", v === "mask"); wrap.classList.toggle("v-img", v === "img"); meRender(); };
    for (const b of $$("#meTools [data-tool]")) b.addEventListener("click", () => setTool(b.dataset.tool));
    for (const b of $$("#meMode [data-mode]")) b.addEventListener("click", () => setMode(b.dataset.mode));
    for (const b of $$("#meView [data-v]")) b.addEventListener("click", () => setView(b.dataset.v));
    for (const b of $$("#meZones [data-zone]")) b.addEventListener("click", () => meZone(+b.dataset.zone));
    for (const [id, kind] of [["meGrow", "grow"], ["meShrink", "shrink"], ["meSoft", "soft"], ["meInvert", "invert"], ["meFill", "fill"], ["meClear", "clear"]]) $("#" + id).addEventListener("click", () => meMorph(kind));
    $("#meSize").addEventListener("input", e => { ME.size = +e.target.value; $("#o-meSize").value = e.target.value + " px"; });
    $("#meHard").addEventListener("input", e => { ME.hard = e.target.value / 100; $("#o-meHard").value = e.target.value + " %"; });
    $("#meTol").addEventListener("input", e => { ME.tol = e.target.value / 100; $("#o-meTol").value = e.target.value + " %"; ME.hoverLab = -1; });
    $("#meZoom").addEventListener("input", e => { ME.zoom = e.target.value / 100; $("#o-meZoom").value = e.target.value + " %"; meFit(); });
    $("#meContig").addEventListener("change", e => { ME.contig = e.target.checked; });
    $("#meUndo").addEventListener("click", meUndo); $("#meCancel").addEventListener("click", closeMaskEditor); $("#meApply").addEventListener("click", applyMaskEditor); $("#meOpen").addEventListener("click", openMaskEditor); $("#meOpen2").addEventListener("click", openMaskEditor);
    $("#meFile").addEventListener("change", e => { loadFile(e.target.files[0], im => { mePush(); mePut(meFromLum(im)); meRender(); meStats(); }); e.target.value = ""; });
    window.addEventListener("resize", () => { if (ME.layer) meFit(); });
    document.addEventListener("keydown", e => {
      if (!ME.layer) return; const tag = (document.activeElement && document.activeElement.tagName) || ""; if (/input|textarea|select/i.test(tag) && e.key !== "Escape") return; const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); meUndo(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === "escape") closeMaskEditor(); else if (k === "b") setTool("brush"); else if (k === "w") setTool("wand"); else if (k === "r") setTool("rect"); else if (k === "x") setMode(ME.mode === "add" ? "sub" : "add");
      else if (k === "[" || k === "]") { ME.size = clamp(ME.size + (k === "[" ? -8 : 8), 4, 240); $("#meSize").value = ME.size; $("#o-meSize").value = ME.size + " px"; } else return; e.preventDefault();
    });
  })();

  /* ================= presentation video: the card rocks, spins once and settles (WebM) ================= */
  function drawTurn(x, W, H, pw, ph, yaw, tmp, name) {
    const g = x.createRadialGradient(W / 2, H * 0.38, 40, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, "#2c241b"); g.addColorStop(1, "#0d0b09"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const cos = Math.cos(yaw), sin = Math.sin(yaw); const cx = W / 2, cy = H / 2 - 30; const d = 3.4 * pw;
    x.save(); x.translate(cx, cy + ph / 2 + 46); x.scale(Math.max(0.12, Math.abs(cos)) * pw * 0.62, 26); const sg = x.createRadialGradient(0, 0, 0, 0, 0, 1); sg.addColorStop(0, "rgba(0,0,0,.55)"); sg.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = sg; x.fillRect(-1, -1, 2, 2); x.restore();
    const N = 110; const X = s => { const z = s * pw * sin; const p = d / (d + z); return [cx + s * pw * cos * p, p]; };
    for (let i = 0; i < N; i++) { const s0 = i / N - 0.5, s1 = (i + 1) / N - 0.5; const [xa, pa] = X(s0), [xb, pb] = X(s1); const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb); const hh = ph * (pa + pb) / 2; const u0 = cos >= 0 ? s0 + 0.5 : 0.5 - s1, u1 = cos >= 0 ? s1 + 0.5 : 0.5 - s0; x.drawImage(tmp, u0 * tmp.width, 0, Math.max(1, (u1 - u0) * tmp.width), tmp.height, x0, cy - hh / 2, x1 - x0 + 0.7, hh); }
    if (Math.abs(cos) < 0.05) { x.fillStyle = "#d8d2c2"; x.fillRect(cx - 1.2, cy - ph / 2, 2.4, ph); }
    x.fillStyle = "rgba(255,255,255,.55)"; x.font = "600 22px Inter, Helvetica, Arial, sans-serif"; x.textAlign = "center"; x.fillText("LAYRIS  ·  " + name, W / 2, H - 44); x.textAlign = "left";
  }
  async function exportVideo() { await anReady([curDoc()]);
    if (!R || ui.busy) return; const live = typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream; if (!live && typeof VideoEncoder === "undefined") { toast("L'enregistrement vidéo n'est pas disponible dans ce navigateur"); return; }
    const mime = live && ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    const W = 1080, H = 1350; const [c, x] = cv(W, H); const a = aspect(); const pw = Math.round(a >= 1 ? 820 : Math.min(700, 960 * a)), ph = Math.round(pw / a); const d = fmtDims(); const rad = d.r / d.w * pw;
    const keepW = canvas.width, keepH = canvas.height; ui.busy = true; R.size(pw, ph); canvas.width = pw; canvas.height = ph; const gb = ensureBack(); if (gb) { ensureBackLayer(); gb.size(pw, ph); canvasBack.width = pw; canvasBack.height = ph; }
    const [tmp, tx] = cv(pw, ph); const L = lightDef(); const name = curCard().name; const dur = 6500;
    const frameAt = t => {
      let yaw; if (t < 0.42) yaw = Math.sin(t / 0.42 * Math.PI * 2) * 0.5; else if (t < 0.88) { const u = (t - 0.42) / 0.46; yaw = (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) * Math.PI * 2; } else yaw = Math.sin((t - 0.88) / 0.12 * Math.PI) * 0.1;
      const front = Math.cos(yaw) >= 0; const loc = front ? Math.atan2(Math.sin(yaw), Math.cos(yaw)) : Math.atan2(Math.sin(yaw + Math.PI), Math.cos(yaw + Math.PI));
      const lx = 0.5 + 0.4 * Math.sin(t * Math.PI * 3 + 0.6), ly = 0.6 + 0.25 * Math.cos(t * Math.PI * 2); const o = { aspect: a, intensity: ui.intensity, seed: ui.seed, selectedId: null, view: 0, light: { warm: L.warm, z: L.z }, proof: ui.proof, glare: glareO() };
      if (front) R.renderDoc(project.front, { ...o, pointer: [lx, ly], tilt: [loc * 0.9, 0.06] }); else if (gb) gb.renderDoc(project.back, { ...o, pointer: [1 - lx, ly], tilt: [-loc * 0.9, 0.06] });
      tx.clearRect(0, 0, pw, ph); tx.save(); tx.beginPath(); if (tx.roundRect) tx.roundRect(0, 0, pw, ph, rad); else tx.rect(0, 0, pw, ph); tx.clip(); tx.drawImage(front || !gb ? canvas : canvasBack, 0, 0, pw, ph); tx.restore();
      drawTurn(x, W, H, pw, ph, yaw, tmp, name);
    };
    /* picture by picture when the browser can, so the film is even on any computer; recorded as it plays otherwise */
    let film; try { const n = Math.round(dur * 30 / 1000); let said = 0; toast("Vidéo en préparation…"); film = await Video.make({ canvas: c, w: W, h: H, fps: 30, count: n, step: v => { if (v - said > 0.2) { said = v; toast(`Vidéo en préparation… ${Math.round(v * 100)} %`); } return true; }, draw: i => frameAt(i / (n - 1)) }); } catch (err) { console.warn(err); }
    if (film) { ui.busy = false; canvas.width = keepW; canvas.height = keepH; resize(); ui.dirty = true; await saveFile(`layris-${slugify(name)}.${film.ext}`, film.blob); toast("Vidéo prête"); return; }
    if (!mime) { ui.busy = false; canvas.width = keepW; canvas.height = keepH; resize(); ui.dirty = true; toast("Aucun format vidéo pris en charge par ce navigateur"); return; }
    frameAt(0); const stream = c.captureStream(30); const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8000000 }); const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(res => { rec.onstop = res; }); rec.start(200); toast("Enregistrement de la vidéo… environ 7 secondes");
    try { const t0 = performance.now(); await new Promise(res => { const step = now => { const t = Math.min(1, (now - t0) / dur); frameAt(t); if (t >= 1) setTimeout(res, 150); else requestAnimationFrame(step); }; requestAnimationFrame(step); }); rec.stop(); await stopped; }
    finally { ui.busy = false; canvas.width = keepW; canvas.height = keepH; resize(); ui.dirty = true; for (const tr of stream.getTracks()) tr.stop(); }
    const blob = new Blob(chunks, { type: mime.split(";")[0] }); if (!blob.size) { toast("La vidéo n'a pas pu être enregistrée"); return; }
    await saveFile(`layris-${slugify(name)}.${mime.includes("mp4") ? "mp4" : "webm"}`, blob); toast("Vidéo prête");
  }

  /* ---- keyboard shortcuts (atelier) ---- */
  document.addEventListener("keydown", e => {
    if (ME.layer || e.ctrlKey || e.metaKey || e.altKey || dialogOpen() || !/^(image|atelier|creation)$/.test(ui.page)) return; const ae = document.activeElement, tag = (ae && ae.tagName) || "", k = e.key; if (/input|textarea|select/i.test(tag) && !(/^(checkbox|range)$/.test(ae.type) && /^[a-z]$/i.test(k))) return;
    if (k === "f" || k === "F") { setFace(ui.face === "back" ? "front" : "back"); } else if (k === "r" || k === "R") setAngle(0); else if (k === "m" || k === "M") shimmer(); else if (k === "g" || k === "G") { if (ui.page !== "atelier") return; glareToggle(!project.glare.on); toast(project.glare.on ? "Reflets blancs affichés" : "Reflets blancs enlevés"); } else if (k === "c" || k === "C") toggleCompare();
    else if (k === "p" || k === "P") toggleProof(); else if (k === "l" || k === "L") { const i = LIGHTS.findIndex(x => x[0] === ui.light); setLight(LIGHTS[(i + 1) % LIGHTS.length][0]); toast("Lumière : " + LIGHTS[(i + 1) % LIGHTS.length][1]); }
    else if (k === "e" || k === "E") openMaskEditor(); else if (k === "+" || k === "=") zoomTo(ui.zoom * 1.25, 0, 0); else if (k === "-") zoomTo(ui.zoom / 1.25, 0, 0); else if (k === "0") { ui.zoom = 1; ui.panX = ui.panY = 0; applyZoom(); }
    else if (k === "PageDown" || (k === "ArrowRight" && e.shiftKey)) setCard(project.cardIndex + 1); else if (k === "PageUp" || (k === "ArrowLeft" && e.shiftKey)) setCard(project.cardIndex - 1); else return; e.preventDefault();
  });

  /* (the layers are reordered in the list of stack.js) */

  /* ---- series page wiring ---- */
  (function () {
    $("#serieTitle").addEventListener("input", e => { project.title = e.target.value; }); $("#serieTitle").addEventListener("change", () => { if (!project.title.trim()) { project.title = "Ma série"; $("#serieTitle").value = project.title; } regenTokens(); railSync(); mockInvalidate(true); autosave(); });
    for (const d of $$("#page-serie details.sadv")) d.addEventListener("toggle", () => { if (d.open && d.id === "advImp") renderImposition(); });
    $("#rarityBtn").addEventListener("click", declineRarities); $("#syncFx").addEventListener("click", syncFinishes); $("#serieNew").addEventListener("click", newCard);
    $("#serieFiles").addEventListener("change", e => { cardsFromFiles(e.target.files); e.target.value = ""; });
    $("#impSheet").addEventListener("change", e => { project.impose.sheet = e.target.value; renderImposition(); serieSum(); autosave(); }); $("#impWhat").addEventListener("change", e => { project.impose.what = e.target.value; renderImposition(); autosave(); });
    $("#impCopies").addEventListener("change", e => { project.impose.copies = clamp(Math.round(+e.target.value || 1), 1, 200); e.target.value = project.impose.copies; renderImposition(); autosave(); }); $("#impBack").addEventListener("change", e => { project.impose.back = e.target.checked; renderImposition(); autosave(); });
    const guard = (fn, label) => () => fn().catch(failed(label));
    $("#impExport").addEventListener("click", guard(exportImposition, "Planche")); $("#serieExport").addEventListener("click", guard(exportPrintFiles, "Export"));
    $("#cardPrev").addEventListener("click", () => setCard(project.cardIndex - 1)); $("#cardNext").addEventListener("click", () => setCard(project.cardIndex + 1)); $("#cardNavName").addEventListener("click", () => setPage("serie"));
  })();

  /* ---- mask control (v31): in the Masque and Sujet views the light bar gives way to the settings of the zone ---- */
  const ZONE_LABEL = { 0: "toute la carte", 1: "intérieur", 2: "bordure", 4: "zone peinte", 5: "tons clairs", 6: "tons sombres", 7: "fond", 8: "une couleur", 9: "sujet", 10: "contours", 11: "couleurs ternes", 12: "couleurs vives", 13: "motif" };
  const MB_PAIRS = [["mbThr", "maskThr"], ["mbSoft", "maskSoft"], ["mbGrow", "maskGrow"]];
  function maskBarSync() {
    stackSoon(); const bar = $("#maskBar"); if (!bar) return; const l = sel(), on = !!l && (ui.view === 9 || ui.view === 7), m = l ? l.fx : null;
    bar.hidden = !on; $("#lightBar").classList.toggle("is-off", on); $("#lightPanel").classList.toggle("is-off", on);
    const subjZone = !!m && (m.mask === 7 || m.mask === 9), custom = !!(l && l.src && subjBySrc.get(l.src));
    $("#growRow").hidden = !subjZone; $("#subjReset").hidden = !custom; if (!on) return;
    const sv = ui.view === 7, auto = [5, 6, 7, 9, 10, 11, 12, 13].includes(m.mask);
    $("#maskBarT").textContent = sv ? "Sujet détecté" + (custom ? ", corrigé à la main" : "") : "Masque : " + (ZONE_LABEL[m.mask] || "zone") + (m.maskInvert ? ", inversé" : "");
    $("#mbThrW").hidden = sv || !auto; $("#mbSoftW").hidden = sv || !auto; $("#mbGrowW").hidden = sv || !subjZone; $("#mbInvert").hidden = sv; $("#mbZone").hidden = sv; $("#mbReset").hidden = !(custom && (sv || subjZone));
    for (const [a, b] of MB_PAIRS) { if (document.activeElement !== $("#" + a)) $("#" + a).value = $("#" + b).value; $("#o-" + a).value = $("#o-" + b).value; }
    $("#mbInvert").setAttribute("aria-pressed", String(!!m.maskInvert)); $("#mbEditT").textContent = sv || subjZone ? "Corriger le sujet" : m.mask === 0 ? "Peindre une zone" : "Retoucher la zone";
  }
  { for (const [a, b] of MB_PAIRS) { const from = $("#" + a), to = $("#" + b); from.addEventListener("input", () => { to.value = from.value; to.dispatchEvent(new Event("input", { bubbles: true })); $("#o-" + a).value = $("#o-" + b).value; }); from.addEventListener("change", () => to.dispatchEvent(new Event("change", { bubbles: true }))); }
    const fixSubject = () => { const l = sel(); if (!l || !l.src) { toast("Importe d'abord une illustration"); return; } openMaskEditor("subject"); };
    const subjLayer = () => { const l = sel(); return !!l && (l.fx.mask === 7 || l.fx.mask === 9); };
    const resetSubject = () => { const l = sel(); if (!l || !l.src) return; setSubject(l.src, null); syncInspector(); refreshLayers(); invalidateThumbs(); autosave(); toast("Le sujet est de nouveau détecté automatiquement"); };
    $("#mbEdit").addEventListener("click", () => { if (ui.view === 7 || subjLayer()) fixSubject(); else openMaskEditor(); });
    $("#zoneEdit").addEventListener("click", () => { if (subjLayer()) fixSubject(); else openMaskEditor(); });
    $("#subjEdit").addEventListener("click", fixSubject); $("#subjReset").addEventListener("click", resetSubject); $("#mbReset").addEventListener("click", resetSubject);
    $("#mbInvert").addEventListener("click", () => $("#invertChip").click()); $("#mbZone").addEventListener("click", () => setTab("zone"));
  }
