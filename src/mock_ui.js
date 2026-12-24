  /* ================= mockups (v13): products, lighting, textures, scene, interface ================= */
  const PRODUCTS = [
    ["Cartes", [["card", "Carte seule", "épaisseur 0,33 mm", "card", 1], ["fan", "Éventail", "2 à 9 cartes", "fan", 0], ["row", "Rangée", "2 à 7 cartes", "row", 0], ["stack", "Pile de cartes", "tranche réelle", "pile", 0]]],
    ["Protections", [["sleeve", "Pochette", "souple", "card", 1], ["toploader", "Toploader", "rigide 3 × 4", "case", 1], ["semi", "Semi-rigide", "envoi en gradation", "case", 1], ["onetouch", "Boîtier magnétique", "one-touch 35 pt", "case", 1], ["slab", "Slab gradé", "PSA, BGS, CGC, SGC, TAG", "slab", 1]]],
    ["Présentation", [["stand", "Supports", "chevalets et socles", "case", 1], ["riser", "Gradins", "6 slabs", "slab", 6], ["wall9", "Cadre mural 3 × 3", "9 slabs", "grid", 9], ["led14", "Vitrine LED", "14 slabs éclairés", "slab", 14], ["screw4", "Boîtier à vis", "4 vis en laiton", "case", 1], ["casebox", "Vitrine de coffret", "plexiglas 5 mm", "cube", 0], ["acryl1", "Bloc acrylique", "1 carte, 4 vis", "block", 1], ["acryl3", "Bloc triple", "3 cartes, 6 vis", "block", 3], ["frame1", "Carte encadrée", "passe-partout", "frame", 1], ["frame3", "Cadre triptyque", "3 boîtiers", "frame", 3], ["binder", "Classeur", "s'ouvre, 9 pochettes", "grid", 9]]],
    ["Accessoires", [["playmat", "Tapis de jeu", "610 × 343 mm, néoprène", "mat", 5], ["coin", "Pièce de jeu", "Ø 34 mm", "coin", 0], ["storage", "Boîte de rangement", "400 ou 800 cartes", "boxo", 1]]],
    ["Emballages", [["tin", "Boîte métal", "couvercle illustré", "tin", 1], ["booster", "Booster", "sachet soudé", "booster", 0], ["blister", "Blister", "booster sous coque", "booster", 0], ["display", "Display", "12, 24 ou 36 boosters", "cube", 0], ["etb", "Coffret", "boîte fermée", "cube", 0], ["deckbox", "Deck box", "100 cartes et plus", "cube", 0]]],
  ];
  /* lighting moods: key light direction (azimuth from the front, elevation), colours, fill, ambient, rim, environment, shadow strength, and the light used for the holographic render of the cards */
  const AMBIANCES = [
    ["studio", "Studio doux", { az: -35, el: 52, key: [1, 0.98, 0.95], ki: 0.62, fill: [0.34, 0.35, 0.37], amb: [0.3, 0.3, 0.31], rim: [0.3, 0.3, 0.32], env: 1, sh: 0.5, warm: 0, z: 1.2 }],
    ["contrast", "Contrasté", { az: -55, el: 40, key: [1, 0.97, 0.92], ki: 0.95, fill: [0.13, 0.14, 0.16], amb: [0.15, 0.15, 0.17], rim: [0.55, 0.55, 0.6], env: 0.8, sh: 0.78, warm: 0.05, z: 0.8 }],
    ["vitrine", "Vitrine", { az: 0, el: 74, key: [1, 0.9, 0.72], ki: 0.82, fill: [0.24, 0.22, 0.18], amb: [0.24, 0.22, 0.19], rim: [0.25, 0.22, 0.18], env: 0.9, sh: 0.6, warm: 0.4, z: 1.5 }],
    ["jour", "Plein jour", { az: 42, el: 46, key: [1, 1, 1], ki: 0.7, fill: [0.28, 0.31, 0.36], amb: [0.34, 0.36, 0.4], rim: [0.15, 0.17, 0.2], env: 1.1, sh: 0.45, warm: -0.15, z: 1.3 }],
    ["contre", "Contre-jour", { az: 152, el: 36, key: [1, 0.96, 0.9], ki: 0.9, fill: [0.36, 0.36, 0.38], amb: [0.2, 0.2, 0.22], rim: [0.9, 0.88, 0.85], env: 0.8, sh: 0.6, warm: 0.1, z: 1 }],
    ["neon", "Néon", { az: -70, el: 30, key: [1, 0.35, 0.85], ki: 0.75, fill: [0.12, 0.26, 0.34], amb: [0.14, 0.14, 0.2], rim: [0.15, 0.8, 0.95], env: 0.6, sh: 0.5, warm: -0.3, z: 1 }],
    ["sunset", "Crépuscule", { az: -78, el: 22, key: [1, 0.62, 0.35], ki: 0.92, fill: [0.16, 0.17, 0.26], amb: [0.2, 0.17, 0.2], rim: [0.6, 0.35, 0.18], env: 0.7, sh: 0.62, warm: 0.8, z: 1 }],
    ["uv", "Lampe UV", { az: 0, el: 60, key: [1, 1, 1], ki: 0.5, fill: [0.3, 0.3, 0.3], amb: [0.32, 0.32, 0.32], rim: [0, 0, 0], env: 0.3, sh: 0.25, warm: -0.25, z: 1.4, cenv: 1, dim: [0.2, 0.13, 0.5] }],
    ["dark", "Dans le noir", { az: 0, el: 60, key: [1, 1, 1], ki: 0.5, fill: [0.3, 0.3, 0.3], amb: [0.32, 0.32, 0.32], rim: [0, 0, 0], env: 0.05, sh: 0.05, warm: 0, z: 1.3, cenv: 2, dim: [0.035, 0.04, 0.06] }],
  ];
  const MK = { dims: {}, r: null, failed: false, scene: null, view: { yaw: -18, pitch: 6, dist: 420, tx: 0, ty: 0, tz: 0, fov: 26 }, home: null, goal: null, dirty: true, texDirty: true, queue: [], vkey: "", raf: 0, last: 0, slotSel: 0, demo: new Map(), stamp: 1, drag: null, pointers: new Map(), pinch: null, packDoc: null, texSize: 512, anim: { open: 1, lin: 1, goal: 1, page: 0, pageGoal: 0 }, userMoved: false, labelImg: null, labelSrc: "", texReady: new Set(), art: new Map(), artKey: "", mo: { t: 0, yaw: 0, ty: 0, pitch: 0 } };
  const mkProd = () => { for (const [, list] of PRODUCTS) for (const p of list) if (p[0] === project.mock.product) return p; return PRODUCTS[2][1][2]; };
  const mkOpts = () => (project.mock.opts[project.mock.product] = project.mock.opts[project.mock.product] || {});
  function mkSlotCount() { const id = mkProd()[0], o = mkOpts(); if (id === "fan") return clamp(o.count || 5, 2, 9); if (id === "row") return clamp(o.count || 4, 2, 7); if (id === "stack") return 1 + clamp(o.loose === undefined ? 2 : o.loose, 0, 3); if (id === "booster") return o.open ? PACK_CARDS : 0; if (id === "etb" || id === "casebox") return 1; if (id === "tin") return 2; if (id === "display") return (o.cards === "0" || o.closed) ? 0 : 3; if (id === "binder") { const g = MockScenes.binderGrid(o); return 2 * g[0] * g[1] * clamp(Math.round(o.sheets || 2), 1, 3); } if (id === "playmat") return 1 + clamp(Math.round(o.count || 4), 1, 5); if (id === "deckbox") return 3; return mkProd()[4]; }
  const isSlabProd = id => id === "slab" || id === "riser" || id === "wall9" || id === "led14";
  function mkPool() {
    const cards = project.cards, i0 = project.cardIndex; const used = new Set(cards.map(c => (mainLayer(c) || {}).assetId).filter(Boolean));
    return [...cards.slice(i0), ...cards.slice(0, i0)].map(c => "c:" + c.id).concat(ART_LIBRARY.filter(a => !used.has(a.id)).map(a => "d:" + a.id));
  }
  function mkAssign() {
    const id = mkProd()[0], n = mkSlotCount(); const a = project.mock.assign[id] = project.mock.assign[id] || []; const pool = mkPool();
    for (let i = 0; i < n; i++) { const v = a[i]; const ok = v && (v[0] === "c" ? project.cards.some(c => c.id === v.slice(2)) : ART_LIBRARY.some(x => x.id === v.slice(2))); if (!ok) a[i] = pool[i % pool.length]; }
    return a;
  }
  function demoCard(artId) {
    const tpl = curCard(); let d = MK.demo.get(artId); const stamp = tpl.id + ":" + MK.stamp;
    if (d && d.stamp === stamp) return d.ready ? d.card : tpl;
    if (d && d.card && T) for (const doc of [d.card.front, d.card.back]) for (const l of doc.layers) T.drop(l.id);
    const art = ART_LIBRARY.find(a => a.id === artId); const c = cloneCard(tpl, art ? art.name : "Exemple"); d = { card: c, ready: false, stamp }; MK.demo.set(artId, d);
    const l = mainLayer(c); if (!art || !l) { d.ready = true; return c; }
    c.front.layers = c.front.layers.filter(x => x === l || x.kind !== "image");   // an example card shows one illustration: the other image layers of the model would hide it
    /* the picture of an example is analysed in its light form, behind the page; the card of the project stands in until it is ready */
    loadArt(art).then(im => { if (MK.demo.get(artId) !== d) return; setSrc(l, im, true); l.assetId = art.id; l.name = art.name; l.visible = true; l.opacity = 1; fitLayer(l, "cover"); if (l.fx.mask === 4) { l.fx.mask = 10; l.maskImg = null; } anWhen(l.analysis, () => { d.ready = true; MK.texReady.clear(); MK.texDirty = true; MK.dirty = true; }); }).catch(() => { d.ready = true; });
    return tpl;
  }
  const mkCardFor = ref => (ref && ref[0] === "c" ? project.cards.find(c => c.id === ref.slice(2)) : ref ? demoCard(ref.slice(2)) : null) || curCard();
  function mkRefInfo(ref) { if (ref[0] === "c") { const i = project.cards.findIndex(c => c.id === ref.slice(2)); const c = project.cards[i]; return c ? { name: c.name, sub: "Carte " + pad3(i + 1), card: c } : null; } const a = ART_LIBRARY.find(x => x.id === ref.slice(2)); return a ? { name: a.name, sub: "Exemple", art: a } : null; }

  const refOn = (el, info) => { if (info.card) thumbOn(el, info.card); else if (info.art) picOn(el, info.art); };

  /* ---- visuals imported by the user, one per face; each face states the size it expects ---- */
  function mkArtFaces(id) {
    const p = project.pack, d = fmtDims(); const bo = [["booster.front", "Face avant du sachet", p.boosterW, p.boosterH], ["booster.back", "Dos du sachet", p.boosterW, p.boosterH]];
    if (id === "booster") return bo; if (id === "blister") return [["blister.card", "Carton du blister", p.boosterW + 36, p.boosterH + 70], ...bo];
    if (id === "display") { const D = MockScenes.displayDims({ w: p.boosterW, h: p.boosterH, packs: p.packs }, mkOpts().cols); return [["display.top", `Dessus et fronton (sans texte dans les ${Math.ceil(D.a - D.tab)} mm du haut)`, D.TW, D.hb], ["display.front", "Face avant", D.TW, D.TD], ["display.side", "Côtés", D.hb, D.TD], ...bo]; }
    if (id === "etb" || id === "casebox") return [["etb.front", "Faces avant et arrière", 188, 166], ["etb.side", "Côtés", 90, 166], ["etb.top", "Dessus", 188, 90]];
    if (id === "deckbox") return [["deck.front", "Faces avant et arrière", 76, 98.5], ["deck.side", "Côtés", 75, 98.5], ["deck.top", "Dessus", 76, 75]];
    if (id === "playmat") return [["playmat.face", "Face du tapis", 610, 343]]; if (id === "tin") return [["tin.lid", "Couvercle", 172, 117]]; if (id === "coin") return [["coin.front", "Côté face", 34, 34], ["coin.back", "Côté pile", 34, 34]]; if (id === "sleeve") return [["sleeve.back", "Dos de la pochette", d.w + 3.7, d.h + 4.1]];
    if (id === "binder") { const B = MockScenes.binderDims(d.w, d.h, ...MockScenes.binderGrid(mkOpts())); return [["binder.cover", "Couverture", B.CW, B.CH], ["binder.spine", "Dos du classeur", B.S, B.CH]]; }
    return [];
  }
  function mkArtImg(key) {
    const src = (project.mock.art || {})[key]; if (!src) return null; let e = MK.art.get(key);
    if (!e || e.src !== src) { e = { src, im: new Image(), ok: false }; MK.art.set(key, e); e.im.onload = () => { e.ok = true; if (ui.page === "maquettes" && MK.r) { mkStatic(); MK.texDirty = true; MK.dirty = true; } else if (ui.page === "plans" && project.dieline.kind === "display") renderDieline(); }; e.im.src = src; }
    return e.ok ? e.im : null;
  }
  /* before an export: the imported visuals must be there */
  const mkArtReady = keys => Promise.all(keys.map(k => { if (!(project.mock.art || {})[k] || mkArtImg(k)) return null; const e = MK.art.get(k); return e.im.decode().then(() => { e.ok = true; }, () => {}); }));
  /* the image fills the face; it is cropped around its centre when the proportions differ */
  function coverTo(im, wmm, hmm, pw, ph) { const [c, x] = cv(pw, ph); const ta = wmm / hmm, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; let sw = iw, sh = ih, sx = 0, sy = 0; if (iw / ih > ta) { sw = ih * ta; sx = (iw - sw) / 2; } else { sh = iw / ta; sy = (ih - sh) / 2; } x.imageSmoothingQuality = "high"; x.drawImage(im, sx, sy, sw, sh, 0, 0, pw, ph); return c; }
  const faceTex = (key, wmm, hmm, fallback, pw = 1024, ph = 1024) => { const im = mkArtImg(key); return im ? coverTo(im, wmm, hmm, pw, ph) : fallback(); };
  const mkArtInput = document.createElement("input"); mkArtInput.type = "file"; mkArtInput.accept = "image/*"; mkArtInput.hidden = true; mkArtInput.id = "mkArtFile"; document.body.append(mkArtInput);
  mkArtInput.addEventListener("change", e => { const f = e.target.files[0], key = MK.artKey; e.target.value = ""; if (!f || !key) return; loadFile(f, im => { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min(1, 1800 / Math.max(iw, ih)); const [c, x] = cv(Math.max(1, Math.round(iw * k)), Math.max(1, Math.round(ih * k))); const png = key === "label.logo"; if (!png) { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height); (project.mock.art = project.mock.art || {})[key] = png ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.9); mkArtImg(key); mockBuild(false); autosave(); toast("Visuel importé"); }); });

  /* ---- textures drawn on a 2D canvas: slab labels, binder covers, box faces ---- */
  function potFrom(c, pw, ph) { const [o, x] = cv(pw, ph); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, pw, ph); return o; }
  const logoPaths = (x, px, py, h, color) => Label.mark(x, px, py, h, color);
  function boxArt(aspectWH, sub, note = "") { const p = project.pack, ml = mainLayer(curCard()); return potFrom(packCanvas({ title: p.title, sub, note, c1: p.boxColor, c2: "#3a2f6b" }, ml && ml.src ? ml.src : null, aspectWH), 1024, 1024); }
  function boxPlain(w, h, title, sub) {
    const p = project.pack; const [c, x] = cv(1024, Math.max(64, Math.round(1024 * h / w))); const g = x.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, p.boxColor); g.addColorStop(1, "#3a2f6b"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 12; const fs = Math.min(c.height * 0.3, c.width * 0.11); x.font = `800 ${fs}px Unbounded, Sora, sans-serif`; x.fillText(title, c.width / 2, c.height * (sub ? 0.42 : 0.5), c.width * 0.86);
    if (sub) { x.font = `600 ${fs * 0.36}px Figtree, sans-serif`; x.fillText(sub, c.width / 2, c.height * 0.68, c.width * 0.86); }
    return potFrom(c, 1024, 512);
  }
  /* the printed faces of a counter display, drawn in millimetres: the illustration on the front, the header and the lid; the colour of the box on the sides */
  function dispFace(w, h, pw, ph, draw) { const [c, x] = cv(pw, ph); x.scale(pw / w, ph / h); x.textBaseline = "middle"; x.textAlign = "center"; x.imageSmoothingQuality = "high"; draw(x); return c; }
  function dispFill(x, w, h, fy, art = true) {
    const p = project.pack, g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, p.boxColor); g.addColorStop(1, "#3a2f6b"); x.fillStyle = g; x.fillRect(0, 0, w, h); const ml = art ? mainLayer(curCard()) : null;
    if (ml && ml.src) try { const im = ml.src, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih); x.drawImage(im, (iw - w / k) / 2, (ih - h / k) * fy, w / k, h / k, 0, 0, w, h); } catch (e) {}
  }
  function dispShade(x, w, y0, y1, a) { const c = project.pack.boxColor, g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c + "00"); g.addColorStop(0.55, c + "b8"); g.addColorStop(1, c + (a || "f5")); x.fillStyle = g; x.fillRect(0, y0, w, y1 - y0); }
  function dispText(x, t, cx, cy, size, max, wt = 800, a = 1) { x.font = `${wt} ${size}px ${wt === 800 ? "Unbounded, Sora" : "Figtree"}, sans-serif`; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 1.64 * x.getTransform().a; x.fillStyle = `rgba(255,255,255,${a})`; x.fillText(t, cx, cy, max); x.shadowBlur = 0; }
  const dispFit = (x, t, size, max, wt = 800) => { x.font = `${wt} 100px ${wt === 800 ? "Unbounded, Sora" : "Figtree"}, sans-serif`; return Math.min(size, max * 100 / Math.max(1, x.measureText(t).width)); }; /* the size at which a line fits: letters are never squeezed */
  const dispVeil = (x, w, h, a) => { x.fillStyle = project.pack.boxColor + a; x.fillRect(0, 0, w, h); };
  /* the top of the box. Open, it is the header: the title is on the tab (above D.a, where it folds), the count along the foot */
  function displayTop(D, pw = 1024, ph = 1024) {
    const p = project.pack, w = D.TW, h = D.hb, sub = p.sub && !/^boosters?$/i.test(p.sub.trim()) ? p.sub : "", y = D.a - D.tab * (sub ? 0.55 : 0.68); return dispFace(w, h, pw, ph, x => {
      dispFill(x, w, h, 0); const c = p.boxColor, g = x.createLinearGradient(0, 0, 0, D.a * 0.8); g.addColorStop(0, c + "f0"); g.addColorStop(0.6, c + "b4"); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(0, 0, w, D.a * 0.8); dispShade(x, w, h * 0.66, h, "f2");
      const S = dispFit(x, p.title, Math.min(12.5, w * 0.1), D.tw * 1.75); dispText(x, p.title, w / 2, y, S, w); if (sub) dispText(x, sub, w / 2, y - S * 0.92, S * 0.34, D.tw * 1.7, 600, 0.9);
      dispText(x, `DISPLAY DE ${D.N} BOOSTERS`, w / 2, h - 15, Math.min(6.6, w * 0.05), w - 16); dispText(x, `${p.cards} cartes par booster`, w / 2, h - 7.6, Math.min(4, w * 0.034), w - 16, 600, 0.85); });
  }
  /* the front and the sides, long and low: the name in the middle, two short labels on either side of it */
  function displayBand(D, w, side, pw = 1024, ph = 512) {
    const p = project.pack, h = D.TD, n = Math.min(9.5, h * 0.24), lab = (t, u, cx) => { dispText(x0, t, cx, h * 0.5 - n * 0.3 * u.length, n, w * 0.2); u.forEach((q, i) => dispText(x0, q, cx, h * 0.5 + n * (0.92 - 0.3 * u.length + 0.42 * i), dispFit(x0, q, n * 0.34, w * 0.19, 700), w, 700, 0.9)); }; let x0 = null;
    return dispFace(w, h, pw, ph, x => { x0 = x; dispFill(x, w, h, side ? 0.9 : 0.72); dispVeil(x, w, h, side ? "a4" : "84"); dispText(x, p.title, w / 2, h * 0.52, dispFit(x, p.title, Math.min(15, h * 0.33), w * 0.5), w); lab(String(D.N), ["BOOSTERS"], w * 0.13); if (side) lab(String(D.N * p.cards), ["CARTES"], w * 0.87); else lab(String(p.cards), ["CARTES", "PAR BOOSTER"], w * 0.87); });
  }
  /* the two flaps that hold the boosters down: the colour of the box, the illustration barely showing */
  function displayFlap(D, pw = 256, ph = 1024) { const w = D.fw, h = D.hb; return dispFace(w, h, pw, ph, x => { dispFill(x, w, h, 0.5); dispVeil(x, w, h, "a4"); }); }
  /* the faces of the display for the printer's plan, q pixels per millimetre: the ones the mock-up wears, imported visuals included */
  const DISPLAY_ART = ["display.top", "display.front", "display.side"];
  function displayFaces(D, q) {
    const n = v => Math.max(2, Math.round(v * q)), f = (key, w, h, draw) => faceTex(key, w, h, () => draw(n(w), n(h)), n(w), n(h));
    return { top: f("display.top", D.TW, D.hb, (a, b) => displayTop(D, a, b)), front: f("display.front", D.TW, D.TD, (a, b) => displayBand(D, D.TW, false, a, b)), side: f("display.side", D.hb, D.TD, (a, b) => displayBand(D, D.hb, true, a, b)), flap: displayFlap(D, n(D.fw), n(D.hb)) };
  }

  function matDefault() {
    const p = project.pack; const [c, x] = cv(1024, 512); const g = x.createLinearGradient(0, 0, 1024, 512); g.addColorStop(0, "#15121f"); g.addColorStop(1, p.boxColor); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); const ml = mainLayer(curCard());
    if (ml && ml.src) { try { const im = ml.src, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, dw = 620, dh = 512, s = Math.max(dw / iw, dh / ih); x.drawImage(im, (iw - dw / s) / 2, (ih - dh / s) * 0.25, dw / s, dh / s, 404, 0, dw, dh); const f = x.createLinearGradient(404, 0, 780, 0); f.addColorStop(0, "#15121f"); f.addColorStop(1, "rgba(21,18,31,0)"); x.fillStyle = f; x.fillRect(404, 0, 380, 512); } catch (e) {} }
    x.fillStyle = "#fff"; x.textBaseline = "alphabetic"; x.font = "800 62px Unbounded, Sora, sans-serif"; x.fillText(p.title, 56, 424, 420); x.font = "600 26px Figtree, sans-serif"; x.globalAlpha = 0.8; x.fillText(p.sub || "Tapis de jeu", 58, 466, 420); x.globalAlpha = 1; return c;
  }
  function coinFace(back) {
    const [c, x] = cv(512, 512); const m = mkOpts().metal; const cols = m === "silver" ? ["#f4f6fa", "#aab0bb", "#6d7380"] : m === "copper" ? ["#ffd0ad", "#c9774a", "#7a3d20"] : ["#fff0b8", "#e2b23c", "#8a6412"];
    const g = x.createRadialGradient(190, 170, 20, 256, 256, 300); g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = cols[2]; x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 226, 0, 7); x.stroke(); x.strokeStyle = cols[0]; x.lineWidth = 3; x.beginPath(); x.arc(256, 256, 211, 0, 7); x.stroke();
    if (back) { x.fillStyle = cols[2]; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 62px Unbounded, Sora, sans-serif"; x.fillText((project.pack.title || "Layris").toUpperCase().slice(0, 9), 256, 236, 350); x.font = "600 30px Figtree, sans-serif"; x.fillText("PILE", 256, 316); } else logoPaths(x, 256 - 106, 256 - 120, 240, cols[2]);
    return c;
  }
  function plateTex() {
    const [c, x] = cv(512, 128); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#f3dc98"); g.addColorStop(0.5, "#c9a24a"); g.addColorStop(1, "#8f6c22"); x.fillStyle = g; x.fillRect(0, 0, 512, 128); x.strokeStyle = "rgba(60,40,5,.55)"; x.lineWidth = 3; x.strokeRect(9, 9, 494, 110);
    const name = (mkOpts().plateText || mkCardFor(mkAssign()[0]).name || "Carte").toUpperCase(); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "rgba(255,245,210,.55)"; x.font = "700 44px Sora, Figtree, sans-serif"; x.fillText(name, 256, 53, 450); x.fillStyle = "#3a2706"; x.fillText(name, 256, 51, 450);
    x.font = "600 21px Figtree, sans-serif"; x.fillStyle = "rgba(58,39,6,.8)"; x.fillText((project.title || "").toUpperCase(), 256, 93, 450); return c;
  }
  function packBack() {
    const p = project.pack; const [c, x] = cv(512, 1024); const g = x.createLinearGradient(0, 0, 512, 1024); g.addColorStop(0, "#3a2f6b"); g.addColorStop(1, p.boxColor); x.fillStyle = g; x.fillRect(0, 0, 512, 1024);
    x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(246, 0, 20, 1024); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "800 54px Unbounded, Sora, sans-serif"; x.fillText(p.title, 256, 190, 440);
    x.font = "600 30px Figtree, sans-serif"; x.fillText(`${p.cards} cartes à collectionner`, 256, 250, 440); x.fillStyle = "rgba(255,255,255,.8)"; x.font = "500 22px Figtree, sans-serif";
    ["Série " + (project.title || ""), "Dès 6 ans. Ne convient pas aux enfants de moins de 3 ans.", "Contenu aléatoire. Conserver l'emballage."].forEach((t, i) => x.fillText(t, 256, 660 + i * 38, 440));
    x.fillStyle = "#fff"; x.fillRect(156, 800, 200, 96); x.fillStyle = "#111"; for (let i = 0, bx = 168; bx < 344; i++) { const w = 2 + ((i * 5) % 4) * 2; x.fillRect(bx, 810, w, 66); bx += w + 3 + (i % 2) * 2; }
    return c;
  }
  function labelRatio() { const d = fmtDims(); return (MockScenes.slabDims(mkOpts(), d.w, d.h)[0] - 9) / MockScenes.labelH(mkOpts(), d.w, d.h); }
  /* everything written on a label: what was typed, otherwise what the card and the project say */
  function labelData(slot) {
    const o = mkOpts(), ref = mkAssign()[slot] || mkAssign()[0], card = mkCardFor(ref), at = ref && ref[0] === "d" ? -1 : project.cards.indexOf(card), idx = at < 0 ? slot : at, lib = at < 0 && ref && ref[0] === "d" ? (mkRefInfo(ref) || {}).name : "", style = o.label || "layris", grader = (o.grader === undefined ? "LAYRIS" : o.grader).toUpperCase(), cert = o.cert ? o.cert + (mkSlotCount() > 1 ? "-" + (slot + 1) : "") : "LYR-" + String(148275 + idx * 137).padStart(8, "0"), year = new Date().getFullYear(), serie = o.line2 === undefined ? (project.title || "") : o.line2;
    const auto = ["N° " + pad3(idx + 1) + (project.cards.length > idx && project.cards.length > 1 ? "/" + pad3(project.cards.length) : ""), card.rarity, card.type].filter(Boolean).join(" · ");
    return { style, bg: o.labelBg, logo: o.logo !== "0", img: mkArtImg("label.logo"), grader, sub: (o.graderSub === undefined ? "GRADING" : o.graderSub).toUpperCase(), title: o.title || lib || card.name || "Carte", line2: serie && o.line2 === undefined ? serie + " · " + year : serie, line3: o.line3 || auto, mention: (o.mention === undefined ? "GEM MINT" : o.mention).toUpperCase(), grade: o.grade || "10", cert, barcode: o.barcode !== "0", subs: subsOn(o) ? mkSubGrades(o, parseFloat(String(o.grade || "10").replace(",", ".")) || 10).filter(s => s[0] || s[1]) : null, back: o.backLine === undefined ? "Authentification" : o.backLine, qr: o.qr === undefined || o.qr === "" ? cert : o.qr };
  }
  const subsOn = o => o.subs === "1" || (o.subs === "" && (o.label || "layris") !== "layris");
  function slabLabel(slot, back, wide) { const W = wide || (mkSlotCount() > 1 ? 1024 : 1536), H = Math.round(W / labelRatio()), [c, x] = cv(W, H); Label[back ? "back" : "front"](x, W, H, labelData(slot)); return c; }
  function labelMm() { const d = fmtDims(), o = mkOpts(); return [MockScenes.slabDims(o, d.w, d.h)[0] - 9, MockScenes.labelH(o, d.w, d.h)]; }
  /* the labels as a printer wants them: real size at 600 dpi, 2 mm of bleed, crop marks, front then back */
  function labelPdf() {
    const [w, h] = labelMm(), b = 2, s = 600 / 25.4, W = Math.round(w * s), H = Math.round(h * s), B = Math.round(b * s), pages = [], seen = new Set();
    for (let i = 0; i < mkSlotCount(); i++) { const d = { ...labelData(i), noEdge: true }, k = d.cert + d.title; if (seen.has(k)) continue; seen.add(k); for (const side of ["front", "back"]) { const [l, x] = cv(W, H); Label[side](x, W, H, d); const [c, y] = cv(W + 2 * B, H + 2 * B); /* the bleed carries on what touches the edge, straight out */ y.imageSmoothingEnabled = false; for (const [sx, sw, dx, dw] of [[0, 1, 0, B], [0, W, B, W], [W - 1, 1, B + W, B]]) for (const [sy, sh, dy, dh] of [[0, 1, 0, B], [0, H, B, H], [H - 1, 1, B + H, B]]) y.drawImage(l, sx, sy, sw, sh, dx, dy, dw, dh); const bin = atob(c.toDataURL("image/jpeg", 0.96).split(",")[1]), data = Uint8Array.from(bin, q => q.charCodeAt(0)); pages.push({ g: sheetGeom(w, h, b), image: { px: c.width, py: c.height, cs: "DeviceRGB", filter: "DCTDecode", data }, slug: `${d.cert} - ${side === "front" ? "recto" : "verso"} - ${w.toFixed(1)} x ${h.toFixed(1)} mm` }); } }
    saveFile("etiquette-layris.pdf", buildPdf(pages, { title: "Étiquettes de gradation" }));
  }
  /* the four sub-grades: labels and values can be typed; an empty value follows the main grade */
  function mkSubGrades(o, g) { const L = o.subL || [], V = o.subV || [], dv = [Math.min(10, g), Math.min(10, g), Math.min(10, g), Math.min(10, g + 0.5)]; return ["Centrage", "Coins", "Côtés", "Surface"].map((n, i) => [L[i] === undefined ? n : L[i], (V[i] === undefined || V[i] === "") ? String(dv[i]) : V[i]]); }
  function mkContain(x, im, bx, by, bw, bh) { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = Math.min(bw / iw, bh / ih); x.drawImage(im, bx + (bw - iw * s) / 2, by + (bh - ih * s) / 2, iw * s, ih * s); }
  /* an imported label image fills the label area (cropped to its proportions) */
  function slabLabelTex(slot) {
    const im = MK.labelImg; if (!im || !im.complete || !im.naturalWidth) return slabLabel(slot, false);
    const [c, x] = cv(1024, 512); const la = im.naturalWidth / im.naturalHeight, ta = labelRatio(); let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0; if (la > ta) { sw = sh * ta; sx = (im.naturalWidth - sw) / 2; } else { sh = sw / ta; sy = (im.naturalHeight - sh) / 2; }
    x.fillStyle = "#fff"; x.fillRect(0, 0, 1024, 512); x.drawImage(im, sx, sy, sw, sh, 0, 0, 1024, 512); return c;
  }
  function loadLabel() { const src = project.mock.label || ""; if (src === MK.labelSrc) return; MK.labelSrc = src; MK.labelImg = null; if (!src) return; const im = new Image(); im.onload = () => { MK.labelImg = im; if (ui.page === "maquettes") { mkStatic(); MK.dirty = true; } }; im.src = src; }
  const lumHex = h => { const c = hexRgb(h); return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; };
  function binderCover() {
    const col = mkOpts().color || "#1c1f29"; const [c, x] = cv(830, 1024); const ink = lumHex(col) < 0.5 ? "#e9c468" : "#1c1304"; x.fillStyle = col; x.fillRect(0, 0, 830, 1024);
    x.strokeStyle = ink; x.globalAlpha = 0.55; x.lineWidth = 3; x.strokeRect(46, 46, 738, 932); x.strokeRect(60, 60, 710, 904); x.globalAlpha = 1;
    logoPaths(x, 415 - 77, 250, 175, ink); x.fillStyle = ink; x.textAlign = "center"; x.font = "700 70px Sora, Figtree, sans-serif"; x.fillText((project.title || "Ma série").toUpperCase().slice(0, 16), 415, 560, 640);
    x.font = "500 30px Figtree, sans-serif"; x.globalAlpha = 0.8; x.fillText(`COLLECTION · ${project.cards.length} CARTE${project.cards.length > 1 ? "S" : ""}`, 415, 618, 640); x.fillRect(335, 660, 160, 3); x.globalAlpha = 1;
    return potFrom(c, 1024, 1024);
  }
  function binderSpine() {
    const col = mkOpts().color || "#1c1f29"; const [c, x] = cv(120, 1024); const ink = lumHex(col) < 0.5 ? "#e9c468" : "#1c1304"; x.fillStyle = col; x.fillRect(0, 0, 120, 1024);
    x.save(); x.translate(60, 512); x.rotate(-Math.PI / 2); x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 46px Sora, Figtree, sans-serif"; x.fillText((project.title || "Ma série").toUpperCase().slice(0, 18), 0, 2, 760); x.restore();
    x.fillStyle = ink; x.globalAlpha = 0.6; x.fillRect(22, 60, 76, 3); x.fillRect(22, 961, 76, 3); return potFrom(c, 128, 1024);
  }
  /* a page of pockets, in millimetres: the black backing with its punched holes, then the clear film with its welds, the open edge of each pocket and a faint sheen */
  function binderSheet(B, film) {
    const [gc, gr] = MockScenes.binderGrid(mkOpts()), k = 1024 / B.PH, [c, x] = cv(Math.round(B.PW * k), 1024), R = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    if (!film) { x.fillStyle = "#17181b"; x.fillRect(0, 0, c.width, c.height); const g = x.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, "rgba(255,255,255,.06)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.04)"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#3a3b40"; for (const hy of [-0.33, 0, 0.33]) { x.beginPath(); x.arc(9 * k, (0.5 - hy) * 1024, 3.4 * k, 0, 7); x.fill(); } }
    for (let r = 0; r < gr; r++) for (let q = 0; q < gc; q++) { const px = (B.mL + B.g + q * (B.pw + B.g)) * k, py = (B.g + r * (B.ph + B.g)) * k, w = B.pw * k, h = B.ph * k;
      if (!film) { x.fillStyle = "#101113"; R(px, py, w, h, 2 * k); x.fill(); x.strokeStyle = "rgba(255,255,255,.07)"; x.lineWidth = 1.5; x.stroke(); continue; }
      x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = 0.7 * k; R(px, py, w, h, 2 * k); x.stroke(); x.strokeStyle = "rgba(255,255,255,.34)"; x.lineWidth = 0.5 * k; x.beginPath(); x.moveTo(px + 1.5 * k, py + 1.4 * k); x.lineTo(px + w - 1.5 * k, py + 1.4 * k); x.stroke();
      const s = x.createLinearGradient(px, py, px + w, py + h); s.addColorStop(0, "rgba(255,255,255,.07)"); s.addColorStop(0.32, "rgba(255,255,255,.015)"); s.addColorStop(1, "rgba(255,255,255,.03)"); x.fillStyle = s; x.fillRect(px, py, w, h); }
    return c;
  }
  function sleevesBox() {
    const p = project.pack, [c, x] = cv(512, 728), g = x.createLinearGradient(0, 0, 512, 728); g.addColorStop(0, "#3a2f6b"); g.addColorStop(1, p.boxColor); x.fillStyle = g; x.fillRect(0, 0, 512, 728); x.globalAlpha = 0.16; logoPaths(x, 256 - 150, 170, 340, "#ffffff"); x.globalAlpha = 1;
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "800 50px Unbounded, Sora, sans-serif"; x.fillText(p.title, 256, 110, 440); x.font = "700 34px Figtree, sans-serif"; x.fillText("65 POCHETTES", 256, 610, 440); x.font = "500 24px Figtree, sans-serif"; x.fillStyle = "rgba(255,255,255,.75)"; x.fillText("format standard", 256, 650, 440); return potFrom(c, 512, 1024);
  }
  function blisterCard() {
    const p = project.pack; const bw = p.boosterW + 36, bh = p.boosterH + 70; const [c, x] = cv(720, Math.round(720 * bh / bw)); const H = c.height, mm = 720 / bw; const g = x.createLinearGradient(0, 0, 720, H); g.addColorStop(0, "#3a2f6b"); g.addColorStop(1, p.boxColor); x.fillStyle = g; x.fillRect(0, 0, 720, H);
    x.fillStyle = "rgba(0,0,0,.82)"; const hw = 30 * mm, hh = 7 * mm, hx = 360 - hw / 2, hy = 9 * mm; x.beginPath(); x.moveTo(hx + hh / 2, hy); x.arcTo(hx + hw, hy, hx + hw, hy + hh, hh / 2); x.arcTo(hx + hw, hy + hh, hx, hy + hh, hh / 2); x.arcTo(hx, hy + hh, hx, hy, hh / 2); x.arcTo(hx, hy, hx + hw, hy, hh / 2); x.fill();
    x.fillStyle = "#fff"; x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 14; x.font = `800 ${8.5 * mm}px Unbounded, Sora, sans-serif`; x.fillText(p.title, 360, 31 * mm, 640); x.font = `600 ${3.6 * mm}px Figtree, sans-serif`; x.fillText(`${p.sub} · ${p.cards} cartes`, 360, 38 * mm, 640); x.shadowBlur = 0;
    x.fillStyle = "rgba(255,255,255,.75)"; x.font = `500 ${2.7 * mm}px Figtree, sans-serif`; x.fillText("Série " + (project.title || ""), 360, H - 6 * mm, 640);
    return potFrom(c, 1024, 1024);
  }
  function mkStatic() {
    if (!MK.r) return; const id = mkProd()[0], r = MK.r, p = project.pack;
    if (isSlabProd(id)) { const n = mkSlotCount(); for (let i = 0; i < n; i++) r.upload(r.tex("label" + i), slabLabelTex(i)); for (let i = 0; i < n; i++) r.upload(r.tex("labelb" + i), slabLabel(i, true, n > 6 ? 768 : 1024)); }
    if (id === "booster" || id === "display" || id === "blister" || id === "etb") {
      const ca = p.boosterW / p.boosterH; const ml = mainLayer(curCard()); if (!MK.packLayer) MK.packLayer = newLayer("image", "Booster"); const l = MK.packLayer; const own = mkArtImg("booster.front");
      setSrc(l, own ? coverTo(own, p.boosterW, p.boosterH, 768, Math.round(768 / ca)) : packCanvas({ title: p.title, sub: p.sub, cards: p.cards, c1: p.boxColor, c2: "#3a2f6b" }, ml && ml.src ? ml.src : null, ca)); l.scale = 1; l.x = 0.5; l.y = 0.5; l.rot = 0; applyPreset(l, PRESET_BY_ID[p.finish] ? p.finish : "h-oil"); l.fx.mask = 0;
      MK.packDoc = { id: "pack", layers: [l], stock: p.boxColor, coat: 0.5 }; MK.packAspect = ca; r.upload(r.tex("packb"), faceTex("booster.back", p.boosterW, p.boosterH, packBack, 512, 1024));
    } else MK.packDoc = null;
    if (id === "blister") r.upload(r.tex("blister"), faceTex("blister.card", p.boosterW + 36, p.boosterH + 70, blisterCard));
    if (id === "display") { const D = MockScenes.displayDims({ w: p.boosterW, h: p.boosterH, packs: p.packs }, mkOpts().cols); r.upload(r.tex("boxtop"), faceTex("display.top", D.TW, D.hb, () => displayTop(D), 1024, 1024)); r.upload(r.tex("boxflap"), displayFlap(D)); r.upload(r.tex("boxfront"), faceTex("display.front", D.TW, D.TD, () => displayBand(D, D.TW, false), 1024, 512)); r.upload(r.tex("boxs"), faceTex("display.side", D.hb, D.TD, () => displayBand(D, D.hb, true), 1024, 512)); }
    if (id === "etb" || id === "casebox") { r.upload(r.tex("boxf"), faceTex("etb.front", 188, 166, () => boxArt(188 / 166, "COFFRET", `8 boosters de ${p.cards} cartes`))); r.upload(r.tex("boxs"), faceTex("etb.side", 90, 166, () => boxPlain(90, 166, p.title, p.sub), 512, 1024)); r.upload(r.tex("boxt"), faceTex("etb.top", 188, 90, () => boxPlain(188, 90, p.title, "boosters, pochettes, dés"), 1024, 512)); }
    if (id === "etb" || id === "casebox") r.upload(r.tex("sleeves"), sleevesBox());
    if (id === "deckbox") { r.upload(r.tex("boxdeck"), faceTex("deck.front", 76, 98.5, () => boxArt(76 / 98.5, "DECK BOX"))); r.upload(r.tex("boxs"), faceTex("deck.side", 75, 98.5, () => boxPlain(75, 98.5, p.title), 512, 1024)); r.upload(r.tex("boxt"), faceTex("deck.top", 76, 75, () => boxPlain(76, 75, p.title), 1024, 1024)); }
    if (id === "frame1" && mkOpts().plate) r.upload(r.tex("plate"), plateTex());
    if (id === "playmat") r.upload(r.tex("mat"), faceTex("playmat.face", 610, 343, matDefault, 2048, 1024));
    if (id === "tin") r.upload(r.tex("tinlid"), faceTex("tin.lid", 172, 117, () => boxArt(172 / 117, "ÉDITION COLLECTOR")));
    if (id === "coin") { r.upload(r.tex("coinf"), faceTex("coin.front", 34, 34, () => coinFace(false), 512, 512)); r.upload(r.tex("coinb"), faceTex("coin.back", 34, 34, () => coinFace(true), 512, 512)); }
    if (id === "sleeve") { const sb = mkArtImg("sleeve.back"); if (sb) r.upload(r.tex("sleeveb"), coverTo(sb, fmtDims().w + 3, fmtDims().h + 3.5, 512, 1024)); }
    if (id === "binder") { const B = MockScenes.binderDims(fmtDims().w, fmtDims().h, ...MockScenes.binderGrid(mkOpts())); r.upload(r.tex("bcover"), faceTex("binder.cover", B.CW, B.CH, binderCover)); r.upload(r.tex("bspine"), faceTex("binder.spine", B.S, B.CH, binderSpine, 128, 1024)); r.upload(r.tex("bsheet"), binderSheet(B, false)); r.upload(r.tex("bfilm"), binderSheet(B, true)); }
  }

  /* ---- scene ---- */
  function cssRgb(name) { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); const m = /^#([0-9a-f]{6})$/i.exec(v); return m ? hexRgb(v) : [0.86, 0.85, 0.82]; }
  function mkFloor() {
    const f = project.mock.floor || "studio"; const dark = f === "dark" || (f === "studio" && isDark());
    if (f === "wood") return { bg: [0.085, 0.07, 0.06], color: [0.56, 0.4, 0.26], style: 1, shadow: 1.2, mirror: 0.07, glow: { k: 0.7 } };
    if (f === "felt") return { bg: [0.03, 0.065, 0.05], color: [0.1, 0.34, 0.24], style: 2, shadow: 1.2, mirror: 0, glow: { k: 0.7 } };
    if (f === "slate") return { bg: [0.06, 0.065, 0.075], color: [0.25, 0.27, 0.3], style: 3, shadow: 1.25, mirror: 0.14, glow: { k: 0.7 } };
    if (f === "marble") return { bg: [0.6, 0.59, 0.575], color: [0.86, 0.85, 0.83], style: 4, shadow: 1.1, mirror: 0.16, glow: { k: 0.3 } };
    if (f === "stone") return { bg: [0.1, 0.1, 0.1], color: [0.5, 0.49, 0.47], style: 5, shadow: 1.2, mirror: 0.03, glow: { k: 0.7 } };
    if (f === "color") { const c = hexRgb(project.mock.floorC || "#3b2a5c"), l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return { bg: c, color: c, style: 0, shadow: l > 0.45 ? 1.05 : 1.4, mirror: l > 0.45 ? 0.12 : 0.22, pool: l > 0.45 ? 0.07 : 0.6, glow: { k: l > 0.45 ? 0.1 : 0.6 } }; }
    if (dark) return { bg: [0.085, 0.085, 0.096], color: [0.12, 0.12, 0.14], style: 0, shadow: 1.5, mirror: 0.24, pool: 0.75, glow: { k: 0.8 } };
    const c = f === "studio" ? cssRgb("--stage").map(v => v * 0.95) : [0.82, 0.81, 0.785]; return { bg: c, color: c, style: 0, shadow: 1.05, mirror: 0.12, pool: 0.07, glow: { k: 0.1 } };
  }
  function mkEdge() { const e = project.edge; if (e === "gold") return { rgb: [0.96, 0.78, 0.36], metal: 1, core: 0 }; if (e === "silver") return { rgb: [0.85, 0.87, 0.9], metal: 1, core: 0 }; if (e === "black") return { rgb: [0.06, 0.06, 0.07], metal: 0, core: 0 }; if (e === "red") return { rgb: [0.8, 0.12, 0.12], metal: 0, core: 0 }; return { rgb: [0.93, 0.92, 0.88], metal: 0, core: project.print.core === "white core" ? 0 : 0.85 }; }
  const mkAmb = () => { const st = project.mock.light = project.mock.light || {}; return AMBIANCES.find(a => a[0] === st.amb) || AMBIANCES[0]; };
  /* products with their own light: their cards stay visible in the dark */
  const mkSelfLit = () => { const id = mkProd()[0]; return id === "led14" || (id === "acryl3" && !!mkOpts().led) || (id === "stand" && mkOpts().model === "led"); };
  function mkLight() {
    const st = project.mock.light = project.mock.light || {}; const A = mkAmb()[2]; const num = (v, d) => (v === undefined || v === null ? d : v);
    const az = num(st.az, A.az) * Math.PI / 180, el = clamp(num(st.el, A.el), 12, 88) * Math.PI / 180, pw = num(st.power, 1);
    return { key: [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], keyCol: A.key.map(v => v * A.ki * pw), fillCol: A.fill.map(v => v * (0.55 + 0.45 * pw)), ambCol: A.amb, rimCol: A.rim, env: A.env, exp: 1, dim: A.dim || [1, 1, 1], shadow: Math.min(0.95, A.sh * num(st.shadow, 1) * mkFloor().shadow), soft: 1, mirror: mkFloor().mirror * num(st.mirror, 1), rig: mkAmb()[0], turn: num(st.az, A.az) - A.az, power: pw, blur: num(st.blur, 0), refl: 0.6 * num(st.refl, 1), card: { warm: A.warm, z: A.z, env: mkSelfLit() && A.cenv === 2 ? 0 : (A.cenv || 0) } };
  }
  /* ---- animations: products that open, and a motion of the whole mockup ---- */
  const MK_OPEN = { binder: 1.7, booster: 5.6, display: 3, etb: 3, deckbox: 2, tin: 3, sleeve: 1.9, toploader: 1.9, semi: 1.9, onetouch: 2.8 }, MK_SHUT = new Set(["booster", "etb", "deckbox", "tin", "sleeve", "toploader", "semi", "onetouch"]) /* shown closed unless opened */;
  const mkAnimated = () => project.mock.animate !== false && !reduceMotion;
  function mkAnimInit(play) {
    const id = mkProd()[0], o = mkOpts(); clearTimeout(MK.animTimer); let g = 1; if (MK_SHUT.has(id)) g = o.open ? 1 : 0; else if (id === "display") g = o.closed ? 0 : 1;
    MK.anim = { open: g, lin: g, goal: g, page: 0, pageGoal: 0, ex: mkEx() }; if (id === "binder" && play && mkAnimated()) { MK.anim.open = MK.anim.lin = MK.anim.goal = 0; MK.animTimer = setTimeout(() => binderPlay(1), 650); }
  }
  function mkToggleOpen() {
    const id = mkProd()[0], o = mkOpts(); const open = !(MK.anim.goal > 0.5); if (MK_SHUT.has(id)) o.open = open; if (id === "display") o.closed = !open; if (id === "binder" && !open) { MK.anim.page = 0; MK.anim.pageGoal = 0; }
    clearTimeout(MK.animTimer); MK.anim.goal = open ? 1 : 0; if (!mkAnimated()) { MK.anim.lin = MK.anim.goal; MK.anim.open = MK.anim.goal; } const n = mkSlotCount(); MK.slotSel = Math.min(MK.slotSel, Math.max(0, n - 1)); mockGeometry(); $("#mkCaption").textContent = MK.scene.caption; MK.dirty = true; renderMkSlots(); renderMkPicker(); renderMkFields(); mkTabsSync(); autosave();
  }
  /* what the clear products accept: another material, a view with their parts taken apart */
  const MK_LOOK = new Set(["onetouch", "slab", "riser", "wall9", "led14", "acryl1", "acryl3", "screw4", "casebox", "stand"]), MK_EX = new Set(["onetouch", "slab", "acryl1", "acryl3", "screw4", "casebox"]); const mkEx = () => { const id = mkProd()[0], o = mkOpts(); return MK_EX.has(id) && !(id === "slab" && o.guard) ? clamp(+o.ex || 0, 0, 1) : 0; };
  const mkMoReset = () => { MK.mo.yaw = MK.mo.ty = MK.mo.pitch = MK.mo.dist = 0; };
  /* motion is applied as an offset on the view, so the mockup can still be turned by hand while it moves */
  const MK_OSC = { /* what each motion adds to the view: yaw, pitch in degrees, height and distance as a share of the size of the object */
    sway: t => [16 * Math.sin(t * 0.9), 0, 0, 0], float: t => [5 * Math.sin(t * 0.6), 2 * Math.sin(t * 0.8 + 1), 0.022 * Math.sin(t * 1.2), 0],
    nod: t => [4 * Math.sin(t * 0.5), 11 * Math.sin(t * 0.85), 0, 0], near: t => [6 * Math.sin(t * 0.35), 2 * Math.sin(t * 0.35 + 1), 0, 0.17 * Math.sin(t * 0.55)],
    eight: t => [20 * Math.sin(t * 0.7), 8 * Math.sin(t * 1.4), 0, 0], gleam: t => [7 * Math.sin(t * 2.1), 4 * Math.sin(t * 1.7 + 0.6), 0, 0], hand: t => [2.2 * Math.sin(t * 0.9) + 1.3 * Math.sin(t * 1.9 + 1), 1.5 * Math.sin(t * 1.1 + 2) + 0.8 * Math.sin(t * 2.3), 0.006 * Math.sin(t * 1.4), 0.012 * Math.sin(t * 0.7)] };
  /* the turns: degrees per second at each moment. The presentation stops for a while at every eighth of a turn */
  const MK_TURN = { spin: () => 16, fast: () => 48, tour: t => 45 / 3.2 * 2 / 3 * Math.pow(1 - Math.cos(t * TAU / 3.2), 2), rise: () => 14 };
  function mkMotion(dt) {
    const v = MK.view, st = MK.mo, mo = reduceMotion ? "" : (project.mock.motion || ""), free = !MK.drag, sp = clamp(+project.mock.moSpeed || 1, 0.3, 2.5), am = clamp(+project.mock.moAmp || 1, 0.3, 2), dir = project.mock.moRev ? -1 : 1; dt *= sp; if (MK_OSC[mo]) st.osc = mo; else if (mo === "rise") st.osc = "nod"; if (MK_TURN[mo]) st.turn = mo;
    const spinTo = MK_TURN[mo] && free ? 1 : 0, oscTo = (MK_OSC[mo] || mo === "rise") && free ? 1 : 0; st.spin = (st.spin || 0) + (spinTo - (st.spin || 0)) * (1 - Math.exp(-dt * 3)); st.amp = (st.amp || 0) + (oscTo - (st.amp || 0)) * (1 - Math.exp(-dt * (oscTo ? 2.4 : 4)));
    if (!spinTo && st.spin < 0.003) st.spin = 0; if (!oscTo && st.amp < 0.003) st.amp = 0; if (!st.spin && !st.amp && !st.yaw && !st.ty && !st.pitch && !st.dist) return false;
    st.t += dt; if (st.spin) v.yaw += dt * MK_TURN[st.turn || "spin"](st.t) * st.spin * dir; const o = MK_OSC[st.osc] && st.amp ? MK_OSC[st.osc](st.t) : [0, 0, 0, 0], size = MK.scene ? MK.scene.ext[1] : 90, k = 1 - Math.exp(-dt * 9), go = (was, to) => was + (to - was) * k, a = st.amp * am;
    const n = { yaw: go(st.yaw, o[0] * a * dir), pitch: go(st.pitch, o[1] * a), ty: go(st.ty, o[2] * a * size), dist: go(st.dist || 0, o[3] * a * (MK.home.dist || v.dist)) }; if (!st.amp && Math.abs(n.yaw) + Math.abs(n.ty) + Math.abs(n.pitch) + Math.abs(n.dist) < 0.02) n.yaw = n.ty = n.pitch = n.dist = 0;
    v.yaw += n.yaw - st.yaw; v.ty += n.ty - st.ty; v.pitch = clamp(v.pitch + n.pitch - st.pitch, -89, 89); v.dist = Math.max(40, v.dist + n.dist - (st.dist || 0)); Object.assign(st, n); return true;
  }
  function mkBuildAt(anim) {
    const pr = mkProd(), d = fmtDims(), p = project.pack, fl = mkFloor();
    const sc = MockScenes.build(pr[0], { W: d.w, H: d.h, R: d.r, opts: mkOpts(), tex: k => MK.r.tex(k), mesh: (k, b) => MK.r.mesh(k, b), live: (k, d, s) => MK.r.live(k, d, s), fine: !anim.dry, floor: fl, edge: mkEdge(), anim, art: Object.fromEntries(Object.keys(project.mock.art || {}).map(k => [k, true])), pack: { w: p.boosterW, h: p.boosterH, crimp: p.crimp, cards: p.cards, packs: p.packs, color: p.boxColor }, box: boxDims(p.packs) });
    sc.bg = fl.bg; sc.glow = sc.glow || fl.glow; return sc;
  }
  /* the camera follows an opening: the view that frames everything is worked out at several moments beforehand, smoothed, then read along the way. Nothing leaves the picture, and the view never jumps */
  function mkTrack() {
    const c = MK.r.canvas, asp = Math.max(0.3, c.clientWidth / Math.max(1, c.clientHeight)), id = mkProd()[0], d = fmtDims(), sig = [id, asp.toFixed(2), c.clientHeight, d.w, d.h, JSON.stringify(mkOpts()), JSON.stringify(project.pack)].join("|"); if (MK.trk && MK.trk.sig === sig) return MK.trk; const n = MK_OPEN[id] ? 24 : 0, raw = [];
    /* the object is framed in the part of the picture the buttons leave free: 46 px at the top, 82 at the bottom */
    const hp = Math.max(200, c.clientHeight), k = Math.max(0.55, (hp - 128) / hp), off = (82 - 46) / 2 / hp, fov = 360 / Math.PI * Math.atan(k * Math.tan(MK.view.fov * Math.PI / 360));
    for (let i = 0; i <= n; i++) { const sc = mkBuildAt({ open: n ? i / n : 1, page: 0, dry: true }), f = Mock3T.fit(sc, sc.cam.yaw, sc.cam.pitch, fov, asp / k, MK.r.boxOf, 1.07), p = sc.cam.pitch * Math.PI / 180, y = sc.cam.yaw * Math.PI / 180, s = off * 2 * f.dist * Math.tan(MK.view.fov * Math.PI / 360);
      raw.push([sc.cam.yaw, sc.cam.pitch, f.dist, f.t[0] + s * Math.sin(p) * Math.sin(y), f.t[1] - s * Math.cos(p), f.t[2] + s * Math.sin(p) * Math.cos(y), f.r]); }
    MK.trk = { sig, n, pts: trackSmooth(raw) }; return MK.trk;
  }
  /* views [yaw, pitch, distance, x, y, z, radius] taken along a movement: smoothed (the distance never below what its neighbours need), then read at any moment */
  function trackSmooth(raw) {
    const n = raw.length - 1, at = i => raw[Math.max(0, Math.min(n, i))], mx = i => n < 1 ? raw[0][2] : Math.max(at(i - 1)[2], at(i)[2], at(i + 1)[2]), pts = raw.map((r, i) => r.map((v, k) => { let s = 0, w = 0; for (let j = -3; j <= 3; j++) { if (i + j < 0 || i + j > n) continue; const g = Math.exp(-j * j / 4); s += g * (k === 2 ? mx(i + j) : at(i + j)[k]); w += g; } return s / w; }));
    if (n) { pts[0] = raw[0].slice(); pts[n] = raw[n].slice(); } return pts;
  }
  function trackRead(pts, t) {
    const n = pts.length - 1, u = clamp(t, 0, 1) * n, i = Math.min(Math.max(0, n - 1), Math.floor(u)), f = u - i, P = j => pts[Math.max(0, Math.min(n, j))], a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
    return b.map((_, k) => n ? 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * f * f * f) : b[k]);
  }
  function mkHome(open) {
    const v = trackRead(mkTrack().pts, open); return { yaw: v[0], pitch: v[1], dist: v[2], tx: v[3], ty: v[4], tz: v[5], r: v[6] };
  }
  function mockGeometry() {
    const sc = mkBuildAt(MK.anim), h = mkHome(MK.anim.open); sc.target = [h.tx, h.ty, h.tz]; sc.shadowR = h.r * 1.25; delete h.r; MK.scene = sc; MK.home = h; return sc;
  }
  /* a product never shown yet is prepared in small steps; its picture stands in for it meanwhile, so the click answers at once */
  function mkPrep(on) { MK.prep = on; MK.prepN = 0; $("#mkStage").classList.toggle("is-prep", on); if (on) $("#mkWait").style.backgroundImage = `url(${mkThumbUrl(mkProd()[0])})`; }
  function mockBuild(resetView) {
    mkEngine(); if (!MK.r) return; const pr = mkProd(); const n = mkSlotCount(); MK.slotSel = Math.min(MK.slotSel, Math.max(0, n - 1)); MK.texSize = ui.low ? (n > 3 ? 384 : 768) : (n > 3 ? 512 : (n === 1 && (window.devicePixelRatio || 1) > 1.25 ? 1536 : 1024));
    loadLabel(); MK.texReady.clear(); const sc = mockGeometry(); if (MK.prepFor !== pr[0]) { MK.prepFor = pr[0]; mkPrep(true); }
    if (resetView || MK.viewFor !== pr[0]) { Object.assign(MK.view, MK.home); mkMoReset(); MK.goal = null; MK.viewFor = pr[0]; MK.userMoved = false; }
    $("#mkTitle").textContent = pr[1]; $("#mkCaption").textContent = sc.caption; mkStatic(); MK.texDirty = true; MK.dirty = true;
    renderMkProducts(); renderMkSlots(); renderMkPicker(); renderMkFields(); renderMkLights(); mkTabsSync(); if (typeof nameFields === "function") nameFields($("#page-maquettes"));
  }
  const mkRenderTex = (frame, doc, key, cam, lt, aspectWH, w, h) => faceDraw(MK.r, frame, doc, key, cam.eye, lt, aspectWH, w, h);
  /* one face of a card, drawn by the card engine with the light and the point of view of the 3D scene, then handed to the 3D engine. sw: a light passing over the card, from 0 to 1 */
  function faceDraw(K, frame, doc, key, eye, lt, aspectWH, w, h, sw) {
    const V = Mock3D.V; const toEye = V.norm(V.sub(eye, frame.c)); const vl = [V.dot(toEye, frame.r), V.dot(toEye, frame.u), V.dot(toEye, frame.n)], ll = [V.dot(lt.key, frame.r), V.dot(lt.key, frame.u), V.dot(lt.key, frame.n)];
    const lz = Math.max(ll[2], 0.14), z = 0.6 * (lt.card.z || 1); const pointer = [clamp(0.5 + (ll[0] / lz) * z / (1.1 * aspectWH), -1.5, 2.5), clamp(0.5 + (ll[1] / lz) * z / 1.1, -1.5, 2.5)];
    if (sw > 0 && sw < 1) { const k0 = Math.min(1, 5 * sw, 5 * (1 - sw)), k = k0 * k0 * (3 - 2 * k0); pointer[0] += (-0.35 + 1.7 * sw - pointer[0]) * k; pointer[1] += (1.0 - 0.8 * sw - pointer[1]) * k; }
    if (!CORE || CORE.lost) return false; if (CORE.render(doc, { async: !!lt.wait, pointer, tilt: [Math.asin(clamp(vl[0], -0.95, 0.95)), Math.asin(clamp(vl[1], -0.95, 0.95))], aspect: aspectWH, intensity: ui.intensity * (ll[2] > 0 ? 1 : 0.35) * (lt.calm || 1), seed: ui.seed, selectedId: null, view: 0, light: { warm: lt.card.warm || 0, z: lt.card.z || 1, soft: lt.card.soft || 0 }, proof: ui.proof, env: lt.card.env || 0 }, w, h) === false) return false;
    K.face(key, CORE.canvas); return true;
  }
  function mkRenderSlot(i, cam, lt) {
    const s = MK.scene.slots[i]; if (!s) return true; const c = mkCardFor(mkAssign()[i]); const V = Mock3D.V; const front = !!s.warm || V.dot(V.sub(cam.eye, s.c), s.n) >= 0;
    /* while the picture is lowered, a card larger than what is seen of it would be work for nothing. The full one comes back at rest */
    const th = MK.lowRes && !MK.prep ? Math.min(MK.texSize, [1024, 768, 640, 512, 384][paceLevel()]) : MK.texSize; if (th < MK.texSize) MK.texLow = true;
    const fr = front ? s : { c: s.c, r: V.mul(s.r, -1), u: s.u, n: V.mul(s.n, -1) }; if (mkRenderTex(fr, front ? c.front : c.back, "s" + i + (front ? "f" : "b"), cam, lt, aspect(), Math.round(th * aspect() / 4) * 4, th) === false) return false; MK.texReady.add("s" + i + (front ? "f" : "b")); return true;
  }
  const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const mkTexKey = (i, cam) => { const s = MK.scene.slots[i], V = Mock3D.V; return "s" + i + (s.warm || V.dot(V.sub(cam.eye, s.c), s.n) >= 0 ? "f" : "b"); };
  function mockFrame(now) {
    MK.raf = 0; if (ui.page !== "maquettes" || !MK.r || !MK.scene) return;
    const raw = (now - MK.last) / 1000 || 0.016; MK.last = now; const real = Math.min(ui.low ? 0.25 : 0.066, raw), dt = Math.min(0.05, raw); /* on a slow device the opening finishes on time rather than frame by frame */ MK.ft = MK.ft === undefined ? 0.016 : MK.ft * 0.88 + Math.min(raw, 0.1) * 0.12; const v = MK.view; let moving = false;
    const pid = mkProd()[0]; let rebuilt = false;
    if (MK.anim.lin !== MK.anim.goal && !MK.prep) { const dur = MK_OPEN[pid]; MK.anim.lin = dur && mkAnimated() ? clamp(MK.anim.lin + Math.sign(MK.anim.goal - MK.anim.lin) * real / dur, 0, 1) : MK.anim.goal; MK.anim.open = pid === "binder" ? easeIO(MK.anim.lin) : MK.anim.lin; rebuilt = true; if (MK.anim.lin === MK.anim.goal) renderMkFields(); }
    if (pid === "binder" && MK.anim.page !== MK.anim.pageGoal) { const d = MK.anim.pageGoal - MK.anim.page, st = real / 0.95; MK.anim.page = (!mkAnimated() || Math.abs(d) <= st) ? MK.anim.pageGoal : MK.anim.page + Math.sign(d) * st; rebuilt = true; }
    if (MK.anim.ex !== mkEx() && !MK.prep) { const d = mkEx() - (MK.anim.ex || 0); MK.anim.ex = !mkAnimated() || Math.abs(d) < 0.004 ? mkEx() : (MK.anim.ex || 0) + d * (1 - Math.exp(-real * 7)); rebuilt = true; }
    if (rebuilt) { mockGeometry(); if (!MK.userMoved) { Object.assign(v, MK.home); mkMoReset(); } $("#mkCaption").textContent = MK.scene.caption; moving = true; MK.animating = true; }
    else if (MK.animating) { MK.animating = false; MK.texDirty = true; moving = true; }
    if (MK.goal) { const k = 1 - Math.exp(-dt * 9); let far = 0; for (const key of ["yaw", "pitch", "dist", "tx", "ty", "tz"]) { const d = MK.goal[key] - v[key]; v[key] += d * k; far = Math.max(far, Math.abs(d) / (key === "dist" ? v.dist * 0.01 : 0.2)); } if (far < 1) { Object.assign(v, MK.goal); MK.goal = null; } moving = true; }
    if (MK.inertia && !MK.drag) { const f = dt * 60, k = Math.exp(-dt * 4.2); v.yaw += MK.inertia.yaw * f; v.pitch = clamp(v.pitch + MK.inertia.pitch * f, -89, 89); MK.inertia.yaw *= k; MK.inertia.pitch *= k; if (Math.abs(MK.inertia.yaw) + Math.abs(MK.inertia.pitch) < 0.02) MK.inertia = null; moving = true; }
    if (!MK.prep && mkMotion(dt)) moving = true;
    const lt = mkLight(); lt.wait = true;
    /* slow frames: the picture is lighter while something moves, then full again once at rest */
    if ((moving || MK.drag) && !MK.prep) perfFeed(raw * 1000);
    /* the light form lowers the picture as soon as something moves; the shadows keep one quality (set by the form), so a movement never rebuilds them */
    if (!moving && !MK.drag) { MK.lowRes = false; if (MK.texLow) { MK.texLow = false; MK.texDirty = true; MK.dirty = true; } } else MK.lowRes = ui.perf !== "quality";
    if (MK.r.resize(MK.lowRes ? 0 : 1, ui.low)) { MK.dirty = true; if (MK.home) { const h = mkHome(MK.anim.open); delete h.r; MK.home = h; if (!MK.userMoved && !MK.goal) for (const k of ["dist", "tx", "ty", "tz"]) v[k] = h[k]; } }
    if (MK.settle && !moving && !MK.drag && !MK.queue.length) { MK.settle = false; MK.dirty = true; } /* one last picture at rest, with everything up to date */
    const warmOnly = !moving && !MK.drag && !MK.dirty && !MK.queue.length && MK.warmLeft > 0;
    if (warmOnly && now < (MK.warmNext || 0)) { MK.raf = requestAnimationFrame(mockFrame); return; }
    const f0 = performance.now();
    if ((moving || MK.dirty || MK.queue.length || MK.warmLeft) && !ui.busy && T) {
      const cam = MK.r.camera(v); const vkey = [v.yaw, v.pitch, v.dist, v.tx, v.ty, v.tz, lt.key.join(), (project.mock.light || {}).amb, MK.anim.open, MK.anim.page].map(x => typeof x === "number" ? x.toFixed(2) : x).join("|");
      const hidden = pid === "binder" && MK.anim.open < 0.04; const all = hidden ? [] : MK.scene.slots.map((s, i) => i).filter(i => MK.scene.slots[i]), vis = all.filter(i => !MK.scene.slots[i].warm);
      /* while something opens, the images of the cards are refreshed a few times per second only: the movement keeps its frames */
      const throttled = MK.animating && !MK.texDirty && now - (MK.texAt || 0) < 160;
      if ((vkey !== MK.vkey || MK.texDirty) && !throttled) { MK.vkey = vkey; MK.texDirty = false; MK.texAt = now; const k0 = vis.length ? (MK.rr || 0) % vis.length : 0; MK.queue = vis.slice(k0).concat(vis.slice(0, k0)); if (MK.packDoc && MK.scene.pack) MK.queue.unshift("pack"); }
      /* a card that has never been drawn goes first; hidden neighbours are prepared when nothing else is waiting */
      const fresh = vis.filter(i => !MK.texReady.has(mkTexKey(i, cam))); if (fresh.length) MK.queue = fresh.concat(MK.queue.filter(i => fresh.indexOf(i) < 0));
      const warm = all.filter(i => MK.scene.slots[i].warm && !MK.texReady.has(mkTexKey(i, cam))); MK.warmLeft = warm.length; if (!MK.queue.length && warm.length && !MK.animating) MK.queue.push(warm[0]);
      let budget = ui.low ? 1 : (MK.ft > 0.026 ? 1 : MK.ft > 0.02 ? 2 : 3); if (MK.animating) budget = 1; if (MK.prep) budget = 1; else if (fresh.length) budget = Math.max(budget, Math.min(fresh.length, MK.animating ? 2 : (ui.low ? 2 : 4)));
      while (MK.queue.length && budget-- > 0) { const i = MK.queue.shift(); if (i !== "pack") MK.rr = (MK.rr || 0) + 1; if (i === "pack") { if (!MK.scene.pack) continue; const p = project.pack; const s = MK.scene.pack; if (mkRenderTex({ c: s.o, r: s.x, u: s.y, n: s.z }, MK.packDoc, "packf", cam, { ...lt, calm: 0.45 }, MK.packAspect || p.boosterW / p.boosterH, ui.low ? 384 : 512, ui.low ? 768 : 1024) === false) { MK.queue.unshift(i); break; } } else if (MK.scene.slots[i] && mkRenderSlot(i, cam, lt) === false) { MK.queue.unshift(i); break; } } /* its programs are still being prepared: again at the next frame */
      /* getting ready: one picture of a card per frame, then the surfaces of the product a few at a time. The page answers in between */
      if (MK.prep && MK.queue.length && MK.prepN++ < 300) { MK.dirty = true; MK.raf = requestAnimationFrame(mockFrame); return; }
      try { if (MK.r.draw(MK.scene, v, lt, moving || !!MK.drag || MK.queue.length > 0, MK.prep) === false) { MK.dirty = true; MK.raf = requestAnimationFrame(mockFrame); return; } if (MK.prep) mkPrep(false); MK.dirty = false; MK.settle = moving || !!MK.drag || MK.queue.length > 0; } catch (e) { MK.dirty = false; if (!MK.err) { MK.err = true; console.error(e); toast("La maquette n'a pas pu s'afficher : " + (e && e.message || e)); } }
      MK.shots = 0; if (warmOnly) { const cost = performance.now() - f0; MK.warmNext = performance.now() + (cost > 24 ? Math.min(500, cost * 1.5) : 0); }
    }
    /* at rest: the picture settles into its final quality. A device that takes too long for one exposure gets fewer of them, or none */
    else if (MK.shots >= 0 && !MK.settle && !MK.drag && !MK.prep && !ui.busy && !document.hidden) { if (MK.shots > 1) MK.shotMs = MK.shotMs === undefined ? raw * 1000 : MK.shotMs * 0.7 + Math.min(400, raw * 1000) * 0.3; const max = MK.shots > 2 && MK.shotMs > 110 ? 0 : MK.shotMs > 45 ? 8 : 28; MK.shots = MK.r.refine(max) ? MK.shots + 1 : -1; }
    MK.raf = requestAnimationFrame(mockFrame);
  }
  function mockDirty() { MK.dirty = true; }
  function mockInvalidate(rebuild) { MK.stamp++; MK.texReady.clear(); if (ui.page !== "maquettes" || !MK.r) return; if (rebuild) mockBuild(false); else { MK.texDirty = true; MK.dirty = true; } }
  function binderPlay(goal) { MK.anim.goal = goal; MK.dirty = true; }
  function mkEngine() {
    if (!MK.r && !MK.failed) { try { MK.r = Mock3T.create($("#mkCanvas")); MK.r.core.onback.push(() => { MK.prepFor = null; MK.texReady.clear(); MK.texDirty = true; MK.dirty = true; if (ui.page === "maquettes") mockBuild(false); }); } catch (e) { console.error(e); MK.failed = true; $("#mkCaption").textContent = "WebGL n'est pas disponible : les maquettes en volume ne peuvent pas s'afficher."; } }
    if (MK.r) MK.r.resize(1, ui.low); return MK.r;
  }
  function mockEnter() {
    mkEngine();
    if (!MK.r) return; MK.stamp++; mkMoUi(); if (project.mock.auto && !project.mock.motion) project.mock.motion = "spin"; project.mock.auto = false; mkAnimInit(false);
    MK.r.resize(1, ui.low); mockBuild(false); MK.last = performance.now(); if (!MK.raf) MK.raf = requestAnimationFrame(mockFrame);
  }
  function mockLeave() { if (MK.raf) { cancelAnimationFrame(MK.raf); MK.raf = 0; } if (T) for (const d of MK.demo.values()) for (const doc of [d.card.front, d.card.back]) for (const l of doc.layers) T.drop(l.id); MK.demo.clear(); }
  function mockSet(id) {
    project.mock.product = id; MK.slotSel = 0; mkAnimInit(true);
    mockBuild(true); autosave();
  }
  /* the picture to keep: larger than the screen, and exposed for longer. It gives the page back between two exposures and stops after eight seconds at most */
  async function mockCapture() {
    if (!MK.r || !MK.scene || MK.shooting) return; MK.shooting = true; const K = MK.r.core, a = MK.r.canvas, k = ui.low ? 1 : clamp(2600 / Math.max(a.width, a.height), 1, 2.4), W = Math.round(a.width * k), H = Math.round(a.height * k), [c, x] = cv(W, H), t0 = performance.now(), name = "layris-maquette-" + slugify(mkProd()[1]) + ".png"; const held = ui.busy; ui.busy = true; toast("Photo en cours…");
    try { K.quality(ui.low ? 1 : 2); K.draw(MK.scene, MK.view, mkLight(), W, H, false); x.drawImage(K.canvas, 0, 0); for (let i = 0; i < (ui.low ? 6 : 40) && performance.now() - t0 < 8000; i++) { if (!K.refine(W, H, 99)) break; x.drawImage(K.canvas, 0, 0); await new Promise(r => setTimeout(r, 0)); } } catch (e) { console.error(e); } finally { ui.busy = held; MK.shooting = false; MK.texDirty = true; MK.dirty = true; }
    $("#captureImg").src = c.toDataURL("image/jpeg", 0.9); $("#captureBox").hidden = false; const blob = await toBlob(c); if (blob) saveFile(name, blob);
  }

  /* ---- mockup interface ---- */
  const mkNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const MK_FLAT = PRODUCTS.flatMap(([group, list]) => list.map(p => ({ p, group })));
  function mkStep(d) { const i = MK_FLAT.findIndex(x => x.p[0] === project.mock.product), n = MK_FLAT.length; mockSet(MK_FLAT[((i < 0 ? 0 : i) + d + n) % n].p[0]); }
  /* the panel shows either the products or the settings of the one displayed */
  function mkTileSeen(mark) { const el = $("#mkProducts"), p = el.parentElement; if (p.hidden || MK.seenProd === project.mock.product) return; const t = el.querySelector('.mkt[aria-pressed="true"]'); if (!t) return; if (mark) MK.seenProd = project.mock.product;
    const a = t.getBoundingClientRect(), b = p.getBoundingClientRect(), head = p.querySelector(".mkfind"), top = b.top + (head ? head.offsetHeight : 0) + 34; if (!b.height) { MK.seenProd = ""; return; }
    if (a.top < top) p.scrollTop -= top - a.top; else if (a.bottom > b.bottom - 10) p.scrollTop += a.bottom - b.bottom + 10; }
  function mkMode(m) { ui.mkMode = m === "set" ? "set" : "prod"; for (const b of $$("#mkMode [data-mkmode]")) b.setAttribute("aria-pressed", String(b.dataset.mkmode === ui.mkMode)); for (const p of $$("#mkSide [data-mkmodepane]")) p.hidden = p.dataset.mkmodepane !== ui.mkMode; lsSet("layrys-mkmode", ui.mkMode); if (ui.mkMode === "prod") { mkTileSeen(); } }
  /* every product as a tile: its picture (ready made), its name and its real size */
  function renderMkProducts() {
    const cats = $("#mkCats"), el = $("#mkProducts"), cur = project.mock.product, q = mkNorm(ui.mkQ).trim(), cat = ui.mkCat === undefined ? -1 : ui.mkCat; cats.innerHTML = ""; el.innerHTML = "";
    const pill = (label, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.setAttribute("aria-pressed", String(!q && cat === i)); b.addEventListener("click", () => { ui.mkCat = i; ui.mkQ = ""; $("#mkSearch").value = ""; renderMkProducts(); $("#mkProducts").parentElement.scrollTop = 0; }); cats.append(b); };
    pill("Toutes", -1); PRODUCTS.forEach(([group], i) => pill(group, i)); let shown = 0;
    PRODUCTS.forEach(([group, list], gi) => {
      if (!q && cat >= 0 && cat !== gi) return; const items = list.filter(p => !q || mkNorm(p[1] + " " + p[2] + " " + group).includes(q)); if (!items.length) return;
      const h = document.createElement("h3"); h.className = "mkgrid__h"; h.textContent = group; const hn = document.createElement("span"); hn.textContent = items.length + (items.length > 1 ? " maquettes" : " maquette"); h.append(hn); el.append(h);
      for (const [id, name, sub, ico] of items) { shown++; const b = document.createElement("button"); b.type = "button"; b.className = "mkt"; b.dataset.prod = id; b.setAttribute("aria-pressed", String(cur === id)); b.title = cur === id ? name + " · affichée. Clique pour ouvrir ses réglages" : "Afficher : " + name + " · " + sub;
        const im = document.createElement("span"); im.className = "mkt__img"; im.innerHTML = ICO(ico); const th = mkThumbUrl(id), dm = mkDims(id); if (th) { im.style.backgroundImage = "url(" + th + ")"; im.classList.add("has"); }
        const nb = document.createElement("b"); nb.textContent = name.replace(/ × /g, "\u00a0×\u00a0"); const sp = document.createElement("span"); sp.textContent = (dm || sub).replace(/ (×|mm)/g, "\u00a0$1"); b.append(im, nb, sp);
        b.addEventListener("click", () => { MK.focusProd = id; if (project.mock.product === id) mkMode("set"); else mockSet(id); }); el.append(b); }
    });
    if (!shown) { const p = document.createElement("p"); p.className = "note"; p.textContent = "Aucune maquette ne correspond à « " + (ui.mkQ || "") + " ». Essaie un autre mot, ou efface la recherche."; el.append(p); }
    const i = MK_FLAT.findIndex(x => x.p[0] === cur); if (i >= 0) { $("#mkPos").textContent = (i + 1) + " / " + MK_FLAT.length + " · " + MK_FLAT[i].group; $("#mkSetName").textContent = MK_FLAT[i].p[1]; }
    if (MK.focusProd) { const t = el.querySelector('[data-prod="' + MK.focusProd + '"]'); MK.focusProd = ""; if (t && !$("#mkProducts").parentElement.hidden) t.focus({ preventScroll: true }); }
    mkTileSeen();
  }
  /* the pictures of the products are ready made (tools/gen_thumbs.js): drawing 27 scenes in the browser to fill a list was the heaviest work of this page */
  const mkThumbUrl = id => (typeof MK_THUMBS !== "undefined" && MK_THUMBS[id]) || "";
  function mkDims(id) {
    const d = fmtDims(), sig = [d.w, d.h, d.r, JSON.stringify(project.mock.opts[id] || {}), JSON.stringify(project.pack)].join("|"), k = MK.dims[id]; if (k && k.sig === sig) return k.v; let v = "";
    try { const p = project.pack, sc = MockScenes.build(id, { W: d.w, H: d.h, R: d.r, opts: project.mock.opts[id] || {}, tex: x => ({ key: x }), mesh: () => null, floor: { bg: [0, 0, 0], color: [0, 0, 0], style: 0, shadow: 1, mirror: 0 }, edge: { rgb: [1, 1, 1], metal: 0, core: 0 }, anim: { open: 1, page: 0 }, art: {}, pack: { w: p.boosterW, h: p.boosterH, crimp: p.crimp, cards: p.cards, packs: p.packs, color: p.boxColor }, box: boxDims(p.packs) }), cap = String(sc.caption || ""), i = cap.indexOf(" · "); v = i >= 0 ? cap.slice(i + 3).split(" · ")[0] : ""; } catch (e) { console.error(e); }
    MK.dims[id] = { sig, v }; return v;
  }
  /* side panel of the mockups: the settings of the product in one column; the row of names above it jumps to a section */
  function mkTab(t, jump) { const tab = $(`#mkTabs [data-mktab="${t}"]`); if (!tab || tab.hidden) t = "opt"; ui.mkTab = t; for (const b of $$("#mkTabs [data-mktab]")) b.setAttribute("aria-selected", String(b.dataset.mktab === t)); if (!jump) return; mkMode("set"); const sec = $(`#mkSetBody [data-mkpane="${t}"]`), box = $("#mkSetBody"); if (sec) box.scrollTop = sec.offsetTop - box.offsetTop; }
  function renderMkSlots() {
    const el = $("#mkSlots"); if (!el) return; el.innerHTML = ""; const n = mkSlotCount(), id = mkProd()[0]; const variable = id === "fan" || id === "row" || id === "stack";
    $("#mkCountWrap").hidden = !variable; $("#mkCount").value = n; for (const b of ["mkDiff", "mkSame", "mkShuffle"]) $("#" + b).hidden = n < 2;
    $("#mkSlotsNote").textContent = n ? `· ${n} emplacement${n > 1 ? "s" : ""}` : ""; $("#mkTabCount").textContent = n ? " · " + n : ""; $("#mkPicker").hidden = !n; $("#mkPickTitle").parentElement.hidden = !n;
    if (!n) { const p = document.createElement("p"); p.className = "note"; p.textContent = id === "booster" ? "Le sachet reprend l'illustration de la carte active, ou ton propre visuel. Clique sur « Ouvrir le booster » dans Options pour en faire sortir trois cartes." : "Ce produit reprend l'illustration de la carte active, ou tes propres visuels importés dans Options."; el.append(p); return; }
    if (id === "display") { const p = document.createElement("p"); p.className = "note"; p.style.cssText = "flex:none;max-width:220px;align-self:center"; p.textContent = "Les trois cartes posées devant le présentoir."; el.append(p); }
    const a = mkAssign();
    for (let i = 0; i < n; i++) { const info = mkRefInfo(a[i]) || { name: "" }; const b = document.createElement("button"); b.type = "button"; b.className = "slot"; b.setAttribute("aria-pressed", String(i === MK.slotSel)); b.title = info.name; const im = document.createElement("i"); refOn(im, info); b.append(im, id === "stack" ? (i === 0 ? "Dessus" : "Étalée " + i) : id === "binder" ? (() => { const g = MockScenes.binderGrid(mkOpts()), np = g[0] * g[1]; return `${Math.floor(i / np) + 1}.${i % np + 1}`; })() : id === "playmat" && i === 0 ? "Deck" : String(i + (id === "playmat" ? 0 : 1))); b.addEventListener("click", () => { MK.slotSel = i; renderMkSlots(); renderMkPicker(); }); el.append(b); }
    $("#mkPickTitle").textContent = n > 1 ? `Choisir la carte de l'emplacement ${MK.slotSel + 1}` : "Choisir la carte";
  }
  function renderMkPicker() {
    const el = $("#mkPicker"); if (!el) return; el.innerHTML = ""; const n = mkSlotCount(); if (!n) return; const a = mkAssign(); const cur = a[MK.slotSel];
    const refs = project.cards.map(c => "c:" + c.id).concat(ART_LIBRARY.map(x => "d:" + x.id));
    for (const ref of refs) { const info = mkRefInfo(ref); if (!info) continue; const b = document.createElement("button"); b.type = "button"; b.className = "pick"; b.setAttribute("aria-pressed", String(ref === cur)); const im = document.createElement("i"); refOn(im, info); const nb = document.createElement("b"); nb.textContent = info.name; const sp = document.createElement("span"); sp.textContent = info.sub; b.append(im, nb, sp); b.title = info.sub === "Exemple" ? "Illustration d'exemple, avec les finitions de la carte active" : info.name;
      b.addEventListener("click", () => { a[MK.slotSel] = ref; MK.texReady.clear(); if (mkProd()[0] === "frame1") mkStatic(); if (n > 1) MK.slotSel = (MK.slotSel + 1) % n; MK.texDirty = true; MK.dirty = true; if (isSlabProd(mkProd()[0])) mkStatic(); renderMkSlots(); renderMkPicker(); autosave(); }); el.append(b); }
  }
  function renderMkFields() {
    const el = $("#mkFields"), art = $("#mkArt"); el.innerHTML = ""; art.innerHTML = ""; const id = mkProd()[0], o = mkOpts(), p = project.pack; const kv = document.createElement("div"); kv.className = "kv"; const kvL = document.createElement("div"); kvL.style.cssText = "display:grid;gap:8px"; let into = kv; const sec = t => { const h = document.createElement("p"); h.className = "thk__title"; h.textContent = t; const k2 = document.createElement("div"); k2.className = "kv"; kvL.append(h, k2); into = k2; }; const lp = $("#mkLabel"); lp.innerHTML = "";
    const field = (label, node) => { const lab = document.createElement("label"); lab.className = "field"; lab.textContent = label; lab.append(node); into.append(lab); };
    const sel = (label, opts, val, fn) => { const se = document.createElement("select"); for (const [v, t] of opts) { const op = document.createElement("option"); op.value = v; op.textContent = t; se.append(op); } se.value = val; se.addEventListener("change", () => { fn(se.value); mockBuild(false); autosave(); }); field(label, se); };
    const inp = (label, type, val, fn, attrs) => { const i = document.createElement("input"); i.type = type; i.value = val; Object.assign(i, attrs || {}); i.addEventListener("change", () => { fn(i.value); mockBuild(false); autosave(); }); field(label, i); };
    const OPEN_LABELS = { binder: ["Ouvrir le classeur", "Fermer le classeur"], booster: ["Ouvrir le booster", "Refermer le booster"], display: ["Ouvrir le display", "Fermer le display"], etb: ["Ouvrir le coffret", "Fermer le coffret"], deckbox: ["Ouvrir la deck box", "Fermer la deck box"], tin: ["Ouvrir la boîte", "Fermer la boîte"], sleeve: ["Sortir la carte", "Glisser la carte"], toploader: ["Sortir la carte", "Glisser la carte"], semi: ["Sortir la carte", "Glisser la carte"], onetouch: ["Ouvrir le boîtier", "Fermer le boîtier"] };
    if (OPEN_LABELS[id]) {
      const row = document.createElement("div"); row.className = "row"; const open = MK.anim.goal > 0.5; const b = document.createElement("button"); b.type = "button"; b.className = "btn primary"; b.id = id === "binder" ? "mkBinderBtn" : "mkOpenBtn"; b.innerHTML = ICO(open ? "close" : "right", 1) + " " + OPEN_LABELS[id][open ? 1 : 0]; b.addEventListener("click", () => mkToggleOpen()); row.append(b);
      if (id === "binder" && open) { const sheets = clamp(Math.round(o.sheets || 2), 1, 3); const turn = (txt, d, off, pid) => { const pb = document.createElement("button"); pb.type = "button"; pb.className = "btn small"; pb.id = pid; pb.textContent = txt; pb.disabled = off; pb.addEventListener("click", () => { MK.anim.pageGoal = clamp(Math.round(MK.anim.pageGoal) + d, 0, sheets); MK.dirty = true; renderMkFields(); }); row.append(pb); }; turn("Page précédente", -1, MK.anim.pageGoal <= 0, "mkPagePrev"); turn("Page suivante", 1, MK.anim.pageGoal >= sheets, "mkPageNext"); }
      const lab = document.createElement("label"); lab.className = "check"; const cb = document.createElement("input"); cb.type = "checkbox"; cb.id = "mkAnimate"; cb.checked = project.mock.animate !== false; cb.addEventListener("change", () => { project.mock.animate = cb.checked; autosave(); }); lab.append(cb, " Ouverture animée"); row.append(lab); el.append(row);
    }
    if (MK_LOOK.has(id)) { sel("Matière", Object.entries(ClearMat.LOOKS).map(([k, L]) => [k, L.name]), o.look || "", v => { o.look = v; }); if (o.look === "tint" || o.look === "fluo") inp("Couleur de la matière", "color", o.lookCol || "#ff3d8b", v => { o.lookCol = v; }); }
    if (MK_EX.has(id) && !(id === "slab" && o.guard)) {
      const w = document.createElement("div"); w.className = "slider small"; const t = document.createElement("span"), ou = document.createElement("output"), r = document.createElement("input"); t.textContent = "Vue éclatée"; r.type = "range"; r.id = "mkEx"; r.min = 0; r.max = 100; r.value = Math.round((+o.ex || 0) * 100); r.setAttribute("aria-label", "Vue éclatée"); ou.value = r.value + " %";
      r.addEventListener("input", () => { const was = +o.ex || 0; o.ex = +r.value / 100; ou.value = r.value + " %"; if (!was && o.ex && MK.home && id !== "casebox" && Math.abs(MK.view.yaw) < 34) { MK.userMoved = true; MK.goal = { ...MK.view, yaw: -46, pitch: 12 }; } MK.dirty = true; }); r.addEventListener("change", () => autosave()); w.append(t, ou, r); into.append(w);
    }
    if (id === "stack") { inp("Cartes dans la pile", "number", o.pile || 30, v => { o.pile = clamp(+v || 30, 2, 150); }, { min: 2, max: 150 }); sel("Rangement", [["", "Naturel, légèrement décalé"], ["1", "Bien taquée"]], o.tidy || "", v => { o.tidy = v; }); }

    if (id === "sleeve") { sel("Teinte du dos", [["clear", "Transparente"], ["#0d0d10", "Noire"], ["#1f3fae", "Bleue"], ["#b3202a", "Rouge"], ["#1c7a45", "Verte"], ["#5b2a9b", "Violette"], ["#f1efe9", "Blanche"]], o.tint || "clear", v => { o.tint = v; }); sel("Finition", [["gloss", "Brillante"], ["matte", "Mate"]], o.finish || "gloss", v => { o.finish = v; }); sel("Double pochette", [["", "Non"], ["1", "Oui, avec pochette intérieure"]], o.double ? "1" : "", v => { o.double = !!v; }); }
    if (isSlabProd(id)) {
      sel("Format du boîtier", [["psa", "PSA · 80,25 × 135,75 × 6,25"], ["bgs", "Beckett BGS · 83 × 130,75 × 8,5"], ["cgc", "CGC · 80,25 × 135 × 7,5"], ["sgc", "SGC · 86,25 × 138,5 × 8,5, fond noir"], ["tag", "TAG · 80 × 134,75 × 7,25"], ["psaT", "PSA épais · 10,25 mm"], ["cgcT", "CGC épais · 12,5 mm"], ["custom", "Sur mesure…"]], o.format || "psa", v => { o.format = v; });
      if (o.format === "custom") { inp("Largeur (mm)", "number", o.cw || 80.25, v => { o.cw = +v || 80.25; }, { min: 60, max: 160, step: 0.25 }); inp("Hauteur (mm)", "number", o.ch || 135.75, v => { o.ch = +v || 135.75; }, { min: 90, max: 240, step: 0.25 }); inp("Épaisseur (mm)", "number", o.cd || 6.25, v => { o.cd = +v || 6.25; }, { min: 3, max: 25, step: 0.25 }); }
      if (id === "slab") {
        sel("Présentation", [["", "Posé"], ["acryl", "Support transparent"], ["wood", "Chevalet en bois"]], o.stand === true ? "acryl" : (o.stand || ""), v => { o.stand = v; });
        sel("Protection", [["", "Aucune"], ["bumper", "Bumper silicone"], ["metal", "Cadre métallique magnétique"], ["sleeve", "Pochette souple"]], o.guard || "", v => { o.guard = v; if (v === "metal" && !o.gset) o.gcolor = "#1b1b1f"; if (v === "bumper" && !o.gset) o.gcolor = "#d0202a"; });
        const GCOL = [["#d0202a", "Rouge"], ["#101012", "Noir"], ["#1b1b1f", "Anthracite"], ["#1f56c9", "Bleu"], ["#18935a", "Vert"], ["#6dff3a", "Vert fluo"], ["#f2c230", "Jaune"], ["#ff8a1e", "Orange"], ["#e8589a", "Rose"], ["#ff9cc4", "Rose bonbon"], ["#7a3fd0", "Violet"], ["#f1efe9", "Blanc"], ["#c9a24a", "Or"], ["#b9bec7", "Argent"]];
        if (o.guard === "bumper" || o.guard === "metal") sel("Couleur de la protection", GCOL, o.gcolor || "#d0202a", v => { o.gcolor = v; o.gset = 1; });
        if (o.guard === "bumper") { sel("Finition du bumper", [["", "Unie"], ["glit", "Pailletée"], ["grad", "Dégradée"], ["gradglit", "Dégradée et pailletée"]], o.gfinish || "", v => { o.gfinish = v; }); if ((o.gfinish || "").indexOf("grad") >= 0) sel("Deuxième couleur (en bas)", GCOL, o.gcolor2 || "#7a3fd0", v => { o.gcolor2 = v; }); }
      }
      if (id === "wall9") { sel("Cadre", [["#16161a", "Noir"], ["#f2f0ea", "Blanc"], ["#8a5a33", "Noyer"], ["#b98d5b", "Chêne"]], o.frame || "#16161a", v => { o.frame = v; }); sel("Fond", [["#15161a", "Noir"], ["#2b2f36", "Anthracite"], ["#ece7dc", "Crème"], ["#243a5e", "Bleu nuit"], ["#5a1620", "Bordeaux"]], o.mat || "#15161a", v => { o.mat = v; }); }
      if (id === "led14") sel("Couleur des LED", [["#ffffff", "Blanc froid"], ["#ffe2b0", "Blanc chaud"], ["#66b3ff", "Bleu"], ["#ff5fd0", "Rose"], ["#7dffb0", "Vert"]], o.led || "#ffffff", v => { o.led = v; });
      sec("Organisme");
      sel("Étiquette", [["layris", "LAYRIS"], ["blanc", "Blanche"], ["noir", "Noire"], ["or", "Dorée"], ["custom", "Couleur au choix…"]], o.label || "layris", v => { o.label = v; });
      if (o.label === "custom") inp("Couleur du bandeau", "color", o.labelBg || "#1f56c9", v => { o.labelBg = v; });
      inp("Organisme", "text", o.grader === undefined ? "LAYRIS" : o.grader, v => { o.grader = v; }, { maxLength: 14 }); inp("Sous-titre de l'organisme", "text", o.graderSub === undefined ? "GRADING" : o.graderSub, v => { o.graderSub = v; }, { maxLength: 18 });
      sel("Logo", [["", "Affiché"], ["0", "Masqué"]], o.logo === "0" ? "0" : "", v => { o.logo = v; });
      sec("Carte"); if (id === "slab") inp("Nom de la carte", "text", o.title || "", v => { o.title = v; }, { maxLength: 40, placeholder: "Nom de la carte active" });
      inp("Ligne 2", "text", o.line2 === undefined ? (project.title || "") : o.line2, v => { o.line2 = v; }, { maxLength: 44 }); inp("Ligne 3", "text", o.line3 || "", v => { o.line3 = v; }, { maxLength: 60, placeholder: "Numéro et rareté" });
      sec("Note"); inp("Note", "text", o.grade || "10", v => { o.grade = v.slice(0, 4) || "10"; }, { maxLength: 4 }); inp("Mention", "text", o.mention === undefined ? "GEM MINT" : o.mention, v => { o.mention = v; }, { maxLength: 14 });
      sec("Sous-notes"); sel("Sous-notes", [["0", "Masquées, code-barres à la place"], ["1", "Affichées"]], subsOn(o) ? "1" : "0", v => { o.subs = v; }); into.lastChild.style.gridColumn = "1 / -1";
      if (subsOn(o)) { const cur = mkSubGrades(o, parseFloat(String(o.grade || "10").replace(",", ".")) || 10); cur.forEach(([n], i) => { inp(`Sous-note ${i + 1}`, "text", n, v => { o.subL = (o.subL || ["Centrage", "Coins", "Côtés", "Surface"]).slice(); o.subL[i] = v; }, { maxLength: 12 }); inp(`Valeur ${i + 1}`, "text", (o.subV || [])[i] || "", v => { o.subV = (o.subV || ["", "", "", ""]).slice(); o.subV[i] = v.trim().slice(0, 4); }, { maxLength: 4, placeholder: cur[i][1].replace(".", ",") }); }); }
      sec("Certificat et dos"); inp("N° de certificat", "text", o.cert || "", v => { o.cert = v.trim(); }, { maxLength: 18, placeholder: "Automatique" }); sel("Code-barres", [["", "Affiché"], ["0", "Masqué"]], o.barcode === "0" ? "0" : "", v => { o.barcode = v; }); inp("Texte du dos", "text", o.backLine === undefined ? "Authentification" : o.backLine, v => { o.backLine = v; }, { maxLength: 24 }); inp("Contenu du QR code", "text", o.qr || "", v => { o.qr = v.trim(); }, { maxLength: 100, placeholder: "Numéro de certificat, ou un lien" });
      into = kv;
    }
    if (id === "playmat") { sel("Cartes en jeu", [1, 2, 3, 4, 5].map(k => [String(k), k + (k > 1 ? " cartes" : " carte")]), String(clamp(Math.round(o.count || 4), 1, 5)), v => { o.count = +v; }); sel("Bords", [["", "Cousus"], ["0", "Coupe franche"]], o.stitch === "0" ? "0" : "", v => { o.stitch = v; }); if (o.stitch !== "0") sel("Couleur de la couture", [["#101012", "Noire"], ["#f1efe9", "Blanche"], ["#d0202a", "Rouge"], ["#1f56c9", "Bleue"], ["#c9a24a", "Or"]], o.stitchColor || "#101012", v => { o.stitchColor = v; }); }
    if (id === "tin") sel("Métal", [["#b9bec7", "Argent"], ["#c9a24a", "Or"], ["#1b1b1f", "Noir"], ["#1f56c9", "Bleu"], ["#b3202a", "Rouge"]], o.metal || "#b9bec7", v => { o.metal = v; });
    if (id === "coin") sel("Métal", [["", "Or"], ["silver", "Argent"], ["copper", "Cuivre"]], o.metal || "", v => { o.metal = v; });
    if (id === "storage") sel("Capacité", [["800", "800 cartes"], ["400", "400 cartes"]], String(o.cap || "800"), v => { o.cap = v; });
    if (id === "stand") {
      sel("Modèle de support", [["easel", "Chevalet transparent"], ["block", "Socle plat à rainure"], ["wood", "Chevalet en bois"], ["wire", "Chevalet trépied en métal"], ["led", "Socle lumineux à LED"]], o.model || "easel", v => { o.model = v; });
      sel("Protection posée dessus", [["", "Boîtier magnétique"], ["toploader", "Toploader"]], o.inside === "toploader" ? "toploader" : "", v => { o.inside = v; });
      if (o.model === "wire") sel("Métal", [["", "Acier"], ["gold", "Doré"], ["black", "Noir"]], o.metal || "", v => { o.metal = v; });
      if (o.model === "led") sel("Couleur des LED", [["#ffffff", "Blanc froid"], ["#ffe2b0", "Blanc chaud"], ["#66b3ff", "Bleu"], ["#ff5fd0", "Rose"], ["#7dffb0", "Vert"]], o.led || "#ffffff", v => { o.led = v; });
    }
    if (id === "acryl3") sel("Socle lumineux", [["", "Sans socle"], ["#ffffff", "LED blanches"], ["#66b3ff", "LED bleues"], ["#ff5fd0", "LED roses"], ["#ffcf70", "LED ambrées"]], o.led || "", v => { o.led = v; });
    if (id === "display") { sel("Format du display", [["12", "12 boosters"], ["24", "24 boosters"], ["36", "36 boosters"]].concat([12, 24, 36].includes(+p.packs) ? [] : [[String(p.packs), p.packs + " boosters"]]), String(p.packs), v => { boxFollow(() => { p.packs = +v; }); $("#packsPerBox").value = p.packs; }); sel("Rangement", [["", "Automatique"], ["1", "Une pile"], ["2", "Deux piles"], ["3", "Trois piles"]], o.cols || "", v => { boxFollow(() => { o.cols = v; }); }); sel("Cartes posées devant", [["", "Trois cartes"], ["0", "Aucune"]], o.cards === "0" ? "0" : "", v => { o.cards = v; }); }
    if (id === "binder") { const np = MockScenes.binderGrid(o)[0] * MockScenes.binderGrid(o)[1]; sel("Pochettes par page", [["4", "4 pochettes (2 × 2)"], ["9", "9 pochettes (3 × 3)"], ["12", "12 pochettes (4 × 3)"]], String(o.grid || "9"), v => { o.grid = v; MK.anim.page = MK.anim.pageGoal = 0; }); sel("Feuillets", [1, 2, 3].map(k => [String(k), `${k} feuillet${k > 1 ? "s" : ""}, ${k * 2 * np} cartes`]), String(clamp(Math.round(o.sheets || 2), 1, 3)), v => { o.sheets = +v; MK.anim.page = MK.anim.pageGoal = 0; }); }
    if (id === "acryl1" || id === "acryl3") sel("Épaisseur du bloc", [["12", "12 mm"], ["20", "20 mm"], ["25.4", "25,4 mm (1 pouce)"]].concat(id === "acryl1" ? [["6.35", "6,35 mm (1/4 pouce), biseauté"], ["12.7", "12,7 mm (1/2 pouce), biseauté"]] : []), String(o.thick || 12), v => { o.thick = +v; });
    if (id === "acryl1" || id === "acryl3") sel("Vis", [["", "Acier"], ["brass", "Laiton"], ["black", "Noires"]], o.screws || "", v => { o.screws = v; });
    if (id === "toploader") sel("Encoche pour le pouce", [["", "Avec encoche"], ["0", "Bord droit"]], o.notch === "0" ? "0" : "", v => { o.notch = v; });
    if (id === "frame1" || id === "frame3") {
      sel("Format du cadre", [["s", "Compact"], ["m", "Standard"], ["l", "Grand, marges larges"]], o.size || "m", v => { o.size = v; });
      sel("Moulure", [["", "À gorge, profil étagé"], ["wide", "Large, à gorge"], ["flat", "Plate moderne"], ["float", "Caisse américaine"]], o.profile || "", v => { o.profile = v; });
      sel("Couleur du cadre", [["#16161a", "Noir"], ["#f2f0ea", "Blanc"], ["#8a5a33", "Noyer"], ["#b98d5b", "Chêne"], ["#6b2f1f", "Acajou"], ["#c9a24a", "Doré"], ["#b9bec7", "Argenté"]], o.frame || "#16161a", v => { o.frame = v; });
      if (o.profile !== "float") { sel("Filet intérieur", [["", "Aucun"], ["gold", "Doré"], ["silver", "Argenté"]], o.fillet || "", v => { o.fillet = v; }); sel("Vitre", [["", "Claire, sans reflet"], ["shine", "Verre, avec reflets"], ["matte", "Mate"], ["none", "Sans vitre"]], o.glass || "", v => { o.glass = v; }); }
      sel(id === "frame3" ? "Fond" : "Passe-partout", [["#ece7dc", "Crème"], ["#ffffff", "Blanc"], ["#2b2f36", "Anthracite"], ["#111114", "Noir"], ["#243a5e", "Bleu nuit"], ["#5a1620", "Bordeaux"], ["#1f4a36", "Vert sapin"]], o.mat || (id === "frame3" ? "#2b2f36" : "#ece7dc"), v => { o.mat = v; });
      if (id === "frame1") { sel("Second passe-partout", [["", "Aucun"], ["#c9a24a", "Liseré doré"], ["#111114", "Liseré noir"], ["#ffffff", "Liseré blanc"], ["#5a1620", "Liseré bordeaux"], ["#243a5e", "Liseré bleu nuit"]], o.mat2 || "", v => { o.mat2 = v; }); sel("Plaque gravée", [["", "Aucune"], ["1", "Laiton, nom de la carte"]], o.plate ? "1" : "", v => { o.plate = !!v; }); if (o.plate) inp("Texte de la plaque", "text", o.plateText || "", v => { o.plateText = v; }, { maxLength: 28, placeholder: "Nom de la carte" }); }
    }
    if (id === "binder") sel("Couleur du classeur", [["#1c1f29", "Anthracite"], ["#2a1a3d", "Prune"], ["#1a2a3d", "Marine"], ["#5a2c1a", "Cuir"], ["#7a1420", "Bordeaux"], ["#eae6dc", "Crème"]], o.color || "#1c1f29", v => { o.color = v; });
    if (id === "booster" || id === "blister" || id === "display" || id === "etb" || id === "casebox" || id === "deckbox") {
      inp("Titre", "text", p.title, v => { p.title = v; $("#packTitle").value = v; }, { maxLength: 24 }); inp("Sous-titre", "text", p.sub, v => { p.sub = v; $("#packSub").value = v; }, { maxLength: 32 }); inp("Couleur", "color", p.boxColor, v => { p.boxColor = v; $("#boxColor").value = v; });
      if (id === "booster" || id === "display" || id === "blister") sel("Finition du sachet", [["h-oil", "Film holographique"], ["h-silver", "Métallisé argent"], ["h-secret", "Holo diagonales"], ["h-cosmic", "Holo cosmos"], ["h-mosaic", "Holo mosaïque"], ["h-starfoil", "Holo starfoil"], ["i-none", "Mat imprimé"]], p.finish, v => { p.finish = v; if ([...$("#packFinish").options].some(op => op.value === v)) $("#packFinish").value = v; });
      if (id !== "casebox") inp("Cartes par booster (toujours 12)", "number", PACK_CARDS, () => { }, { readOnly: true, title: "Un booster contient toujours 12 cartes" });
      if (id === "display") inp("Boosters par display", "number", p.packs, v => { boxFollow(() => { p.packs = Math.max(1, +v || 1); }); $("#packsPerBox").value = p.packs; }, { min: 1, max: 60 });
    }
    if (kv.children.length) el.append(kv);
    if (kvL.children.length) {
      const t1 = document.createElement("p"); t1.className = "note"; t1.textContent = "Chaque information de l'étiquette se modifie ici. Un champ vidé disparaît de l'étiquette."; lp.append(t1, kvL);
      const has = !!(project.mock.art || {})["label.logo"]; const lr = document.createElement("div"); lr.className = "artrow"; lr.dataset.art = "label.logo"; const tx = document.createElement("div"); const nb = document.createElement("b"); nb.textContent = "Logo de l'organisme"; const sp = document.createElement("span"); sp.textContent = "PNG à fond transparent, clair de préférence · environ 400 × 400 px"; tx.append(nb, sp);
      const imp = document.createElement("button"); imp.type = "button"; imp.className = "btn small"; imp.innerHTML = ICO("upload", 1) + (has ? " Remplacer" : " Importer"); imp.addEventListener("click", () => { MK.artKey = "label.logo"; mkArtInput.click(); }); lr.append(tx, imp);
      if (has) { const rm = document.createElement("button"); rm.type = "button"; rm.className = "btn small ghost"; rm.innerHTML = ICO("trash", 1); rm.title = "Revenir au logo par défaut"; rm.setAttribute("aria-label", "Retirer le logo importé"); rm.addEventListener("click", () => { delete project.mock.art["label.logo"]; MK.art.delete("label.logo"); mockBuild(false); autosave(); }); lr.append(rm); }
      lp.append(lr);
      const dr = document.createElement("div"); dr.className = "artrow"; const dt = document.createElement("div"), db = document.createElement("b"), ds = document.createElement("span"), [lw, lh] = labelMm(), f1 = v => v.toFixed(1).replace(".", ","); db.textContent = "Imprimer l'étiquette"; ds.textContent = `PDF à la taille réelle, recto et verso · ${f1(lw)} × ${f1(lh)} mm, fond perdu 2 mm`; dt.append(db, ds); const dl = document.createElement("button"); dl.type = "button"; dl.id = "mkLabelPdf"; dl.className = "btn small"; dl.innerHTML = ICO("download", 1) + " PDF"; dl.addEventListener("click", labelPdf); dr.append(dt, dl); lp.append(dr);
    }
    const faces = mkArtFaces(id);
    if (faces.length) {
      const box = document.createElement("div"); box.className = "artlist"; const h = document.createElement("p"); h.className = "thk__title"; h.textContent = "Tes visuels, face par face"; box.append(h); const fr = v => String(+(+v).toFixed(1)).replace(".", ","), px = v => Math.round(v / 25.4 * 300);
      for (const [key, name, wmm, hmm] of faces) {
        const has = !!(project.mock.art || {})[key]; const row = document.createElement("div"); row.className = "artrow"; row.dataset.art = key; const tx = document.createElement("div"); const nb = document.createElement("b"); nb.textContent = name; const sp = document.createElement("span"); sp.textContent = `${fr(wmm)} × ${fr(hmm)} mm · ${px(wmm)} × ${px(hmm)} px à 300 dpi`; tx.append(nb, sp);
        const imp = document.createElement("button"); imp.type = "button"; imp.className = "btn small"; imp.innerHTML = ICO("upload", 1) + (has ? " Remplacer" : " Importer"); imp.addEventListener("click", () => { MK.artKey = key; mkArtInput.click(); }); row.append(tx, imp);
        if (has) { const rm = document.createElement("button"); rm.type = "button"; rm.className = "btn small ghost"; rm.innerHTML = ICO("trash", 1); rm.title = "Retirer ce visuel"; rm.setAttribute("aria-label", "Retirer le visuel : " + name); rm.addEventListener("click", () => { delete project.mock.art[key]; MK.art.delete(key); mockBuild(false); autosave(); }); row.append(rm); }
        box.append(row);
      }
      const nt = document.createElement("p"); nt.className = "note"; nt.textContent = "Prépare chaque image à ces dimensions pour qu'elle tombe juste. Si les proportions diffèrent, elle est recadrée autour de son centre. Sans visuel importé, la maquette utilise l'illustration de la carte active."; box.append(nt); art.append(box);
    }
    if (isSlabProd(id)) {
      const row = document.createElement("div"); row.className = "row"; const lab = document.createElement("label"); lab.className = "btn small"; lab.htmlFor = "mkLabelFile"; lab.innerHTML = ICO("upload", 1) + " Importer mon étiquette"; row.append(lab);
      if (project.mock.label) { const rm = document.createElement("button"); rm.type = "button"; rm.className = "btn small ghost"; rm.innerHTML = ICO("trash", 1) + " Retirer l'étiquette importée"; rm.addEventListener("click", () => { project.mock.label = ""; loadLabel(); mockBuild(false); autosave(); }); row.append(rm); }
      const tk = document.createElement("div"); tk.className = "thk"; const tt = document.createElement("p"); tt.className = "thk__title"; tt.textContent = "Épaisseurs comparées"; tk.append(tt); const cur = o.format || "psa"; const fr = v => String(v).replace(".", ",");
      for (const [k, F] of Object.entries(MockScenes.SLABS)) { const b = document.createElement("button"); b.type = "button"; b.className = "thk__row"; b.setAttribute("aria-pressed", String(k === cur)); const nm = document.createElement("span"); nm.textContent = F[4]; const bar = document.createElement("i"); bar.style.width = (F[2] / 12.5 * 100) + "%"; const val = document.createElement("span"); val.textContent = fr(F[2]) + " mm"; b.append(nm, bar, val); b.title = `${F[4]} : ${fr(F[0])} × ${fr(F[1])} × ${fr(F[2])} mm`; b.addEventListener("click", () => { o.format = k; mockBuild(false); autosave(); }); tk.append(b); }
      el.append(tk); const src = document.createElement("p"); src.className = "note"; src.textContent = "Mesures indépendantes de boîtiers nus (Card Capsule, Slabster, PreGrade Cards), pas des cotes constructeur. Le BGS est environ 36 % plus épais que le PSA."; el.append(src);
      const lt = document.createElement("p"); lt.className = "thk__title"; lt.textContent = "Étiquette entièrement importée"; lp.append(lt, row); const nt = document.createElement("p"); nt.className = "note"; nt.textContent = `Tu peux aussi importer une image complète : elle remplace toute l'étiquette et les champs ci-dessus ne s'appliquent plus. Format conseillé : paysage, environ ${labelRatio().toFixed(1).replace(".", ",")} pour 1 (par exemple 1400 × ${Math.round(1400 / labelRatio())} px).`; lp.append(nt);
    }
    const n = document.createElement("p"); n.className = "note"; n.textContent = ({ card: "La carte seule, avec sa tranche de 0,33 mm. Regarde-la sous tous les angles, même par-dessous.", fan: "Choisis le nombre de cartes et la carte de chaque emplacement.", row: "Une rangée pour comparer les cartes d'une série.", stack: "La pile montre l'épaisseur réelle : 0,33 mm par carte. Les cartes étalées se règlent avec le compteur.", toploader: "Toploader 3 × 4 pouces en PVC rigide.", semi: "Étui semi-rigide, le format demandé pour un envoi en gradation.", onetouch: "Boîtier une pièce à fermeture aimantée, 73 × 109,5 × 7,9 mm pour une carte standard.", stand: "Cinq supports au choix, pour un boîtier magnétique ou un toploader. Le socle à LED éclaire la carte, même dans l'ambiance « Dans le noir ».", riser: "Deux gradins en acrylique pour six slabs. Chaque slab reçoit sa propre carte.", acryl1: "Bloc en deux plaques d'acrylique serrées par quatre vis inox. La carte est logée dans une réserve.", acryl3: "Bloc pour trois cartes, six vis inox.", frame1: "Cadre caisse avec passe-partout biseauté et verre.", frame3: "Cadre caisse avec trois boîtiers magnétiques sur fond teinté.", slab: "Cotes extérieures mesurées par des tiers sur des boîtiers nus, pas des cotes constructeur. CollectAura, PCA et CCC ne sont pas proposés : leurs cotes ne sont pas vérifiées. Utilise « Sur mesure » dès que tu les as. Les supports suivent ta base de conception : rainure de 10 mm, 90 mm de large, 12° d'inclinaison.", wall9: "Cadre caisse mural pour neuf slabs, sur fond teinté.", led14: "Vitrine à deux rangées de sept slabs, éclairée par deux bandeaux de LED. Essaie l'ambiance « Dans le noir ».", display: "La boîte de boosters vendue en magasin, posée à plat, les boosters couchés en deux piles. Le dessus est prédécoupé : il se relève, se plie en deux et devient le fronton.", binder: "Classeur à anneaux. Le bouton l'ouvre et le referme, la couverture reprend le nom de la série.", booster: "Sachet soudé en volume : gonflé au centre, plissé près des soudures, bords crantés.", blister: "Booster sous coque transparente, sur carton à trou d'accroche.", playmat: "Tapis en néoprène au format tournoi, 24 × 14 pouces. Le premier emplacement est le deck, les suivants sont les cartes en jeu.", tin: "Boîte métal de collection. Le couvercle porte ton visuel ; la boîte contient une pile de cartes.", coin: "Pièce de pile ou face, avec un visuel par côté. Sans visuel, elle porte ton logo et le titre de la série.", storage: "Boîte de rangement en carton avec intercalaires de couleur. La première carte de la rangée est celle de l'emplacement." })[id] || ""; if (n.textContent) el.append(n);
  }
  function mkTabsSync() { const has = $("#mkArt").children.length > 0, slab = isSlabProd(mkProd()[0]); $('#mkTabs [data-mktab="art"]').hidden = !has; $('#mkSetBody [data-mkpane="art"]').hidden = !has; $('#mkTabs [data-mktab="label"]').hidden = !slab; $('#mkSetBody [data-mkpane="label"]').hidden = !slab; mkTab(ui.mkTab || "opt"); }
  function renderMkLights() {
    const el = $("#mkLights"); if (!el) return; el.innerHTML = ""; const st = project.mock.light = project.mock.light || {}; const cur = mkAmb()[0]; const lab = document.createElement("span"); lab.className = "lights__label"; lab.innerHTML = ICO("sun", 1) + "Éclairage"; el.append(lab);
    for (const [id, name, A] of AMBIANCES) { if (id === "uv") { const sep = document.createElement("span"); sep.className = "sep"; el.append(sep); } const b = document.createElement("button"); b.type = "button"; b.dataset.amb = id; b.setAttribute("aria-pressed", String(cur === id)); const i = document.createElement("i"); i.style.setProperty("--lamp", id === "uv" ? "#8a5cff" : id === "dark" ? "#20362a" : `rgb(${A.key.map(v => Math.round(v * 255)).join(",")})`); b.append(i, name); b.addEventListener("click", () => { st.amb = id; st.az = null; st.el = null; renderMkLights(); MK.texDirty = true; MK.dirty = true; autosave(); }); el.append(b); }
    const A = mkAmb()[2]; const num = (v, d) => (v === undefined || v === null ? d : v);
    const set = (id, v, txt) => { $("#" + id).value = v; $("#o-" + id).value = txt; };
    set("mkAz", num(st.az, A.az), Math.round(num(st.az, A.az)) + "°"); set("mkEl", num(st.el, A.el), Math.round(num(st.el, A.el)) + "°"); set("mkPower", Math.round(num(st.power, 1) * 100), Math.round(num(st.power, 1) * 100) + " %"); set("mkShadow", Math.round(num(st.shadow, 1) * 100), Math.round(num(st.shadow, 1) * 100) + " %"); set("mkMirror", Math.round(num(st.mirror, 1) * 100), Math.round(num(st.mirror, 1) * 100) + " %"); set("mkRefl", Math.round(num(st.refl, 1) * 100), Math.round(num(st.refl, 1) * 100) + " %"); set("mkBlur", Math.round(num(st.blur, 0) * 100), Math.round(num(st.blur, 0) * 100) + " %");
  }
  for (const [id, key, k] of [["mkAz", "az", 1], ["mkEl", "el", 1], ["mkPower", "power", 0.01], ["mkShadow", "shadow", 0.01], ["mkMirror", "mirror", 0.01], ["mkRefl", "refl", 0.01], ["mkBlur", "blur", 0.01]]) { $("#" + id).addEventListener("input", e => { const st = project.mock.light = project.mock.light || {}; st[key] = +e.target.value * k; $("#o-" + id).value = k === 1 ? e.target.value + "°" : e.target.value + " %"; MK.texDirty = true; MK.dirty = true; }); $("#" + id).addEventListener("change", () => autosave()); }
  $("#mkLightReset").addEventListener("click", () => { const st = project.mock.light = project.mock.light || {}; st.az = null; st.el = null; st.power = 1; st.shadow = 1; st.mirror = 1; st.refl = 1; st.blur = 0; renderMkLights(); MK.texDirty = true; MK.dirty = true; autosave(); });
  $("#mkLabelFile").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; loadFile(f, im => { const w = Math.min(1600, im.naturalWidth || im.width); const [c, x] = cv(w, Math.max(1, Math.round(w * (im.naturalHeight || im.height) / (im.naturalWidth || im.width)))); x.drawImage(im, 0, 0, c.width, c.height); project.mock.label = c.toDataURL("image/jpeg", 0.92); loadLabel(); autosave(); toast("Étiquette importée"); renderMkFields(); }); });
  $("#mkFloor").addEventListener("change", e => { project.mock.floor = e.target.value; mkMoUi(); mockBuild(false); autosave(); });
  function mkMoUi() { const m = project.mock, on = !!m.motion; $("#mkFloor").value = m.floor || "studio"; $("#mkFloorC").value = m.floorC || "#3b2a5c"; $("#mkFloorCW").hidden = m.floor !== "color"; $("#mkMotion").value = m.motion || ""; for (const [id, k] of [["mkMoSpeed", "moSpeed"], ["mkMoAmp", "moAmp"]]) { const v = Math.round((+m[k] || 1) * 100); $("#" + id).value = v; $("#o-" + id).value = v + " %"; } $("#mkMoSpeed").disabled = $("#mkMoRev").disabled = !on; $("#mkMoAmp").disabled = !MK_OSC[m.motion] && m.motion !== "rise"; $("#mkMoRev").checked = !!m.moRev; }
  $("#mkMotion").addEventListener("change", e => { project.mock.motion = e.target.value; MK.dirty = true; mkMoUi(); autosave(); });
  for (const [id, k] of [["mkMoSpeed", "moSpeed"], ["mkMoAmp", "moAmp"]]) $("#" + id).addEventListener("input", e => { project.mock[k] = e.target.value / 100; MK.dirty = true; mkMoUi(); autosave(); });
  $("#mkMoRev").addEventListener("change", e => { project.mock.moRev = e.target.checked; MK.dirty = true; autosave(); });
  $("#mkFloorC").addEventListener("input", e => { project.mock.floorC = e.target.value; mockBuild(false); autosave(); });
  $("#mkShot").addEventListener("click", () => mockCapture());
  $("#mkReset").addEventListener("click", () => { if (MK.home) { MK.goal = { ...MK.home }; MK.userMoved = false; } });
  $("#mkZoomIn").addEventListener("click", () => { MK.userMoved = true; MK.goal = { ...(MK.goal || MK.view), dist: Math.max(40, (MK.goal || MK.view).dist / 1.3) }; }); $("#mkZoomOut").addEventListener("click", () => { MK.userMoved = true; MK.goal = { ...(MK.goal || MK.view), dist: Math.min(6000, (MK.goal || MK.view).dist * 1.3) }; });
  for (const b of $$("#mkViews [data-mv]")) b.addEventListener("click", () => { if (!MK.home) return; const h = MK.home; const turn = Math.round((MK.view.yaw - h.yaw) / 360) * 360; const base = { ...h, dist: MK.view.dist }; const m = b.dataset.mv; MK.userMoved = true; MK.goal = m === "front" ? { ...base, yaw: turn, pitch: 0 } : m === "side" ? { ...base, yaw: turn - 78, pitch: 4 } : m === "top" ? { ...base, yaw: turn, pitch: 80 } : m === "under" ? { ...base, yaw: turn - 20, pitch: -38 } : m === "back" ? { ...base, yaw: turn + 180, pitch: 4 } : { ...base, yaw: turn + h.yaw, pitch: h.pitch }; });
  $("#mkMore").addEventListener("click", () => { const id = mkProd()[0], o = mkOpts(); if (id === "stack") o.loose = clamp((o.loose === undefined ? 2 : o.loose) + 1, 0, 3); else o.count = clamp((o.count || (id === "fan" ? 5 : 4)) + 1, 2, id === "fan" ? 9 : 7); mockBuild(false); autosave(); });
  $("#mkLess").addEventListener("click", () => { const id = mkProd()[0], o = mkOpts(); if (id === "stack") o.loose = clamp((o.loose === undefined ? 2 : o.loose) - 1, 0, 3); else o.count = clamp((o.count || (id === "fan" ? 5 : 4)) - 1, 2, id === "fan" ? 9 : 7); mockBuild(false); autosave(); });
  const mkFill = fn => { const id = mkProd()[0], n = mkSlotCount(); project.mock.assign[id] = Array.from({ length: n }, (x, i) => fn(i)); MK.texReady.clear(); MK.texDirty = true; MK.dirty = true; if (isSlabProd(id)) mkStatic(); renderMkSlots(); renderMkPicker(); autosave(); };
  $("#mkDiff").addEventListener("click", () => { const pool = mkPool(); mkFill(i => pool[i % pool.length]); });
  $("#mkSame").addEventListener("click", () => { const ref = "c:" + curCard().id; mkFill(() => ref); });
  $("#mkShuffle").addEventListener("click", () => { const a = mkAssign().slice(0, mkSlotCount()); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } mkFill(i => a[i]); });
  (function () {
    const st = $("#mkStage"); const ptr = MK.pointers;
    const pan = (dx, dy) => { const v = MK.view; const cam = MK.r.camera(v, null); const k = v.dist * 2 * Math.tan(13 * Math.PI / 180) / Math.max(1, st.clientHeight); v.tx -= (cam.right[0] * dx - cam.up[0] * dy) * k; v.ty -= (cam.right[1] * dx - cam.up[1] * dy) * k; v.tz -= (cam.right[2] * dx - cam.up[2] * dy) * k; };
    st.addEventListener("contextmenu", e => e.preventDefault());
    st.addEventListener("pointerdown", e => {
      if (!MK.r || e.target.closest(".stage__zoom")) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); st.setPointerCapture(e.pointerId); MK.goal = null; MK.inertia = null; MK.dragV = null; MK.userMoved = true; st.classList.add("grabbing");
      if (ptr.size === 2) { const [a, b] = [...ptr.values()]; MK.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), dist: MK.view.dist, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2 }; MK.drag = null; return; }
      MK.drag = { x: e.clientX, y: e.clientY, mode: (e.shiftKey || e.button === 2 || e.button === 1) ? "pan" : "orbit" };
    });
    st.addEventListener("pointermove", e => {
      if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); const v = MK.view;
      if (MK.pinch && ptr.size === 2) { const [a, b] = [...ptr.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); v.dist = clamp(MK.pinch.dist * MK.pinch.d / Math.max(10, d), 40, 6000); const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; pan(cx - MK.pinch.cx, cy - MK.pinch.cy); MK.pinch.cx = cx; MK.pinch.cy = cy; MK.dirty = true; return; }
      if (!MK.drag) return; const dx = e.clientX - MK.drag.x, dy = e.clientY - MK.drag.y; MK.drag.x = e.clientX; MK.drag.y = e.clientY;
      if (MK.drag.mode === "pan") pan(dx, dy); else { v.yaw -= dx * 0.42; v.pitch = clamp(v.pitch + dy * 0.32, -89, 89); const p = MK.dragV; MK.dragV = { yaw: (p ? p.yaw * 0.5 : 0) - dx * 0.42 * (p ? 0.5 : 1), pitch: (p ? p.pitch * 0.5 : 0) + dy * 0.32 * (p ? 0.5 : 1), t: performance.now() }; }
      MK.dirty = true;
    });
    const end = e => { ptr.delete(e.pointerId); if (ptr.size < 2) MK.pinch = null; if (!ptr.size) { if (MK.drag && MK.drag.mode === "orbit" && MK.dragV && performance.now() - MK.dragV.t < 70 && !reduceMotion) MK.inertia = { yaw: clamp(MK.dragV.yaw, -8, 8), pitch: clamp(MK.dragV.pitch, -6, 6) }; MK.dragV = null; MK.drag = null; st.classList.remove("grabbing"); } };
    st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    st.addEventListener("wheel", e => { if (!MK.r) return; e.preventDefault(); MK.userMoved = true; MK.inertia = null; const g = MK.goal || MK.view; MK.goal = { yaw: MK.view.yaw, pitch: MK.view.pitch, tx: MK.view.tx, ty: MK.view.ty, tz: MK.view.tz, dist: clamp(g.dist * Math.exp(e.deltaY * 0.0014), 40, 6000) }; MK.dirty = true; }, { passive: false });
    st.addEventListener("dblclick", e => { if (e.target.closest(".stage__zoom")) return; if (MK.home) { MK.goal = { ...MK.home }; MK.userMoved = false; } });
    { const cvs = $("#mkCanvas"); cvs.tabIndex = 0;
    cvs.addEventListener("keydown", e => { const v = MK.view; const k = e.key; if (k === "ArrowLeft") v.yaw += 6; else if (k === "ArrowRight") v.yaw -= 6; else if (k === "ArrowUp") v.pitch = clamp(v.pitch + 5, -89, 89); else if (k === "ArrowDown") v.pitch = clamp(v.pitch - 5, -89, 89); else if (k === "+" || k === "=") v.dist = Math.max(40, v.dist / 1.15); else if (k === "-") v.dist = Math.min(6000, v.dist * 1.15); else if (k === "PageDown" || k === "PageUp") { e.preventDefault(); mkStep(k === "PageDown" ? 1 : -1); return; } else return; e.preventDefault(); MK.goal = null; MK.dirty = true; }); }
    if (window.ResizeObserver) new ResizeObserver(() => { MK.dirty = true; }).observe(st);
  })();

  for (const b of $$("#mkTabs [data-mktab]")) b.addEventListener("click", () => mkTab(b.dataset.mktab, true));
  for (const b of $$("#mkMode [data-mkmode]")) b.addEventListener("click", () => mkMode(b.dataset.mkmode));
  $("#mkPrev").addEventListener("click", () => mkStep(-1)); $("#mkNext").addEventListener("click", () => mkStep(1));
  $("#mkSearch").addEventListener("input", e => { ui.mkQ = e.target.value; renderMkProducts(); $("#mkProducts").parentElement.scrollTop = 0; });
  $("#mkSearch").addEventListener("keydown", e => { if (e.key !== "Enter") return; e.preventDefault(); const t = $("#mkProducts .mkt"); if (t && t.dataset.prod !== project.mock.product) mockSet(t.dataset.prod); });
  $("#mkOptReset").addEventListener("click", () => { const pr = mkProd(); project.mock.opts[pr[0]] = {}; delete project.mock.assign[pr[0]]; MK.slotSel = 0; mkAnimInit(false); mockBuild(true); autosave(); toast("Réglages de « " + pr[1] + " » remis comme au départ"); });
  { const tg = $("#mkSideToggle"), pg = $("#page-maquettes"), set = off => { pg.classList.toggle("mk-wide", off); tg.setAttribute("aria-pressed", String(!off)); tg.title = off ? "Afficher le panneau des produits et des réglages" : "Masquer le panneau des produits et des réglages"; tg.setAttribute("aria-label", tg.title); lsSet("layrys-mkside", off ? "off" : "on"); MK.dirty = true; };
    tg.addEventListener("click", () => set(!pg.classList.contains("mk-wide"))); set(lsGet("layrys-mkside") === "off"); }
  mkMode(lsGet("layrys-mkmode") === "set" ? "set" : "prod");

  /* ---- full screen (v67): the Studio, the Maquettes view and the card stage. The browser's full screen when it is granted; when it is refused (an embedded
     page may not have the right) the same element covers the whole window instead. Either way: a visible button, Escape, and F on Studio and Maquettes ---- */
  const FS = { el: null, btn: null, native: false, idle: 0, watch: 0 };
  function fsRefresh() { const go = () => { window.dispatchEvent(new Event("resize")); MK.dirty = true; ui.dirty = true; }; go(); requestAnimationFrame(go); setTimeout(go, 260); }
  function fsPing() { const el = FS.el; if (!el) return; el.classList.remove("fs-idle"); clearTimeout(FS.idle); FS.idle = setTimeout(() => { const a = document.activeElement; if (FS.el && !(a && FS.el.contains(a) && a.matches(":focus-visible"))) FS.el.classList.add("fs-idle"); }, 2800); }
  function fsEnter(el, btn) {
    if (!el) return; if (FS.el) fsLeave(); FS.el = el; FS.btn = btn || null; FS.native = false; el.classList.add("is-fs"); document.documentElement.classList.add("has-fs");
    let x = el.querySelector(":scope > .fsx"); if (!x) { x = document.createElement("button"); x.type = "button"; x.className = "fsx"; x.innerHTML = ICO("shrink", true) + "<span>Quitter le plein écran</span><kbd>Échap</kbd>"; x.addEventListener("click", e => { e.stopPropagation(); fsLeave(); }); for (const ev of ["pointerdown", "dblclick"]) x.addEventListener(ev, e => e.stopPropagation()); el.append(x); }
    x.hidden = false; if (btn) btn.setAttribute("aria-pressed", "true");
    const rq = el.requestFullscreen || el.webkitRequestFullscreen; if (rq) { try { const p = rq.call(el); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    clearInterval(FS.watch); FS.watch = setInterval(() => { if (FS.el && !FS.el.getClientRects().length) fsLeave(); }, 500); fsPing(); fsRefresh();
  }
  function fsLeave() {
    const el = FS.el; if (!el) return; FS.el = null; FS.left = performance.now(); clearTimeout(FS.idle); clearInterval(FS.watch); el.classList.remove("is-fs", "fs-idle"); document.documentElement.classList.remove("has-fs"); const x = el.querySelector(":scope > .fsx"); if (x) x.hidden = true;
    if (document.fullscreenElement || document.webkitFullscreenElement) { const ex = document.exitFullscreen || document.webkitExitFullscreen; try { const p = ex.call(document); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    const btn = FS.btn; FS.btn = null; FS.native = false; if (btn) { btn.setAttribute("aria-pressed", "false"); if (btn.getClientRects().length) btn.focus({ preventScroll: true }); } fsRefresh();
  }
  const fsToggle = (el, btn) => { if (FS.el === el) fsLeave(); else fsEnter(el, btn); };
  for (const ev of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(ev, () => { if (document.fullscreenElement || document.webkitFullscreenElement) { FS.native = true; fsRefresh(); } else if (FS.el && FS.native) fsLeave(); else fsRefresh(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && FS.el) { fsLeave(); return; } if (e.ctrlKey || e.metaKey || e.altKey || (e.key !== "f" && e.key !== "F")) return;
    if (/input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || "")) return;
    if (ui.page === "studio") { e.preventDefault(); fsToggle($("#stPanel"), $("#stFull")); } else if (ui.page === "maquettes") { e.preventDefault(); fsToggle($("#mkStage"), $("#mkFull")); }
  });
  for (const ev of ["pointermove", "pointerdown", "keydown", "focusin", "wheel"]) document.addEventListener(ev, () => { if (FS.el) fsPing(); }, { capture: true, passive: true });
  /* when the pointer or the keyboard was last at work on the mock-ups: the pictures of the tiles and the analysis of the examples wait for a pause */
  for (const ev of ["pointermove", "pointerdown", "keydown", "wheel"]) document.addEventListener(ev, () => { if (ui.page === "maquettes") MK.inputAt = performance.now(); }, { capture: true, passive: true });
  $("#stFull").addEventListener("click", () => fsToggle($("#stPanel"), $("#stFull")));
  $("#mkFull").addEventListener("click", () => fsToggle($("#mkStage"), $("#mkFull")));
  $("#stageFull").addEventListener("click", () => fsToggle($("#bench"), $("#stageFull")));
  window.Layrys.fs = FS; window.Layrys.lab = { MockScenes, Mock3T, Moves: () => Moves, mockGeometry, mockBuild, mkLight, core: () => CORE, get Video() { return Video; } }; /* used by the automatic checks */ 
  /* drawer of the Atelier: illustrations or cards of the set, can be folded to give the card more room */
  function dockTab(t) { ui.dock = t; for (const b of $$("#dockTabs [data-dock]")) b.setAttribute("aria-pressed", String(b.dataset.dock === t)); for (const p of $$("#atelierDock [data-dockpane]")) p.hidden = p.dataset.dockpane !== t; }
  function dockFold(min) { const d = $("#atelierDock"), b = $("#dockToggle"); d.classList.toggle("is-min", min); b.setAttribute("aria-expanded", String(!min)); b.setAttribute("aria-label", min ? "Déplier le tiroir" : "Replier le tiroir"); b.title = min ? "Déplier le tiroir" : "Replier le tiroir"; lsSet("layrys-dock", min ? "min" : "open"); }
  for (const b of $$("#dockTabs [data-dock]")) b.addEventListener("click", () => { if ($("#atelierDock").classList.contains("is-min")) dockFold(false); dockTab(b.dataset.dock); });
  $("#dockToggle").addEventListener("click", () => dockFold(!$("#atelierDock").classList.contains("is-min")));
  { const st = lsGet("layrys-dock"); const d = $("#atelierDock"), b = $("#dockToggle"); const min = st === "min" || (st !== "open" && innerHeight < 1000 && innerWidth > 980); d.classList.toggle("is-min", min); b.setAttribute("aria-expanded", String(!min)); b.setAttribute("aria-label", min ? "Déplier le tiroir" : "Replier le tiroir"); b.title = b.getAttribute("aria-label"); }

  /* ---- booster composition: how often a card comes out, how many copies to print ---- */
  const PULL_DEFAULT = { "Commune": 7, "Peu commune": 3, "Rare": 1.456, "Super rare": 0.33, "Ultra rare": 0.17, "Secrète": 0.03, "Hyper rare": 0.014 };
  function pullState() { const p = project.pack; p.pull = p.pull || {}; p.pull.rates = p.pull.rates || {}; p.pull.displays = p.pull.displays || 100; return p.pull; }
  function renderPull() {
    const el = $("#pullTable"); if (!el) return; const p = project.pack, st = pullState(); const groups = new Map(); for (const c of project.cards) { const r = c.rarity || "Sans rareté"; groups.set(r, (groups.get(r) || 0) + 1); }
    const order = RARITIES.map(r => r[0]), rank = n => (order.indexOf(n) < 0 ? 99 : order.indexOf(n)); const names = [...groups.keys()].sort((a, b) => rank(a) - rank(b));
    if (document.activeElement !== $("#pullCards")) $("#pullCards").value = p.cards; if (document.activeElement !== $("#pullDisplays")) $("#pullDisplays").value = st.displays;
    el.innerHTML = ""; let total = 0, worst = 0; const fr = (v, d = 1) => (+(+v).toFixed(d)).toLocaleString("fr-FR"); const per = renderPull.copies = new Map();
    /* twelve cards in all: as long as its own line has not been typed in, the most common rarity makes up the number */
    const usual = name => st.rates[name] !== undefined ? st.rates[name] : PULL_DEFAULT[name] !== undefined ? PULL_DEFAULT[name] : 1, others = names.slice(1).reduce((a, x) => a + usual(x), 0);
    for (const name of names) {
      const n = groups.get(name); const rate = name === names[0] && st.rates[name] === undefined ? +Math.max(0, p.cards - others).toFixed(3) : usual(name); total += rate;
      const every = rate > 0 ? n / rate : Infinity, copies = rate > 0 ? st.displays * p.packs * rate / n : 0; let H = 0; for (let i = 1; i <= n; i++) H += 1 / i; if (rate > 0) worst = Math.max(worst, every * H); per.set(name, Math.ceil(copies));
      const row = document.createElement("div"); row.className = "pull__row"; const a = document.createElement("div"); const nb = document.createElement("b"); nb.textContent = name; const ns = document.createElement("span"); ns.textContent = `${n} carte${n > 1 ? "s" : ""} dans la série`; a.append(nb, ns);
      const inp = document.createElement("input"); inp.type = "number"; inp.min = "0"; inp.max = "60"; inp.step = "0.01"; inp.value = rate; inp.setAttribute("aria-label", `Cartes ${name} par booster`); inp.addEventListener("change", () => { st.rates[name] = Math.max(0, +inp.value || 0); renderPull(); autosave(); });
      const b = document.createElement("div"); const b1 = document.createElement("b"); b1.textContent = rate > 0 ? (every <= 1 ? "Chaque carte sort dans tous les boosters" : `Une carte précise tous les ${fr(every)} boosters`) : "Absente des boosters"; const b2 = document.createElement("span"); b2.textContent = rate > 0 ? `${Math.ceil(copies).toLocaleString("fr-FR")} exemplaires à imprimer par carte` : "—"; b.append(b1, b2); row.append(a, inp, b); el.append(row);
    }
    const ok = Math.abs(total - p.cards) <= 0.06; const boosters = st.displays * p.packs; const sum = $("#pullSum"); sum.classList.toggle("warn", !ok);
    sum.textContent = `Total : ${fr(total, 2)} cartes par booster` + (ok ? `, conforme aux ${p.cards} prévues.` : ` alors que le booster en contient ${p.cards} : ajuste les lignes.`) + (worst > 0 && isFinite(worst) ? ` Pour réunir toute la série, compte environ ${Math.ceil(worst).toLocaleString("fr-FR")} booster${Math.ceil(worst) > 1 ? "s" : ""}, soit ${fr(worst / p.packs)} display${+(worst / p.packs).toFixed(1) >= 2 ? "s" : ""} (estimation).` : "") + ` Tirage de ${st.displays.toLocaleString("fr-FR")} display${st.displays > 1 ? "s" : ""} de ${p.packs} : ${boosters.toLocaleString("fr-FR")} boosters, ${(boosters * p.cards).toLocaleString("fr-FR")} cartes.`;
  }
  function exportCsv() {
    const esc = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; const rows = [["N°", "Nom", "Rareté", "Exemplaires", "Finition", "Procédés", "Notes"]];
    project.cards.forEach((c, i) => { const l = mainLayer(c); const fin = l && PRESET_BY_ID[l.presetId] ? PRESET_BY_ID[l.presetId].label : ""; const procs = [...new Set(c.front.layers.filter(x => x.visible && PRESET_BY_ID[x.presetId] && x.presetId !== "i-none").map(x => PRESET_BY_ID[x.presetId].label))].join(" + "); rows.push([pad3(i + 1), c.name, c.rarity || "", cardQty(c), fin, procs, c.notes || ""]); });
    saveFile(`layris-${slugify(project.title)}-liste.csv`, new Blob(["﻿" + rows.map(r => r.map(esc).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" })); toast("Liste des cartes exportée");
  }
  $("#pullDisplays").addEventListener("change", e => { pullState().displays = clamp(Math.round(+e.target.value || 1), 1, 100000); renderPull(); autosave(); });
  $("#csvBtn").addEventListener("click", () => exportCsv());
  $("#pullApply").addEventListener("click", () => { renderPull(); const per = renderPull.copies || new Map(); for (const c of project.cards) { const v = per.get(c.rarity || "Sans rareté"); if (v != null) c.qty = Math.min(999999, Math.max(0, Math.round(v))); } renderSeries(false); autosave(); toast("Quantités reportées dans la colonne Exemplaires"); });

  /* ---- boot of the v12 parts ---- */
  setTheme(lsGet("layrys-theme") || "light", true);
  setFont(lsGet("layrys-font") || "", true);
  window.Layrys.renderPull = renderPull; window.Layrys.mock = MK; window.Layrys.mockSet = mockSet; window.Layrys.setTheme = setTheme; window.Layrys.setFont = setFont; window.Layrys.setTab = setTab;

