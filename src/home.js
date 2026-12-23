
  /* ---- home and sidebar (v43) ----
     The home is the cockpit of the series: its name, where the work stands, the current card rendered live (its finishes follow the pointer),
     the five steps as one connected path, the tools, and the cards of the series. The sidebar shows the same series at its foot.
     State lives on the function (renderHome may be called while the page starts, before this module has run). */
  function homeSt() { return renderHome.st || (renderHome.st = { px: 0.2, py: 0.35, seq: 0, intro: 0, back: "", sig: "", timer: 0, raf: 0 }); }
  function homeStep() { let s = "format"; try { s = localStorage.getItem("layrys-step") || "format"; } catch (e) {} return STEPS.includes(s) ? s : "format"; }
  /* the same card with another finish on its top illustration, for a preview: the project is not touched */
  function docTry(doc, id) {
    const p = PRESET_BY_ID[id]; if (!p) return doc; let i = -1; doc.layers.forEach((l, j) => { if (l.kind === "image" && l.src && l.visible) i = j; }); if (i < 0) return doc;
    const t = Object.assign({}, doc.layers[i]); t.fx = presetFx(p); t.presetId = id; return Object.assign({}, doc, { layers: doc.layers.map((x, j) => j === i ? t : x) });
  }
  /* while the card is empty, the home shows an example card that is not part of the project */
  function homeDemo() {
    const H = homeSt(), a = aspect(); if (!H.demo) { const art = ART_LIBRARY[0], l = newLayer("image", art.name), bs = ui.baseScale; applyPreset(l, "f-gold"); ui.baseScale = bs; l.fx.mask = 10; l.fx.maskThr = 0.4;
      H.demo = { doc: { id: "front", stock: "#f6f3ec", coat: 0.6, layers: [l] }, ready: false, a: 0 }; /* the example is analysed in its light form, in short steps behind the page: nothing heavy runs while the app opens */ loadArt(art).then(im => { setSrc(l, im, true); anWhen(l.analysis, () => { H.demo.ready = true; H.demo.a = 0; H.drawn = ""; H.fxKey = ""; }); }).catch(() => {}); }
    if (!H.demo.ready) return null; if (H.demo.a !== a) { H.demo.a = a; fitLayer(H.demo.doc.layers[0], "cover"); } return H.demo.doc;
  }
  const homeFront = () => cardHasArt() ? curCard().front : homeDemo();
  const HOME_FX = ["h-rainbow", "f-gold", "h-lava", "h-starfoil", "h-shatter", "h-etched", "h-mosaic", "f-silver", "h-oil", "v-3d"];
  function homeFxApply(id) {
    const doc = curCard().front; let l = null; for (const x of doc.layers) if (x.kind === "image" && x.src && x.visible) l = x; if (!l) { setPage("image"); toast("Choisis d'abord l'illustration de ta carte, puis reviens poser la finition."); return; }
    setFace("front"); ui.selId = l.id; applyPreset(l, id); refreshLayers(); syncInspector(); commit(); setPage("atelier"); toast(PRESET_BY_ID[id].label + " posée sur la carte. Règle sa zone et son intensité ici.");
  }
  /* small pictures of the home: made one at a time by miniAsk, beside the page. key says what they show */
  const homeMini = (key, doc, w, o, done) => miniAsk({ key: "home:" + key, w: Math.round(w * Math.min(1.5, Math.max(1, window.devicePixelRatio || 1))), o, doc: () => ui.page === "accueil" ? doc() : null, done });
  /* the current card, drawn by the card renderer with the light where the pointer is */
  function heroDraw() {
    const H = homeSt(), cv = $("#heroCard"), c = curCard(); if (!cv || !T || !c || ui.page !== "accueil") return;
    /* the light form draws a smaller card, without paper grain, while the light moves; the full one comes back as soon as it stops */
    const lite = H.moving && paceLevel() > 0, a = aspect(), w = lite ? [560, 512, 464, 416, 360][paceLevel()] : 560, h = Math.round(w / a); thumbCanvas.width = w; thumbCanvas.height = h;
    const hf = homeFront(); if (!hf) return; for (const l of shownLayers([hf])) if (l.analysis && l.analysis.pending) { anWant(l.analysis); H.drawn = ""; return; } const ho = { pointer: [H.px, H.py], tilt: [(0.5 - H.py) * 0.4, (H.px - 0.5) * 0.5], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 0, glare: glareO(), async: true }; if (CORE && CORE.soft) ho.lazy = "hero"; if (lite && ui.low) ho.grain = 0;
    try { if (T.renderDoc(H.tryId ? docTry(hf, H.tryId) : hf, ho) === false) { if (!H.again) H.again = requestAnimationFrame(() => { H.again = 0; heroDraw(); }); return; } } catch (e) { return; }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cv.getContext("2d").drawImage(thumbCanvas, 0, 0, w, h);
  }
  function heroAim(x, y) {
    const H = homeSt(), cards = $("#heroCards"); H.px = Math.max(0, Math.min(1, x)); H.py = Math.max(0, Math.min(1, y));
    cards.style.setProperty("--ry", ((H.px - 0.5) * 22).toFixed(2) + "deg"); cards.style.setProperty("--rx", ((0.5 - H.py) * 12).toFixed(2) + "deg");
    if (!H.raf) H.raf = requestAnimationFrame(t => { H.raf = 0; H.moving = true; heroDraw(); requestAnimationFrame(t2 => perfFeed(t2 - t)); /* the time this picture really took, whatever the pointer does next */ clearTimeout(H.rest); if (paceLevel()) H.rest = setTimeout(() => { H.moving = false; heroDraw(); }, 180); else H.moving = false; });
  }
  /* on arrival the light glides once across the card, then the pointer leads */
  function heroIntro() {
    const H = homeSt(); if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { heroAim(0.2, 0.35); return; }
    const t0 = performance.now(), id = H.intro = ++H.seq, step = now => { if (H.intro !== id || ui.page !== "accueil") return; const u = Math.min(1, (now - t0) / 1800), e = 1 - Math.pow(1 - u, 3); heroAim(0.95 - 0.75 * e, 0.18 + 0.17 * e); if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function renderHome() {
    const H = homeSt(), n = project.cards.length, st = homeStep(), d = fmtDims(), a = aspect(), r = d.r == null ? 3 : d.r;
    $("#homeTitle").textContent = project.title || "Ma série";
    $("#homeState").textContent = ` · ${n} carte${n > 1 ? "s" : ""} · ${$("#formatVal").textContent}`;
    $("#homeGo").dataset.go = st; $("#homeGoT").textContent = st === "format" ? "Commencer ma carte" : "Reprendre : " + PAGE_TEXT[st][0];
    const home = $(".home"); home.style.setProperty("--car", a.toFixed(4)); home.style.setProperty("--crad", `${(r / d.w * 100).toFixed(2)}% / ${(r / d.h * 100).toFixed(2)}%`);
    $("#factFx").textContent = PRESETS.length; $("#factMk").textContent = PRODUCTS.reduce((n, g) => n + g[1].length, 0); $("#factFmt").textContent = FORMATS.length;
    { const box = $("#homeFx"); if (!box.childElementCount) for (const id of HOME_FX) { const p = PRESET_BY_ID[id]; if (!p) continue; const b = document.createElement("button"), im = document.createElement("span"), t = document.createElement("b"), s = document.createElement("span"); b.type = "button"; b.className = "fxt"; b.dataset.fx = id; b.title = "Poser « " + p.label + " » sur la carte et ouvrir Finitions"; im.className = "fxt__img"; t.textContent = p.label; s.textContent = p.sub || ""; b.append(im, t, s); b.addEventListener("click", () => homeFxApply(id)); box.append(b); } }
    H.fxKey = "";
    { const demo = !cardHasArt(); home.classList.toggle("is-demo", demo); $("#homeMine").hidden = demo && n < 2; $("#heroDemo").hidden = !demo; $("#heroTry button").textContent = demo ? "L'exemple" : "La tienne"; $("#homeFxP").textContent = demo ? "Une carte d'exemple sous dix finitions. Choisis ton illustration pour voir la tienne." : "Ta carte avec dix finitions. Clique sur l'une d'elles pour la poser et la régler."; }
    H.sig = ""; H.drawn = ""; homeFill(); clearInterval(H.timer); H.timer = setInterval(homeFill, 450); heroIntro();
  }
  /* the picture of a face as it is, while its render is on its way: never an empty frame */
  const rawOf = d => { let l = null; for (const x of d ? d.layers : []) if ((x.kind === "image" || x.kind === "back") && x.src && x.visible) { l = x; break; } const pic = l && l.kind === "back" && project.backStyle.style === "official" ? backCanvas.img : l && l.src; /* the canvas of the official back is still empty while its image loads */ return pic ? smallPic(pic, 240, 336, () => { if (ui.page === "accueil") homeFill(); }) : ""; };
  /* fills what needs the renderer, a little at a time: the images may still be loading when the home opens */
  function homeFill() {
    const H = homeSt(); if (ui.page !== "accueil") { clearInterval(H.timer); H.timer = 0; return; } if (document.hidden) return;
    const cards = project.cards, c = curCard(); if (!c) return; const sigOf = d => d.layers.map(l => l.id + ":" + l.version + ":" + l.presetId + ":" + (l.analysis ? l.analysis.rev || 0 : 0) + ":" + (l.visible ? 1 : 0)).join(","), small = ui.low ? 240 : 320;
    const ready = d => d.layers.every(l => !l.visible || l.kind !== "image" || (l.src && l.analysis));
    for (const k of cards) thumbAsk(k);
    const hf = homeFront(); if (hf && ready(hf)) {
      /* the large card is drawn again only when it has changed: an idle home draws nothing */
      const key = c.id + "|" + aspect().toFixed(3) + "|" + sigOf(hf); if (key !== H.drawn && docReady(hf)) { H.drawn = key; heroDraw(); }
      const fk = c.id + "|" + sigOf(hf); { const u = rawOf(hf); if (u) for (const el of $$("#homeFx .fxt__img")) if (!el.style.backgroundImage) el.style.backgroundImage = "url(" + u + ")"; } if (fk !== H.fxKey && H.drawn) { H.fxKey = fk; for (const id of HOME_FX) homeMini("fx:" + id, () => homeFront() === hf || cardHasArt() ? docTry(homeFront(), id) : null, ui.low ? 120 : 160, { pointer: [0.3, 0.3], tilt: [0.1, 0.06] }, u => { const el = $('#homeFx [data-fx="' + id + '"] .fxt__img'); if (el && u) el.style.backgroundImage = "url(" + u + ")"; }); }
    }
    const bk = c.id + "|" + sigOf(c.back) + "|" + ui.rev; if (bk !== H.backKey && ready(c.back) && (H.drawn || !hf)) { H.backKey = bk; homeMini("back", () => curCard() === c ? c.back : null, small, null, u => { H.back = u; H.sig = ""; homeFill(); }); }
    const sig = cards.map(k => k.id + ":" + (k.thumb ? k.thumb.length : 0) + ":" + k.name).join("|") + "#" + project.cardIndex + "#" + H.back.length + (H.back ? "" : rawOf(c.back).length); if (sig === H.sig) { railSync(); return; } H.sig = sig;
    const i0 = project.cardIndex, at = j => cards[(i0 + j) % cards.length], bg = (el, u) => { const v = u ? `url("${u}")` : ""; if (el.style.backgroundImage !== v) el.style.backgroundImage = v; };
    const mid = $("#heroMid"); mid.hidden = cards.length < 2; if (cards.length > 1) bg(mid, at(1).thumb); bg($("#heroBack"), H.back || rawOf(c.back));
    $$("#homeFan i").forEach((el, j) => bg(el, at(j).thumb)); $$(".jthumb").forEach(el => bg(el, at(+el.dataset.k || 0).thumb));
    const box = $("#homeCards"); box.textContent = "";
    cards.forEach((k, i) => { const b = document.createElement("button"), im = document.createElement("span"), t = document.createElement("span"); b.type = "button"; b.className = "hcard" + (i === i0 ? " is-cur" : ""); b.title = "Ouvrir « " + (k.name || "Carte " + (i + 1)) + " » dans Finitions"; im.className = "hcard__img"; thumbOn(im, k); t.className = "hcard__t"; t.textContent = k.name || "Carte " + (i + 1); b.append(im, t); b.addEventListener("click", () => { setCard(i); setPage("atelier"); }); box.append(b); });
    railSync();
  }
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
    $("#fmtFacts").innerHTML = [["Format fini", `${n(d.w)} × ${n(d.h)} mm`], ["Avec fond perdu", `${n(d.w + 2 * b)} × ${n(d.h + 2 * b)} mm`], ["Zone de sécurité", `${n(d.w - 2 * sf)} × ${n(d.h - 2 * sf)} mm`], ["Coins arrondis", `rayon ${n(r)} mm`], ["Image à préparer", `${px(d.w + 2 * b)} × ${px(d.h + 2 * b)} px`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    
  }
  /* Illustration: the other face beside the one being worked on */
  function splitDraw() {
    const cv = $("#splitCv"); if (!ui.split || ui.page !== "image" || !T || document.hidden) return; const back = ui.face !== "back"; if (back) { try { ensureBackLayer(); } catch (e) {} }
    const doc = back ? project.back : project.front, d = fmtDims(), a = aspect(), r = d.r == null ? 3 : d.r, w = 640, hh = Math.round(w / a);
    { const k = ui.rev + "|" + (back ? 1 : 0) + "|" + a.toFixed(4) + "|" + doc.layers.map(l => l.id + ":" + l.version + ":" + (l.analysis ? 1 : 0) + ":" + (l.maskVersion || 0)).join(","); if (k === splitDraw.k && cv.width === w) return; splitDraw.k = k; }
    thumbCanvas.width = w; thumbCanvas.height = hh;
    try { if (T.renderDoc(doc, { pointer: [0.35, 0.7], tilt: [0, 0], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 0, async: true }) === false) { splitDraw.k = ""; return; } } catch (e) { splitDraw.k = ""; return; }
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } cv.getContext("2d").drawImage(thumbCanvas, 0, 0, w, hh); cv.style.borderRadius = `${(r / d.w * 100).toFixed(2)}% / ${(r / d.h * 100).toFixed(2)}%`; cv.style.aspectRatio = a.toFixed(4);
    $("#splitName").textContent = back ? "Verso" : "Recto";
  }
  function splitSet(on) {
    ui.split = !!on; try { localStorage.setItem("layrys-split", on ? "1" : ""); } catch (e) {} for (const b of $$("[data-split]")) b.setAttribute("aria-pressed", String((b.dataset.split === "1") === ui.split));
    $("#splitPanel").hidden = !ui.split; $("#page-image").classList.toggle("is-split", ui.split); resize(); ui.dirty = true; splitDraw.k = ""; splitDraw(); if (ui.page === "image") imgSync();
  }
  /* the series at the foot of the sidebar */
  function railSync() {
    const c = curCard(), t = $("#railThumb"); if (!t || !c) return; const n = project.cards.length;
    $("#railTitle").textContent = project.title || "Ma série"; $("#railMeta").textContent = `${n} carte${n > 1 ? "s" : ""} · ${$("#formatVal").textContent.replace(/ mm$/, "")}`;
    if (cardHasArt(c)) thumbOn(t, c); else { t.style.backgroundImage = ""; t.dataset.th = ""; }
  }
  {
    const hero = $("#hero"), root = document.documentElement, tg = $("#railToggle"), key = "layrys-rail";
    hero.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; const r = hero.getBoundingClientRect(); homeSt().intro = 0; heroAim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    hero.addEventListener("pointerleave", () => heroAim(0.2, 0.35));
    for (const b of $$("#heroTry button")) b.addEventListener("click", () => { const H = homeSt(); H.tryId = b.dataset.try; for (const x of $$("#heroTry button")) x.setAttribute("aria-pressed", String(x === b)); heroIntro(); });
    const lab = () => { const min = root.dataset.rail === "min"; tg.title = min ? "Déployer le menu" : "Réduire le menu"; tg.setAttribute("aria-label", tg.title); tg.setAttribute("aria-expanded", String(!min)); };
    tg.addEventListener("click", () => { if (root.dataset.rail === "min") delete root.dataset.rail; else root.dataset.rail = "min"; try { localStorage.setItem(key, root.dataset.rail || ""); } catch (e) {} lab(); resize(); ui.dirty = true; });
    lab(); railSync(); setInterval(railSync, 2500); if (ui.page === "accueil") renderHome();
    try { ui.split = localStorage.getItem("layrys-split") === "1"; } catch (e) {}
    for (const b of $$("[data-split]")) b.addEventListener("click", () => splitSet(b.dataset.split === "1"));
    const swap = () => { setFace(ui.face === "back" ? "front" : "back"); setTimeout(splitDraw, 60); }; $("#splitSwap").addEventListener("click", swap); $("#splitCv").addEventListener("click", swap);
    { const sd = $("#stageDark"), bn = $("#bench"); let dk = true; try { dk = localStorage.getItem("layrys-stage") !== "light"; } catch (e) {}
      const setDk = v => { dk = v; bn.dataset.dark = v ? "1" : "0"; sd.setAttribute("aria-pressed", String(v)); sd.title = v ? "Scène sombre : clique pour une scène claire" : "Scène claire : clique pour une scène sombre"; try { localStorage.setItem("layrys-stage", v ? "dark" : "light"); } catch (e) {} };
      sd.addEventListener("click", () => setDk(!dk)); setDk(dk); }
    setInterval(splitDraw, 500); fmtViz(); if (ui.page === "image") splitSet(ui.split);
  }
  /* titles in order for a screen reader: the first level of a page is its h2, even where the design uses a smaller title */
  for (const pg of $$(".page")) { let two = false; for (const h of pg.querySelectorAll("h2, h3")) { if (h.tagName === "H2") two = true; else if (!two) h.setAttribute("aria-level", "2"); } }
  /* without a mouse, the hints speak of fingers */
  if (window.matchMedia && matchMedia("(hover: none)").matches) for (const el of $$(".fx-hint")) el.textContent = "Touche une finition pour la poser sur la carte.";
  if (window.matchMedia && matchMedia("(hover: none)").matches) for (const el of $$("#page-image p.note")) el.textContent = el.textContent.replace("Molette : sa taille. Flèches du clavier : réglage fin.", "Le curseur règle sa taille.");
