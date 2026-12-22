
  /* ---- home, project line, status line and strip of cards (v72) ----
     The home opens without drawing anything: the pictures of the cards are the ones kept with the project, the swatches come from the baked sheet.
     The card renderer runs only while the pointer is on the large card. */
  function homeStep() { let s = "format"; try { s = localStorage.getItem("layrys-step") || "format"; } catch (e) {} return STEPS.includes(s) ? s : "format"; }
  const HOME = { raf: 0, x: 0.35, y: 0.3, on: false, sig: "" };
  const HOME_FX = ["f-gold", "f-silver", "h-rainbow", "h-starfoil", "h-etched", "h-shatter", "h-mosaic", "h-lava", "h-starlight", "v-gloss", "h-goldboard", "h-oil"];
  const HOME_MK = ["card", "acryl1", "slab", "toploader", "onetouch", "booster", "display", "etb", "deckbox", "binder", "frame", "stack"];
  /* the illustration a finish is laid on: the selected layer if it carries a picture, or else the top one */
  function fxTarget() { const s = sel(); if (s && s.src && ui.page === "atelier") return s; let l = null; for (const x of curCard().front.layers) if (x.kind === "image" && x.src && x.visible) l = x; return l; }
  function homeFxApply(id) {
    if (!cardHasArt()) { setPage("image"); toast("Choisis d'abord l'illustration de ta carte, puis pose la finition."); return; }
    setFace("front"); const l = fxTarget(); if (!l) return; ui.selDoc = "front"; ui.selId = l.id; applyPreset(l, id); refreshLayers(); commit(); setPage("atelier"); syncInspector(); toast(PRESET_BY_ID[id].label + " posée sur la carte. Règle sa zone et son intensité ici.");
  }
  function homeLive() {
    HOME.raf = 0; const cv = $("#homeLive"), c = curCard(), box = $("#homeView"); if (!HOME.on || !T || ui.page !== "accueil" || !c) return; const a = aspect(), w = ui.low ? 320 : 460, h = Math.round(w / a); if (thumbCanvas.width !== w || thumbCanvas.height !== h) { thumbCanvas.width = w; thumbCanvas.height = h; } T.fresh = false;
    let ok = false; try { ok = T.renderDoc(c.front, { pointer: [HOME.x, HOME.y], tilt: [(0.5 - HOME.y) * 0.4, (HOME.x - 0.5) * 0.5], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 0, async: true, lazy: CORE.soft ? "home" : "" }) !== false; } catch (e) { return; }
    if (!ok) { HOME.raf = requestAnimationFrame(homeLive); if (!T.fresh) return; }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cv.getContext("2d").drawImage(thumbCanvas, 0, 0, w, h); box.classList.add("is-live");
  }
  const illDpi = c => { const l = c && c.front.layers.filter(q => q.kind === "image" && q.visible && q.src).pop(); return l ? Math.round(l.w / (l.scale * fmtDims().w / 25.4)) : 0; };
  /* what can be said of a card without drawing it: the definition and the bleed. The full check, which draws the plates, belongs to Impression */
  const quickWarn = c => c.pre != null ? c.pre : preflightItems(true, c).filter(i => i.level === "warn").length;
  const nb = (n, one, many) => n + " " + (n > 1 ? many || one + "s" : one);
  function homeRows() {
    const c = curCard(), d = fmtDims(), has = cardHasArt(), n = v => String(+(+v).toFixed(1)).replace(".", ","), dpi = illDpi(c), txt = c.front.layers.filter(l => l.kind !== "image" && l.visible).length, w = has ? quickWarn(c) : 0, st = $("#stock"), ck = $("#coatKind"), opt = s => s && s.selectedOptions && s.selectedOptions[0] ? s.selectedOptions[0].textContent : "";
    return [["format", "Format", `${project.formatId === "custom" ? "Personnalisé" : fmt().game}, ${n(d.w)} × ${n(d.h)} mm`], ["format", "Carton", [opt(st), opt(ck)].filter(Boolean).join(", ")], ["image", "Illustration", has ? (dpi ? `${dpi} dpi à l'impression` : "En cours de lecture") : "À choisir", !has ? "none" : dpi && dpi < 300 ? "warn" : ""], ["atelier", "Finitions", has ? finishSummary(c) : "Aucune", has ? "" : "none"], ["creation", "Cadre et texte", txt ? nb(txt, "élément") : "Aucun, en option"], ["plans", "Contrôle", !has ? "Après l'illustration" : w ? nb(w, "point") + " à vérifier" : "Rien à signaler", !has ? "none" : w ? "warn" : "ok"]];
  }
  function renderHome() {
    const n = project.cards.length, st = homeStep(), d = fmtDims(), a = aspect(), r = d.r == null ? 3 : d.r, c = curCard(), has = cardHasArt(), box = $("#home");
    box.style.setProperty("--car", a.toFixed(4)); box.style.setProperty("--crad", `${(r / d.w * 100).toFixed(2)}% / ${(r / d.h * 100).toFixed(2)}%`);
    $("#homeTitle").textContent = project.title || "Ma série"; $("#homeState").textContent = `${nb(n, "carte")}, ${nb(project.cards.reduce((s, x) => s + cardQty(x), 0), "exemplaire")} à imprimer`;
    const go = has ? st : "image"; $("#homeGo").dataset.go = go; $("#homeGoT").textContent = has ? "Reprendre : " + PAGE_TEXT[go][0] : "Choisir l'illustration";
    $("#homeView").hidden = !has; $("#homeDrop").hidden = has; if (has) thumbOn($("#homePic"), c); $("#homeCap").textContent = has ? (matchMedia("(hover: hover)").matches ? "Passe la souris sur la carte pour faire bouger la lumière" : "") : "Ou essaie avec un exemple"; { const ex = $("#homeEx"); ex.hidden = has; if (!has && !ex.childElementCount) for (const a of ART_LIBRARY.slice(0, 5)) { const b = document.createElement("button"); b.type = "button"; b.title = "Essayer avec « " + a.name + " »"; b.setAttribute("aria-label", b.title); picOn(b, a, 120, 168); b.addEventListener("click", () => { setPage("image"); useArt(a); }); ex.append(b); } } $("#homeView").classList.remove("is-live");
    $("#homeCardT").textContent = c.name || "Carte " + (project.cardIndex + 1);
    const ul = $("#homeRows"); ul.textContent = ""; for (const [p, k, v, s] of homeRows()) { const li = document.createElement("li"), b = document.createElement("button"), t = document.createElement("span"), x = document.createElement("b"); b.type = "button"; b.title = "Ouvrir " + PAGE_TEXT[p][0]; t.textContent = k; if (s) { const i = document.createElement("i"); i.className = "sdot " + s; x.append(i); } x.append(v); b.append(t, x); b.insertAdjacentHTML("beforeend", ICO("right", 1)); b.addEventListener("click", () => setPage(p)); li.append(b); ul.append(li); }
    const list = $("#homeCards"); list.textContent = ""; $("#homeSerT").textContent = "Cartes de la série";
    project.cards.forEach((k, i) => { const h = cardHasArt(k), b = document.createElement("button"), im = document.createElement("span"), t = document.createElement("span"), s = document.createElement("span"), nm = k.name || "Carte " + (i + 1); b.type = "button"; b.className = "hcard" + (i === project.cardIndex ? " is-cur" : ""); b.title = h ? "Ouvrir « " + nm + " » dans Finitions" : "Choisir l'illustration de « " + nm + " »"; im.className = "hcard__img"; if (h) thumbOn(im, k); else im.innerHTML = ICO("image", 1); t.className = "hcard__t"; s.textContent = nm; if (!h) { const o = document.createElement("i"); o.className = "sdot none"; t.append(o); } t.append(s); b.append(im, t); b.addEventListener("click", () => { if (i !== project.cardIndex) setCard(i); setPage(h ? "atelier" : "image"); }); list.append(b); });
    { const b = document.createElement("button"); b.type = "button"; b.className = "hcard hcard--add"; b.title = "Ajouter une carte à la série"; b.innerHTML = `<span class="hcard__img">${ICO("plus")}</span><span class="hcard__t"><span>Ajouter</span></span>`; b.addEventListener("click", homeAdd); list.append(b); }
    const fx = $("#homeFx"); if (!fx.childElementCount) for (const id of HOME_FX) { const p = PRESET_BY_ID[id]; if (!p) continue; const b = document.createElement("button"), s = document.createElement("span"); b.type = "button"; b.className = "fx"; b.dataset.fx = id; b.title = "Poser « " + p.label + " » sur la carte"; s.className = "fx__n"; s.textContent = p.label; b.append(fxSwatch(id), s); b.addEventListener("click", () => homeFxApply(id)); fx.append(b); }
    { const l = fxTarget(), cur = l ? l.presetId : ""; for (const b of fx.children) b.setAttribute("aria-pressed", String(b.dataset.fx === cur)); }
    const mk = $("#homeMk"); if (!mk.childElementCount) { const all = PRODUCTS.flatMap(g => g[1]); const pick = HOME_MK.map(id => all.find(p => p[0] === id)).filter(Boolean); for (const p of pick.concat(all.filter(p => !pick.includes(p))).slice(0, 12)) { const b = document.createElement("button"), i = document.createElement("span"), t = document.createElement("b"); b.type = "button"; b.className = "mkt"; b.title = "Voir la carte dans « " + p[1] + " »"; i.className = "mkt__img"; if (MK_THUMBS[p[0]]) { i.classList.add("has"); i.style.backgroundImage = `url(${MK_THUMBS[p[0]]})`; } else i.innerHTML = ICO("cube"); t.textContent = p[1]; b.append(i, t); b.addEventListener("click", () => { if (project.mock.product !== p[0]) { project.mock.product = p[0]; MK.slotSel = 0; mkAnimInit(true); autosave(); } setPage("maquettes"); }); mk.append(b); } }
    $("#factFx").textContent = "Les " + PRESETS.length + " finitions"; $("#factMk").textContent = "Les " + PRODUCTS.reduce((k, g) => k + g[1].length, 0) + " maquettes";
  }
  function homeAdd() { newCard(); setPage("image"); }
  /* the Format step: the card drawn to scale with its bleed, its cut and its safe zone, and the figures a printer asks for */
  function fmtViz() {
    const box = $("#fmtViz"); if (!box) return; const d = fmtDims(), b = project.print.bleed, sf = project.print.safe, r = d.r == null ? 3 : d.r, n = v => String(+(+v).toFixed(1)).replace(".", ","), px = v => Math.round(v / 25.4 * 300);
    const m = 19, W = d.w + 2 * (b + m), H = d.h + 2 * (b + m), x0 = b + m, y0 = b + m, c = curCard(), th = c && c.thumb && c.thumb.startsWith("data:image/") ? c.thumb : "", yd = y0 + d.h + b + 10.5, xd = x0 + d.w + b + 10.5;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gabarit de la carte à l'échelle : ${n(d.w)} par ${n(d.h)} millimètres"><defs><clipPath id="fmtClip"><rect x="${x0}" y="${y0}" width="${d.w}" height="${d.h}" rx="${r}"/></clipPath></defs>` +
      `<rect x="${x0 - b}" y="${y0 - b}" width="${d.w + 2 * b}" height="${d.h + 2 * b}" fill="#e0115f" fill-opacity=".08"/>` +
      `<rect x="${x0}" y="${y0}" width="${d.w}" height="${d.h}" rx="${r}" fill="var(--surface)"/>` + (th ? `<image href="${th}" x="${x0}" y="${y0}" width="${d.w}" height="${d.h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#fmtClip)" opacity=".92"/>` : "") +
      guidesSvg({ tx: x0, ty: y0, tw: d.w, th: d.h, b, bx: x0 - b, by: y0 - b, bw: d.w + 2 * b, bh: d.h + 2 * b }, { r, safe: sf, px: true, ink: "currentColor" }) +
      `<g stroke="currentColor" stroke-width=".3" fill="none"><path d="M${x0} ${yd}H${x0 + d.w}M${x0} ${yd - 1.6}v3.2M${x0 + d.w} ${yd - 1.6}v3.2M${xd} ${y0}V${y0 + d.h}M${xd - 1.6} ${y0}h3.2M${xd - 1.6} ${y0 + d.h}h3.2"/></g>` +
      `<text x="${x0 + d.w / 2}" y="${yd + 5.2}" text-anchor="middle">${n(d.w)} mm</text><text x="${xd + 2.4}" y="${y0 + d.h / 2}" text-anchor="middle" transform="rotate(90 ${xd + 2.4} ${y0 + d.h / 2})">${n(d.h)} mm</text></svg>`;
    $("#fmtName").textContent = project.formatId === "custom" ? "Format personnalisé" : fmt().game;
    $("#fmtFacts").innerHTML = [["Format fini", `${n(d.w)} × ${n(d.h)} mm`], ["Avec fond perdu", `${n(d.w + 2 * b)} × ${n(d.h + 2 * b)} mm`], ["Zone sûre", `${n(d.w - 2 * sf)} × ${n(d.h - 2 * sf)} mm`], ["Coins arrondis", `rayon ${n(r)} mm`], ["Image à préparer", `${px(d.w + 2 * b)} × ${px(d.h + 2 * b)} px`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  }
  /* Illustration: the other face beside the one being worked on */
  function splitDraw() {
    const cv = $("#splitCv"); if (!ui.split || ui.page !== "image" || !T || document.hidden) return; const back = ui.face !== "back"; if (back) { try { ensureBackLayer(); } catch (e) {} }
    const doc = back ? project.back : project.front, d = fmtDims(), a = aspect(), r = d.r == null ? 3 : d.r, w = 640, hh = Math.round(w / a);
    { const k = ui.rev + "|" + (back ? 1 : 0) + "|" + a.toFixed(4) + "|" + doc.layers.map(l => l.id + ":" + l.version + ":" + (l.analysis ? 1 : 0) + ":" + (l.maskVersion || 0)).join(","); if (k === splitDraw.k && cv.width === w) return; splitDraw.k = k; }
    thumbCanvas.width = w; thumbCanvas.height = hh;
    try { if (T.renderDoc(doc, { pointer: [0.35, 0.7], tilt: [0, 0], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 0, async: true, lazy: CORE.soft ? "split" : "" }) === false) { splitDraw.k = ""; clearTimeout(splitDraw.t); splitDraw.t = setTimeout(splitDraw, 30); return; } } catch (e) { splitDraw.k = ""; return; }
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } cv.getContext("2d").drawImage(thumbCanvas, 0, 0, w, hh); cv.style.borderRadius = `${(r / d.w * 100).toFixed(2)}% / ${(r / d.h * 100).toFixed(2)}%`; cv.style.aspectRatio = a.toFixed(4);
    $("#splitName").textContent = back ? "Verso" : "Recto";
  }
  function splitSet(on) {
    ui.split = !!on; try { localStorage.setItem("layrys-split", on ? "1" : ""); } catch (e) {} for (const b of $$("[data-split]")) b.setAttribute("aria-pressed", String((b.dataset.split === "1") === ui.split));
    $("#splitPanel").hidden = !ui.split; $("#page-image").classList.toggle("is-split", ui.split); resize(); ui.dirty = true; splitDraw.k = ""; splitDraw(); if (ui.page === "image") imgSync();
  }
  /* the project in the top bar, the state of the card in the status line, the strip of cards under the stage */
  function railSync() {
    const c = curCard(), t = $("#railThumb"); if (!t || !c) return; const n = project.cards.length; $("#railTitle").textContent = project.title || "Ma série"; $("#railMeta").textContent = nb(n, "carte"); if (cardHasArt(c)) thumbOn(t, c); else { t.style.backgroundImage = ""; t.dataset.th = ""; }
    barSync(); filmSync();
  }
  function barSync() {
    clearTimeout(barSync.t); barSync.t = setTimeout(() => {
      const c = curCard(), d = fmtDims(), has = cardHasArt(c), n = v => String(+(+v).toFixed(1)).replace(".", ","), dpi = illDpi(c), w = has ? quickWarn(c) : 0, st = $("#stock").selectedOptions[0], put = (id, dot, txt) => { const b = $(id), h = (dot ? `<i class="sdot ${dot}"></i>` : "") + "<span></span>"; if (b.dataset.h !== h + txt) { b.dataset.h = h + txt; b.innerHTML = h; b.lastChild.textContent = txt; } };
      put("#sbFmt", "", `${n(d.w)} × ${n(d.h)} mm`); put("#sbStock", "", st ? st.textContent : "Carton"); put("#sbImg", !has ? "none" : dpi && dpi < 300 ? "warn" : "ok", !has ? "Sans illustration" : dpi ? dpi + " dpi" : "Lecture de l'image"); put("#sbCheck", !has ? "none" : w ? "warn" : "ok", !has ? "Contrôle en attente" : w ? nb(w, "point") + " à vérifier" : "Contrôle : rien à signaler");
    }, 60);
  }
  const FILM = ["image", "atelier", "creation"];
  function filmSync() {
    const f = $("#film"), on = FILM.includes(ui.page); if (f.hidden === on) { f.hidden = !on; resize(); ui.dirty = true; } if (!on) return;
    const sig = project.cards.map(c => c.id + (cardHasArt(c) ? 1 : 0) + c.name).join("|"), list = $("#filmList"); $("#filmT").textContent = nb(project.cards.length, "carte") + " dans la série";
    if (f.dataset.sig !== sig) { f.dataset.sig = sig; list.textContent = ""; project.cards.forEach((c, i) => { const b = document.createElement("button"), k = document.createElement("i"), nm = c.name || "Carte " + (i + 1); b.type = "button"; b.className = "film__c"; b.title = nm; b.setAttribute("aria-label", "Carte " + (i + 1) + " : " + nm); k.textContent = i + 1; b.append(k); if (cardHasArt(c)) thumbOn(b, c); b.addEventListener("click", () => { if (project.cards[project.cardIndex] !== c) setCard(project.cards.indexOf(c)); }); list.append(b); }); }
    [...list.children].forEach((b, i) => { const cur = i === project.cardIndex; if (cur) { if (!b.hasAttribute("aria-current")) { b.setAttribute("aria-current", "true"); b.scrollIntoView({ block: "nearest", inline: "nearest" }); } } else b.removeAttribute("aria-current"); });
  }
  {
    const root = document.documentElement, tg = $("#railToggle"), key = "layrys-rail", view = $("#homeView"), film = $("#film");
    const aim = () => { if (!HOME.raf) HOME.raf = requestAnimationFrame(homeLive); };
    view.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || !cardHasArt()) return; const r = view.getBoundingClientRect(); HOME.on = true; HOME.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); HOME.y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); aim(); });
    view.addEventListener("pointerleave", () => { HOME.on = false; view.classList.remove("is-live"); });
    { const dz = $("#homeDrop"), files = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files"); dz.addEventListener("dragover", e => { if (!files(e)) return; e.preventDefault(); dz.classList.add("dropping"); }); dz.addEventListener("dragleave", () => dz.classList.remove("dropping")); dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("dropping"); setPage("image"); importImages([...e.dataTransfer.files].filter(f => f.type.startsWith("image/"))); }); }
    $("#file").addEventListener("change", () => { if (ui.page === "accueil") setPage("image"); }, true);
    $("#homeNew").addEventListener("click", homeAdd); $("#filmAdd").addEventListener("click", newCard);
    { const x = $("#filmX"), set = v => { film.classList.toggle("is-min", !v); film.classList.toggle("is-open", v); x.setAttribute("aria-expanded", String(v)); x.title = v ? "Replier les cartes" : "Montrer les cartes"; x.setAttribute("aria-label", x.title); }; let was = ""; try { was = localStorage.getItem("layrys-film") || ""; } catch (e) {} if (was) set(was === "1"); x.addEventListener("click", () => { const v = film.offsetHeight < 40; set(v); try { localStorage.setItem("layrys-film", v ? "1" : "0"); } catch (e) {} resize(); ui.dirty = true; }); }
    const lab = () => { const min = root.dataset.rail === "min"; tg.title = min ? "Déployer le menu" : "Réduire le menu"; tg.setAttribute("aria-label", tg.title); tg.setAttribute("aria-expanded", String(!min)); };
    tg.addEventListener("click", () => { if (root.dataset.rail === "min") delete root.dataset.rail; else root.dataset.rail = "min"; try { localStorage.setItem(key, root.dataset.rail || ""); } catch (e) {} lab(); resize(); ui.dirty = true; });
    lab(); railSync(); if (ui.page === "accueil") renderHome();
    try { ui.split = localStorage.getItem("layrys-split") === "1"; } catch (e) {}
    for (const b of $$("[data-split]")) b.addEventListener("click", () => splitSet(b.dataset.split === "1"));
    const swap = () => { setFace(ui.face === "back" ? "front" : "back"); setTimeout(splitDraw, 60); }; $("#splitSwap").addEventListener("click", swap); $("#splitCv").addEventListener("click", swap);
    { const sd = $("#stageDark"), bn = $("#bench"); let dk = true; try { dk = localStorage.getItem("layrys-stage") !== "light"; } catch (e) {}
      const setDk = v => { dk = v; bn.dataset.dark = v ? "1" : "0"; sd.setAttribute("aria-pressed", String(v)); sd.title = v ? "Scène sombre : clique pour une scène claire" : "Scène claire : clique pour une scène sombre"; try { localStorage.setItem("layrys-stage", v ? "dark" : "light"); } catch (e) {} };
      sd.addEventListener("click", () => setDk(!dk)); setDk(dk); }
    setInterval(splitDraw, 500); fmtViz(); if (ui.page === "image") splitSet(ui.split);
  }
