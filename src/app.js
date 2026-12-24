  /* ================= Application (Layris: print studio for trading cards) ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const round = (v, p = 3) => parseFloat(v.toFixed(p));
  const clamp = (v, min = 0, max = 100) => Math.min(Math.max(v, min), max);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const ICO = (n, s) => `<svg class="ic${s ? " s" : ""}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const FX_KEYS = Object.keys(base);
  const presetFx = p => { const o = {}; for (const k of FX_KEYS) o[k] = p[k]; return o; };
  const MASK_LABEL = { 0: "toute la carte", 1: "intérieur", 2: "bordure", 4: "zone peinte", 5: "clairs", 6: "sombres", 7: "fond", 8: "une couleur", 9: "sujet", 10: "contours", 11: "peu saturé", 12: "couleurs vives", 13: "motif" };
  const KIND_LABEL = { image: "Image", text: "Texte", frame: "Cadre", bg: "Fond", badge: "Badge", back: "Dos" };
  const CORE_COLORS = { "black core": "#26262b", "blue core": "#2a3a7a", "white core": "#eceae4" };
  const NUANCIER = [["pick", "Sélection"], ["holo", "Holo"], ["foil", "Métaux"], ["varnish", "Vernis"], ["emboss", "Textures"], ["ink", "Encres"], ["combo", "Combinaisons"]];
  const PICKS = ["h-rainbow", "f-gold", "h-etched", "v-3d", "e-image", "i-silver", "h-mosaic", "h-starfoil", "h-shatter", "h-lava", "i-uv", "i-glow"];
  const RECIPES = [
    ["Traits dorés", "Dorure à chaud sur les contours du dessin", { preset: "f-gold", mask: 10, thr: 0.4 }],
    ["Traits argentés", "Dorure argent sur les contours", { preset: "f-silver", mask: 10, thr: 0.4 }],
    ["Bordure dorée", "Dorure sur la bordure, illustration intacte", { preset: "f-gold", mask: 2 }],
    ["Holo sur l'illustration", "Film holographique à l'intérieur, bordure intacte", { preset: "h-rainbow", mask: 1 }],
    ["Fond holo + traits dorés", "Holo cosmos sur le fond, dorure sur les contours", { preset: "h-cosmic", mask: 7, accent: [0, 10] }],
    ["Fond gravé, sujet mat", "Holo gravé lignes derrière le personnage", { preset: "h-etched", mask: 7 }],
    ["Sujet holo, fond mat", "Holo arc-en-ciel sur le personnage seulement", { preset: "h-rainbow", mask: 9 }],
    ["Vernis 3D sur le sujet", "Vernis UV épais sur le personnage", { preset: "v-3d", mask: 9 }],
    ["Traits embossés", "Microgravure des contours", { preset: "e-contours", mask: 10, thr: 0.4 }],
    ["Encre or sur les clairs", "Encre métallique or dans les zones claires", { preset: "i-gold", mask: 5 }],
    ["Dorure sur les couleurs vives", "Dorure or sur les couleurs saturées", { preset: "f-gold", mask: 12 }],
    ["Bordure argent + holo", "Holo arc-en-ciel à l'intérieur, argent sur la bordure", { preset: "h-rainbow", mask: 1, accent: [1, 2] }],
  ];
  const LIGHTS = [
    ["studio", "Lumière studio", "suit le curseur", { kind: "follow", warm: 0, z: 1 }],
    ["soft", "Studio diffus", "suit le curseur, large", { kind: "follow", warm: 0, z: 1.7 }],
    ["spot", "Spot serré", "suit le curseur, dur", { kind: "follow", warm: 0, z: 0.55 }],
    ["warm", "Soleil chaud", "suit le curseur", { kind: "follow", warm: 0.7, z: 1.1 }],
    ["cold", "Néon froid", "suit le curseur", { kind: "follow", warm: -0.7, z: 1 }],
    ["manual", "Lampe réglable", "position, hauteur, intensité et température au choix", { kind: "fixed", manual: 1, x: 30, y: 22, warm: 0, z: 1 }],
    ["topleft", "Fixe · haut gauche", "", { kind: "fixed", x: 28, y: 22, warm: 0, z: 1 }],
    ["topright", "Fixe · haut droite", "", { kind: "fixed", x: 72, y: 22, warm: 0, z: 1 }],
    ["zenith", "Fixe · zénith", "au-dessus", { kind: "fixed", x: 50, y: 4, warm: 0.1, z: 0.9 }],
    ["grazeL", "Rasante à gauche", "", { kind: "fixed", x: 2, y: 50, warm: 0, z: 0.45 }],
    ["grazeR", "Rasante à droite", "", { kind: "fixed", x: 98, y: 50, warm: 0, z: 0.45 }],
    ["vitrine", "Vitrine", "haute, douce, chaude", { kind: "fixed", x: 50, y: 10, warm: 0.35, z: 1.6 }],
    ["orbit", "Animée · orbite", "balayage lent", { kind: "anim", fn: t => [50 + Math.sin(t) * 42, 50 + Math.cos(t * 0.9) * 38], warm: 0, z: 1 }],
    ["sweep", "Animée · balayage horizontal", "", { kind: "anim", fn: t => [50 + Math.sin(t * 1.3) * 48, 42], warm: 0, z: 1 }],
    ["vsweep", "Animée · balayage vertical", "", { kind: "anim", fn: t => [46, 50 + Math.sin(t * 1.3) * 46], warm: 0, z: 1 }],
    ["candle", "Bougie", "vacillante, chaude", { kind: "anim", fn: t => [62 + Math.sin(t * 7) * 3 + Math.sin(t * 3.1) * 4, 72 + Math.cos(t * 5) * 3], warm: 0.9, z: 0.7 }],
    ["uv", "Lampe UV", "révèle les encres UV et fluo", { kind: "fixed", x: 50, y: 34, warm: -0.25, z: 1.4, env: 1 }],
    ["dark", "Dans le noir", "révèle les encres phosphorescentes", { kind: "fixed", x: 50, y: 40, warm: 0, z: 1.3, env: 2 }],
  ];
  /* the adjustable lamp: where it stands over the card (percent), its height, its power and its warmth */
  const ML = Object.assign({ x: 30, y: 22, z: 1, warm: 0, power: 1, soft: 0.2 }, (() => { try { return JSON.parse(localStorage.getItem("layrys-lamp") || "{}"); } catch (e) { return {}; } })());
  const lightDef = () => { const d = (LIGHTS.find(l => l[0] === ui.light) || LIGHTS[0])[3]; const o = { ...d, z: (d.z || 1) * ML.z, warm: Math.max(-1, Math.min(1, (d.warm || 0) + ML.warm)), power: ML.power, soft: ML.soft }; if (d.manual) { o.x = ML.x; o.y = ML.y; } return o; };
  const ANGLES = [["De face", 0, 0], ["Inclinée à gauche", -16, 4], ["Inclinée à droite", 16, 4], ["Vue plongeante", 0, 14], ["Vue rasante", 24, -10]];

  const project = {
    formatId: "tcg", custom: { w: 63, h: 88, r: 3 },
    front: { id: "front", layers: [], stock: "#f6f3ec", coat: 0.6 }, back: { id: "back", layers: [], stock: "#f6f3ec", coat: 0.6 },
    edge: "", coatKind: "gloss", coat: 60, grain: 50, grainV: 60, grainT: 0, grainTV: 0, grainFront: true, grainBack: true,
    print: { bleed: 3, safe: 3, dpi: 300, core: "black core" },
    protect: { mode: "none", sleeveFinish: "clear", sleeveTint: "transparent", grade: "10", mention: "GEM MINT", title: "2026 LAYRIS", binderColor: "#1c1f29" },
    pack: { kind: "booster", title: "SÉRIE 01", sub: "BOOSTER", packs: 24, cards: PACK_CARDS, boxColor: "#1b1d2a", finish: "h-oil", boosterW: 67, boosterH: 117, crimp: 10, fin: 12 },
    dieline: { kind: "card", boxW: 140, boxH: 123, boxD: 55, showArt: true },
    backStyle: { style: "official", c1: "#1c2f6b", c2: "#e8b44a", text: "", v: 2, ...BACK_OPT },
    support: "booster", variants: { booster: "metal", display: "24", sleeve: "clair", onetouch: "cristal", single: "sombre", fan: "3", stack: "blanc", frame: "noir", table: "bois" },
  };
  /* a project is a series of cards; project.front and project.back always point at the active card */
  project.title = "Ma série"; project.impose = { sheet: "A3", what: "serie", copies: 1, back: true };
  project.mock = { product: "acryl1", opts: {}, assign: {}, floor: "studio", auto: false, light: {}, label: "" }; project.hiddenArts = [];
  project.cards = [{ id: uid(), name: "Carte 1", front: project.front, back: project.back, thumb: "", pre: null }]; project.cardIndex = 0;
  const curCard = () => project.cards[project.cardIndex] || project.cards[0];
  /* the white reflections of the project: shape, force (%), width (%), sharpness (%), lean (degrees), place (% of the half card), how much they follow the card (%), where they show, and the lamp's own halo (%) */
  /* off until they are asked for. v tells a choice made since then: v74 showed them on every card, strongly, and saved that without being asked */
  const GLARE_DEF = { v: 2, on: false, kind: 1, k: 35, w: 100, sharp: 90, ang: 20, x: 40, y: 0, move: 100, zone: 0, halo: 100 };
  const GLARE_LIM = { kind: [1, 6], k: [5, 100], w: [30, 250], sharp: [0, 100], ang: [-90, 90], x: [-120, 120], y: [-120, 120], move: [0, 200], zone: [0, 2], halo: [0, 250] };
  function glareSet(v) { const g = { ...GLARE_DEF }; if (v && typeof v === "object") for (const k in GLARE_LIM) if (isFinite(v[k]) && v[k] !== null) g[k] = Math.min(GLARE_LIM[k][1], Math.max(GLARE_LIM[k][0], +v[k])); if (v && v.v === 2) g.on = v.on === true; else if (g.k === 88) g.k = GLARE_DEF.k; project.glare = g; }
  function glareLast() { try { return JSON.parse(localStorage.getItem("layrys-glare") || "null"); } catch (e) { return null; } }
  glareSet(glareLast()); project.glare.on = false; /* a new project takes up the last settings, never the reflections themselves */
  /* the same, as the renderer reads it */
  function glareO(show = true) { const g = project.glare, u = 1 - g.sharp / 100; return { k: show && g.on ? g.k / 100 : 0, kind: g.kind, ang: -g.ang * Math.PI / 180, w: g.w / 100, blur: 0.0004 + 0.075 * u * u, x: g.x / 100, y: g.y / 100, move: g.move / 100, zone: g.zone, halo: g.halo / 100 }; }
  const allDocs = () => project.cards.flatMap(c => [c.front, c.back]);
  const params = new URLSearchParams(location.search);
  const ui = { resScale: 1, lowDrawn: false, page: "atelier", face: "front", cat: "pick", seeAll: false, fmtGroup: "all", view: 0, selDoc: "front", selId: null, zoom: 1, panX: 0, panY: 0, panMode: false, space: false, picking: 0, brush: false, brushErase: false, brushSize: 8, light: "studio", angle: 0, tilt: 16, intensity: 1, seed: Math.random() * 10, flipping: 0, baseScale: 1, quality: (window.devicePixelRatio || 1) > 1.25 ? 1 : 1.5, /* a dense screen is already sharp: no oversampling there */ perf: "auto", autoLow: false, low: false, rev: 0, marks: false, drag: null, packDirty: false, compare: false, cmpWith: "art", proof: false, busy: false };

  /* ui.dirty asks the stage for one more picture. ui.rev counts those requests: the views that copy the card (split view, Studio at rest) compare it instead of redrawing on a timer */
  { let d = true; Object.defineProperty(ui, "dirty", { get: () => d, set: v => { d = !!v; if (v) ui.rev++; } }); }
  const fmt = () => FORMATS.find(f => f.id === project.formatId) || FORMATS[0];
  const fmtDims = () => project.formatId === "custom" ? project.custom : fmt();
  const aspect = () => { const d = fmtDims(); return d.w / d.h; };
  /* does the front of the card carry an illustration? */
  const cardHasArt = c => !!(c || curCard()) && (c || curCard()).front.layers.some(l => l.kind === "image");
  const EMPTY_TXT = { atelier: "Ta carte n'a pas encore d'illustration : il n'y a rien sur quoi poser une finition.", creation: "Ta carte n'a pas encore d'illustration. Le cadre et les textes se posent par-dessus.", plans: "Ta carte n'a pas encore d'illustration : les fichiers d'impression seraient vides.", maquettes: "Ta carte n'a pas encore d'illustration : les maquettes montrent une carte blanche.", studio: "Ta carte n'a pas encore d'illustration : le Studio filme une carte blanche." };
  /* drawn without the graphics card: said once, on the home, with the way out for this browser */
  function softSync() {
    const n = $("#softNote"); if (!n) return; let seen = false; try { seen = localStorage.getItem("layrys-soft-seen") === "1"; } catch (e) {} n.hidden = !ui.soft || seen || ui.page !== "accueil"; if (n.hidden) return; const ua = navigator.userAgent;
    $("#softNoteT").textContent = "Ton navigateur n'utilise pas ta carte graphique : les reflets et la 3D seront lents. " + (/Firefox\//.test(ua) ? "Dans Firefox : Paramètres, Général, Performances, coche l'accélération matérielle, puis relance le navigateur." : /Chrome\//.test(ua) ? "Dans les paramètres du navigateur, rubrique Système, active l'accélération graphique, puis relance le navigateur." : "Active l'accélération graphique dans ses réglages, puis relance-le.");
  }
  { const b = $("#softNoteOk"); if (b) b.addEventListener("click", () => { try { localStorage.setItem("layrys-soft-seen", "1"); } catch (e) {} ui.soft && ($("#softNote").hidden = true); }); }
  function emptySync() { softSync(); const n = $("#emptyNote"); if (!n) return; const t = EMPTY_TXT[ui.page], show = !!t && !cardHasArt(); n.hidden = !show; if (show) { $("#emptyNoteT").textContent = t; $("#emptyNoteGo").hidden = ui.page === "image"; $("#emptyNoteImp").hidden = ui.page !== "image"; } }
  const curDoc = () => (ui.face === "back" ? project.back : project.front);
  const selDoc = () => project[ui.selDoc];
  const sel = () => selDoc().layers.find(l => l.id === ui.selId) || null;

  /* ---- GL contexts ---- */
  const canvas = $("#gl"), canvasBack = $("#glBack"), card = $("#card"), tiltEl = $("#tiltIn"), bench = $("#bench"), stagewrap = $("#stagewrap"), protect = $("#protect"), flipEl = $("#flip"), stagePanel = $("#stagePanel");
  $("#atelierStageHost").append(stagePanel);
  let R = null, RB = null, T = null, PK = null;
  try { R = makeGL(canvas); } catch (e) { console.error(e); }
  if (!R) { const d = document.createElement("div"); d.className = "nogl"; d.textContent = "WebGL n'est pas disponible dans ce navigateur. Le studio a besoin de WebGL pour le rendu."; bench.append(d); }
  const thumbCanvas = document.createElement("canvas"); try { T = R ? makeGL(thumbCanvas) : null; } catch (e) { T = null; }
  function ensureBack() { if (!RB && R) { try { RB = makeGL(canvasBack); } catch (e) { RB = null; } } return RB; }
  if (CORE && new URLSearchParams(location.search).get("soft") === "0") CORE.soft = false; /* for the tests: behave as if a graphics card were there */ ui.soft = !!(CORE && CORE.soft);
  if (CORE) CORE.onback.push(() => { fxThumbCache.clear(); ui.dirty = true; try { MK.texReady.clear(); MK.texDirty = true; } catch (e) {} });

  /* ---- layers ---- */
  function newLayer(kind, name) {
    return { id: uid(), kind, name, src: null, w: 1, h: 1, analysis: null, version: 0, maskImg: null, maskVersion: 0, depthImg: null, depthVersion: 0, reliefImg: null, reliefVersion: 0,
      x: 0.5, y: 0.5, scale: 1, rot: 0, opacity: 1, blend: "normal", visible: true, adj: { bri: 0, con: 0, sat: 0, temp: 0, sharp: 0.7, fx: 1, fy: 1 }, fx: { ...base }, picks: [], pickTol: 0.22, win: [0.06, 0.06, 0.06, 0.06], presetId: "i-none",
      text: { text: "TITRE", font: "Unbounded", weight: "700", size: 8, spacing: 2, color: "#ffffff", stroke: "#000000", strokeW: 0, align: "center", upper: true, shadow: true },
      frame: { style: "thin", color: "#e8b44a", panel: "#101218", width: 3, panelA: 0.7 },
      bg: { type: "linear", c1: "#1a1446", c2: "#c9522f", angle: 90 },
      badge: { shape: "circle", text: "SR", color: "#e8b44a", textColor: "#1a1200" } };
  }
  /* the image analysis only depends on the source and the blur: share it between layers and cards */
  const analysisCache = new WeakMap();
  /* the subject belongs to the illustration: corrected once, it serves every layer and every card that shows this picture */
  const subjBySrc = new WeakMap(); let subjSeq = 0;
  /* A picture is shown as soon as it is chosen; its analysis (contours, subject, relief: a second of work or more on a modest machine) is done by a worker, beside the page.
     Until it lands the layer holds a placeholder: a flat relief, no contour, no subject, or what is already known of the same picture. The picture is there and its finish
     "develops" a moment later. The placeholder then becomes the analysis, in place: whoever holds it has the result.
     Nothing is analysed before something shows it: opening a series of twenty cards analyses the one on the bench. a.idle = not asked for yet.
     AN.jobs is a stack, the picture asked for last is prepared first. Without a worker the same work runs in the page, in short steps between two frames. */
  const AN = { jobs: [], timer: 0, gest: 0, w: null, st: 0, cur: null, n: 0, ids: new WeakMap(), idn: 0, errs: 0, base: new WeakMap() }, genSrc = new WeakSet(); let anFlat = null;
  const anBusy = () => AN.jobs.length > 0;
  function anDocs() { const out = [project.front, project.back]; for (const c of project.cards) out.push(c.front, c.back); try { const H = homeSt(); if (H.demo) out.push(H.demo.doc); } catch (e) {} try { for (const d of MK.demo.values()) if (d.card) out.push(d.card.front, d.card.back); if (MK.packDoc) out.push(MK.packDoc); } catch (e) {} return out.filter(d => d && d.layers); }
  function analysisFor(src, blur, lite, now) {
    let m = analysisCache.get(src); if (!m) { m = new Map(); analysisCache.set(src, m); } const sb = subjBySrc.get(src), k = (lite ? "L" : "") + String(blur) + (sb ? ":" + sb._sid : ""); let a = m.get(k);
    if (a) { if (a.pending && now) anFinish(a); return a; } if (m.size > 7) m.delete(m.keys().next().value);
    if (!anFlat) { const mk = col => { const [c, x] = cv(2, 2); x.fillStyle = col; x.fillRect(0, 0, 2, 2); return c; }; anFlat = [mk("rgb(128,0,128)"), mk("rgb(0,128,0)")]; }
    /* another blur of a picture already analysed: what is on screen stays until the new one is ready */
    let near = null; for (const o of m.values()) if (!o.pending) near = o; const [w, h] = near ? [near.w, near.h] : anSize(src, lite);
    a = { canvas: near ? near.canvas : anFlat[0], canvas2: near ? near.canvas2 : anFlat[1], w, h, data: near ? near.data : null, hasAlpha: !!(near && near.hasAlpha), pending: true, idle: true, rev: 0, cbs: [], job: { src, blur, lite: !!lite, sb, key: k, t: 0, wait: 0, gen: null, make: () => { paint(src); return analyzeG(src, blur, sb, lite); } } };
    a.job.a = a; m.set(k, a); if (now) anFinish(a); return a;
  }
  /* asks for an analysis: the first time a layer is really drawn, or when a page needs it */
  function anWant(a) { if (!a || !a.idle) return; a.idle = false; AN.jobs.push(a.job); anPump(); }
  function anGone(job) { /* a generated picture (text, frame, back) replaced before its turn came: nobody shows it any more */
    if (!genSrc.has(job.src) || anDocs().some(d => d.layers.some(l => l.src === job.src))) return false; anDrop(job); job.a.dead = true; const m = analysisCache.get(job.src); if (m && m.get(job.key) === job.a) m.delete(job.key); return true; }
  const anDrop = job => { const i = AN.jobs.indexOf(job); if (i >= 0) AN.jobs.splice(i, 1); };
  /* the worker: started with the first picture. -1 once it is known that this browser, or the page that hosts the app, refuses it */
  function anWorker() {
    if (AN.st) return AN.st; if (typeof Worker !== "function" || typeof OffscreenCanvas !== "function" || !canBitmap || /[?&]worker=0/.test(location.search)) return AN.st = -1;
    try { const w = AN.w = new Worker(URL.createObjectURL(new Blob([workerText()], { type: "text/javascript" }))); AN.st = 1; const t = setTimeout(() => { if (AN.st === 1) anNoWorker("sans réponse"); }, 4000);
      w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); clearTimeout(t); anNoWorker(e && e.message); }; w.onmessage = e => { const q = e.data; if (q.k === "hi") { clearTimeout(t); if (AN.st === 1) AN.st = 2; anPump(); return; } anBack(q); };
    } catch (e) { AN.st = -1; } return AN.st;
  }
  function anNoWorker(why) { AN.st = -1; try { AN.w.terminate(); } catch (e) {} AN.w = null; AN.cur = null; console.info("Layris : analyse des images dans la page (" + (why || "worker refusé") + ")"); anKick(); }
  function anPump() {
    if (!AN.jobs.length) return; const st = anWorker(); if (st === -1) return anKick(); if (st === 1 || AN.cur) return;
    let job = null; for (let i = AN.jobs.length - 1; i >= 0; i--) if (!AN.jobs[i].here) { job = AN.jobs[i]; break; } if (!job) return; if (anGone(job)) return anPump(); anSend(job);
  }
  const anId = o => { let i = AN.ids.get(o); if (!i) { i = ++AN.idn; AN.ids.set(o, i); } return i; };
  const anBaseKey = job => (job.lite ? "L" : "") + (job.sb ? job.sb._sid : "");
  async function anSend(job) {
    AN.cur = job; job.n = ++AN.n; job.t0 = performance.now(); try { paint(job.src); const s = job.src, B = AN.base.get(s), tr = [], q = { k: "an", n: job.n, id: anId(s), sid: job.sb ? job.sb._sid : 0, sw: s.naturalWidth || s.width, sh: s.naturalHeight || s.height, blur: job.blur, lite: job.lite, first: !(B && B.has(anBaseKey(job))) };
      q.blob = blobOf(s); if (!q.blob) { q.bmp = await createImageBitmap(s); tr.push(q.bmp); } if (job.sb) { q.sub = await createImageBitmap(job.sb); tr.push(q.sub); } if (AN.st !== 2) return; AN.w.postMessage(q, tr);
    } catch (e) { AN.cur = null; job.here = true; anKick(); anPump(); }
  }
  function anBack(q) {
    const job = AN.cur; if (!job || job.n !== q.n) return; AN.cur = null;
    if (q.k === "err") { console.warn("Layris : analyse", q.m); if (++AN.errs > 3) return anNoWorker(q.m); if (job.a.pending) { job.here = true; anKick(); } return anPump(); }
    const bk = anBaseKey(job); let B = AN.base.get(job.src); if (!B) { B = new Map(); AN.base.set(job.src, B); } if (q.c2) B.set(bk, { canvas2: q.c2, data: q.data }); const b = B.get(bk);
    if (job.a.pending && b) { job.t = q.ms; anDrop(job); anLand(job, { canvas: q.c1, canvas2: b.canvas2, data: b.data, w: q.w, h: q.h, hasAlpha: q.hasAlpha }); } anPump();
  }
  /* the same work in the page, a few hundredths of a second at a time */
  function anKick() { if (!AN.timer && AN.jobs.some(j => AN.st === -1 || j.here)) AN.timer = setTimeout(anStep, 0); }
  function anStep() {
    AN.timer = 0; let job = null; for (let i = AN.jobs.length - 1; i >= 0; i--) if (AN.st === -1 || AN.jobs[i].here) { job = AN.jobs[i]; break; } if (!job) return;
    /* a gesture in progress keeps its frames: the analysis waits for a pause of the pointer or the keyboard, a little over a second at most */
    if (performance.now() - AN.gest < 140 && job.wait < 1300) { job.wait += 90; AN.timer = setTimeout(anStep, 90); return; }
    if (!job.seen) { job.seen = true; if (anGone(job)) return anKick(); }
    const t0 = performance.now(); let r; try { if (!job.gen) job.gen = job.make(); do { const t1 = performance.now(); r = job.gen.next(); const dt = performance.now() - t1, k = r.done ? "end" : (typeof r.value === "number" ? r.value : 0); /* the longest run of each step, read by tools/perf.js */ const st = ui.anSteps || (ui.anSteps = {}); if (!(st[k] >= dt)) st[k] = dt; } while (!r.done && performance.now() - t0 < 8); } catch (e) { console.error(e); anDrop(job); anKick(); return; }
    job.t += performance.now() - t0; ui.anStep = Math.max(ui.anStep || 0, performance.now() - t0); if (r.done) { anDrop(job); anLand(job, r.value); } anKick();
  }
  function anLand(job, res) {
    const a = job.a, cbs = a.cbs || []; Object.assign(a, res); a.pending = a.idle = false; a.rev = 1; a.cbs = null; ui.anMs = job.t; ui.anMax = Math.max(ui.anMax || 0, job.t); /* read by tools/perf.js */
    const seen = new Set(); for (const d of anDocs()) for (const l of d.layers) if (l.analysis === a && !seen.has(l)) { seen.add(l); l.version++; }
    for (const c of project.cards) if (c.front.layers.some(l => l.analysis === a)) c.pre = null;
    try { if (seen.size) stackSoon(); } catch (e) {} try { MK.texReady.clear(); MK.texDirty = true; MK.dirty = true; } catch (e) {} if (ui.page === "plans") plansSoon();
    for (const f of cbs) { try { f(); } catch (e) { console.error(e); } } ui.dirty = true;
  }
  /* can this card be drawn at once? What is missing (analysis, pictures, programs) is asked for and arrives beside the page */
  function docReady(doc, o = { view: 0 }) { if (!CORE) return true; let ok = true; for (const l of shownLayers([doc])) { paint(l.src); if (l.analysis && l.analysis.pending) { anWant(l.analysis); ok = false; } } if (!CORE.warm(doc, o)) ok = false; if (!CORE.pictures(doc, o)) ok = false; return ok; }
  const plansReady = () => { const a = docReady(project.front), b = docReady(project.back); return a && b; };
  let plansT = 0; function plansSoon() { clearTimeout(plansT); plansT = setTimeout(() => { if (ui.page !== "plans") return; if (!plansReady()) return plansSoon(); renderDieline(); renderPreflight(); renderPrintPanel(); }, 60); }
  function picOn(el, src, w = 240, h = 336) { const set = u => { if (u) el.style.backgroundImage = `url(${u})`; }; set(smallPic(src, w, h, set)); return el; }
  /* the result now, in the page: for the few places that cannot wait */
  function anFinish(a) { const job = a.job; if (!a.pending || !job) return; anDrop(job); const t0 = performance.now(); if (!job.gen) job.gen = job.make(); let r; do { r = job.gen.next(); } while (!r.done); job.t += performance.now() - t0; anLand(job, r.value); }
  function anFlush() { let n = 0; while (AN.jobs.length && n++ < 200) anFinish(AN.jobs[AN.jobs.length - 1].a); }
  function anWhen(a, f) { if (a && a.pending && !a.dead && a.cbs) { a.cbs.push(f); anWant(a); } else f(); }
  const shownLayers = docs => { const out = []; for (const d of docs) if (d && d.layers) for (const l of d.layers) if (l.visible && l.src) out.push(l); return out; };
  /* everything these cards need, analysed and decoded, before a file is made from them */
  async function anReady(docs) { for (const l of shownLayers(docs)) { paint(l.src); if (l.src.tagName === "IMG" && l.src.decode) await l.src.decode().catch(() => {}); if (l.analysis && l.analysis.pending) await new Promise(res => anWhen(l.analysis, res)); } }
  if (CORE) { CORE.need = l => { if (l.src && l.src._make) paint(l.src); if (l.analysis && l.analysis.idle) anWant(l.analysis); }; CORE.onpic.push(() => { ui.dirty = true; }); }

  /* ---- small pictures drawn by the card renderer (cards, layers) ----
     They are made one at a time, when nothing moves, and encoded by the browser beside the page. The picture on screen stays until the new one is there. */
  const MINI = { q: [], t: 0, on: false };
  function miniAsk(j) { if (!T) return; const i = MINI.q.findIndex(o => o.key === j.key); if (i >= 0) { MINI.q[i] = j; } else if (j.first) MINI.q.unshift(j); else MINI.q.push(j); miniLater(20); }
  function miniLater(ms) { if (!MINI.t && !MINI.on) MINI.t = setTimeout(miniStep, ms); }
  async function miniStep() {
    MINI.t = 0; const j = MINI.q[0]; if (!j) return; if (document.hidden || ui.busy || interacting || performance.now() - AN.gest < 120 || (ui.page === "maquettes" && MK.animating) || (ui.page === "studio" && ST.playing)) return miniLater(160);
    const doc = j.doc(); if (!doc) { MINI.q.shift(); return miniLater(0); }
    let wait = false; for (const l of doc.layers) if (l.visible && l.src && l.analysis && l.analysis.pending) { anWant(l.analysis); wait = true; } if (wait || (j.wait && j.wait())) { MINI.q.push(MINI.q.shift()); return miniLater(90); }
    const a = j.a || aspect(); thumbCanvas.width = j.w; thumbCanvas.height = Math.round(j.w / a); let ok = false; try { ok = T.renderDoc(doc, { pointer: [0.35, 0.3], tilt: [0, 0], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 0, ...j.o, async: true, lazy: "mini" }) !== false; } catch (e) { console.error(e); MINI.q.shift(); return miniLater(30); }
    if (!ok) { j.tries = (j.tries || 0) + 1; return miniLater(j.tries > 40 ? 200 : 16); }
    MINI.on = true; MINI.q.splice(MINI.q.indexOf(j), 1); const u = await canvasPic(thumbCanvas, 0.88); MINI.on = false; try { if (u) j.done(u); } catch (e) { console.error(e); } miniLater(12);
  }
  /* The picture of a card. c.thumb is what lists and tiles show; c.stale says that the card has changed since. thumbAsk(c) has it made again, thumbLand puts it wherever this card is shown */
  const stale = c => { c.stale = true; c.pre = null; };
  function thumbAsk(c, first) { if (!c || !T || (c.thumb && !c.stale) || !cardHasArt(c)) return; const rev = c.srev = (c.srev || 0) + 1; miniAsk({ key: "card:" + c.id, first, w: 420, doc: () => { if (!project.cards.includes(c)) return null; c.stale = false; return c.front; }, wait: () => c.front.layers.some(l => l.kind === "image" && l.visible && !l.src), done: u => { if (rev === c.srev || !c.thumb) c.thumb = u; thumbLand(c); } }); }
  const thumbCss = c => { if (!c || !cardHasArt(c)) return ""; if (c.thumb) return `url(${c.thumb})`; let l = null; for (const x of c.front.layers) if (x.kind === "image" && x.src && x.visible) { l = x; break; } /* not drawn yet: the illustration as it is, rather than an empty frame */ const u = l ? smallPic(l.src, 240, 336, () => { if (!c.thumb) thumbLand(c); }) : ""; return u ? `url(${u})` : ""; };
  /* marks an element as showing this card, and has the picture made if need be */
  function thumbOn(el, c) { el.dataset.th = c.id; el.style.backgroundImage = thumbCss(c); thumbAsk(c); return el; }
  function thumbLand(c) { for (const el of $$(`[data-th="${c.id}"]`)) el.style.backgroundImage = thumbCss(c); if (ui.page === "format" && c === curCard()) fmtViz(); if (c.thumb) autosaveLight(); }
  document.addEventListener("pointermove", e => { AN.px = e.clientX; AN.py = e.clientY; }, { capture: true, passive: true });
  for (const ev of ["pointerdown", "wheel", "keydown"]) document.addEventListener(ev, () => { AN.gest = performance.now(); }, { capture: true, passive: true });
  function setSubject(src, img) { if (!src) return; if (img) { img._sid = ++subjSeq; subjBySrc.set(src, img); } else subjBySrc.delete(src); const docs = new Set([project.front, project.back]); for (const c of project.cards) { for (const d of [c.front, c.back]) if (d && d.layers) { docs.add(d); if (d.layers.some(l => l.src === src)) stale(c); } } for (const d of docs) if (d && d.layers) for (const l of d.layers) if (l.kind === "image" && l.src === src) { l.analysis = analysisFor(src, l.fx.blur, l.lite); l.version++; } ui.dirty = true; }
  function setSrc(layer, src, lite) { layer.src = src; layer.lite = !!lite; layer.w = src.naturalWidth || src.width; layer.h = src.naturalHeight || src.height; layer.analysis = analysisFor(src, layer.fx.blur, layer.lite); layer.version++; }
  /* very light print grain: a small tile of dots, black or white at a hundredth of their strength, laid over the sheet. Nothing is read back */
  let grainTile = null; function printGrain(c) { try { if (!grainTile) { grainTile = document.createElement("canvas"); grainTile.width = grainTile.height = 251; const g = grainTile.getContext("2d"), im = g.createImageData(251, 251), d = im.data; let s = 1234567; for (let i = 0; i < d.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const k = (((s >> 16) & 255) / 255 - 0.5) * 2; d[i] = d[i + 1] = d[i + 2] = k > 0 ? 255 : 0; d[i + 3] = Math.abs(k) * 9; } g.putImageData(im, 0, 0); } const x = c.getContext("2d"); x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = x.createPattern(grainTile, "repeat"); x.fillRect(0, 0, c.width, c.height); x.restore(); } catch (e) {} return c; }
  function printGrain(c) { try { const x = c.getContext("2d"), im = x.getImageData(0, 0, c.width, c.height), d = im.data; let s = 1234567; for (let i = 0; i < d.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const k = (((s >> 16) & 255) / 255 - 0.5) * 10; d[i] += k; d[i + 1] += k; d[i + 2] += k; } x.putImageData(im, 0, 0); } catch (e) {} return c; }
  /* A generated layer (card back, text, frame, background, badge) is the same picture whenever its parameters are the same. It is built and analysed once, then shared:
     the eight backs of an eight-card series are one picture, not eight, and asking for it again (a project opening does so three times) costs nothing.
     Analysing a picture is heavy (several blurs, contours, subject), so this is what kept a saved series frozen for many seconds when the app opened. */
  const genCache = new Map(); let genEpoch = 0;
  function setGen(layer, key, make) {
    key += "|" + aspect().toFixed(4); let c = genCache.get(key);
    if (c) { genCache.delete(key); genCache.set(key, c); } else { c = sheetLater(make, DOC_W, Math.round(DOC_W / aspect())); genSrc.add(c); genCache.set(key, c); if (genCache.size > 48) genCache.delete(genCache.keys().next().value); }
    if (layer.src === c && layer.analysis && !layer.analysis.dead) return; setSrc(layer, c);
  }
  function regen(layer) {
    const ca = aspect(), J = JSON.stringify;
    if (layer.kind === "text") { const t = { ...layer.text, text: resolveTokens(layer.text.text, layer) }; setGen(layer, "text|" + genEpoch + "|" + J(t), () => textCanvas(t, ca)); }
    else if (layer.kind === "frame") setGen(layer, "frame|" + J(layer.frame), () => frameCanvas(layer.frame, ca));
    else if (layer.kind === "bg") setGen(layer, "bg|" + J(layer.bg), () => bgCanvas(layer.bg, ca));
    else if (layer.kind === "badge") setGen(layer, "badge|" + genEpoch + "|" + J(layer.badge), () => badgeCanvas(layer.badge, ca));
    else if (layer.kind === "back") { const b = project.backStyle, off = b.style === "official"; const pg = project.grainBack !== false; layer.toEdge = !off && b.frame === "none"; /* a pattern without a border runs on, mirrored, in the bleed; a ground is simply continued */ setGen(layer, "back|" + (pg ? "g|" : "n|") + (off ? "official|" + (backCanvas.img ? 1 : 0) : genEpoch + "|" + J([b.style, b.c1, b.c2, b.text, b.scale, b.frame, b.emblem, b.sub])), () => { const c = backCanvas(b.style, b.c1, b.c2, b.text, ca, b); return pg ? printGrain(c) : c; }); }
    else if (layer.kind === "image" && layer.src) { const a = analysisFor(layer.src, layer.fx.blur, layer.lite); if (a !== layer.analysis) { layer.analysis = a; layer.version++; } }
  }
  let regenTimer = null;
  function regenSoon(layer) { clearTimeout(regenTimer); regenTimer = setTimeout(() => { regen(layer); refreshLayers(); invalidateThumbs(); ui.dirty = true; }, 50); }
  /* the zone a finish naturally goes on: hot foil, varnish and embossing follow the lines of the drawing; a film, an ink or a texture covers the card.
     As long as the user has not chosen a zone himself, changing family moves the finish to its natural zone: a holographic film left on the contours would hardly show */
  const zoneOf = p => (p && (p.cat === "foil" || p.cat === "varnish" || p.cat === "emboss")) ? 10 : 0;
  function zoneAfter(layer, p) {
    const m = layer.fx.mask, prev = PRESET_BY_ID[layer.presetId]; if (p.mask) return [p.mask, p.maskInvert || 0];
    if (layer.kind === "image" && !layer.fx.zoneUser && !layer.fx.clip && prev && (m === 0 || m === 10) && zoneOf(p) !== m) return [zoneOf(p), 0]; return [m, layer.fx.maskInvert];
  }
  function applyPreset(layer, id) {
    const p = PRESET_BY_ID[id]; if (!p) return; const prevBlur = layer.fx.blur; const keepClip = layer.fx.clip, zu = layer.fx.zoneUser, z = zoneAfter(layer, p), ke = layer.fx.maskEdge || 0, ks = layer.fx.maskShift || 0;
    layer.fx = presetFx(p); layer.presetId = id; layer.fx.maskEdge = ke; layer.fx.maskShift = ks; /* the edge of the zone belongs to the zone, not to the finish */ ui.baseScale = p.scale; if (keepClip) layer.fx.clip = keepClip; layer.fx.zoneUser = zu ? 1 : 0;
    if (p.mask === 0) { layer.fx.mask = z[0]; layer.fx.maskInvert = z[1]; }
    if (p.blur !== prevBlur && layer.src) { layer.analysis = analysisFor(layer.src, layer.fx.blur, layer.lite); layer.version++; }
    ui.dirty = true;
  }
  /* "cover" fills the bleed box, not only the trimmed card, so nothing white can show after cutting */
  function fitLayer(layer, mode) { const ca = aspect(), la = layer.w / layer.h; const d = fmtDims(), b = project.print.bleed; const sw = (d.w + 2 * b) / d.w, sh = (d.h + 2 * b) / d.h; if (mode === "cover") layer.scale = Math.max(sw, sh * la / ca); else if (mode === "contain") layer.scale = Math.min(1, la / ca); layer.x = 0.5; layer.y = 0.5; layer.rot = 0; }
  function addLayer(doc, layer, select = true) { doc.layers.push(layer); if (select) { ui.selDoc = doc.id; ui.selId = layer.id; } refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit(); }
  function addImageLayer(doc, img, name, presetId = "h-rainbow") { const l = newLayer("image", name || "Image"); setSrc(l, img); fitLayer(l, "cover"); applyPreset(l, presetId); addLayer(doc, l); return l; }
  function addKind(kind) {
    const doc = curDoc(); const l = newLayer(kind, { text: "Texte", frame: "Cadre", bg: "Fond", badge: "Badge" }[kind]);
    if (kind === "text") { l.y = 0.12; applyPreset(l, "i-none"); }
    if (kind === "frame") applyPreset(l, "i-none");
    if (kind === "bg") applyPreset(l, "i-none");
    if (kind === "badge") { l.x = 0.86; l.y = 0.08; l.scale = 0.42; applyPreset(l, "i-none"); }
    regen(l);
    if (kind === "bg") { doc.layers.unshift(l); ui.selDoc = doc.id; ui.selId = l.id; refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit(); } else addLayer(doc, l);
  }
  function removeLayer(doc, id) { const i = doc.layers.findIndex(l => l.id === id); if (i < 0) return; doc.layers.splice(i, 1); for (const g of [R, RB, T, PK]) if (g) g.drop(id); if (ui.selId === id) ui.selId = doc.layers[Math.min(i, doc.layers.length - 1)]?.id || null; refreshLayers(); syncInspector(); ui.dirty = true; commit(); }
  function duplicateLayer(doc, id) { const l = doc.layers.find(x => x.id === id); if (!l) return; const c = JSON.parse(JSON.stringify({ ...l, src: null, analysis: null, maskImg: null, depthImg: null, reliefImg: null })); c.id = uid(); c.name = l.name + " copie"; c.src = l.src; c.analysis = l.analysis; c.maskImg = l.maskImg; c.depthImg = l.depthImg; c.reliefImg = l.reliefImg; c.version = 1; doc.layers.splice(doc.layers.indexOf(l) + 1, 0, c); ui.selId = c.id; refreshLayers(); syncInspector(); ui.dirty = true; commit(); }
  function moveLayer(doc, id, dir) { const i = doc.layers.findIndex(l => l.id === id); const j = i + dir; if (i < 0 || j < 0 || j >= doc.layers.length) return; [doc.layers[i], doc.layers[j]] = [doc.layers[j], doc.layers[i]]; refreshLayers(); ui.dirty = true; commit(); }

  /* ---- undo / redo (layer parameters, not pixels) ---- */
  const history = { stack: [], idx: -1, muted: false };
  const SRC = new Map();
  const PIC = new Map(), PICK = new WeakMap(); let picN = 0;
  function picKey(l) { if (l.kind !== "image" || !l.src) return 0; let k = PICK.get(l.src); if (!k) { k = ++picN; PICK.set(l.src, k); } PIC.set(k, { src: l.src, assetId: l.assetId || null, lite: !!l.lite }); return k; }
  function picPrune() { if (PIC.size < 14) return; const used = new Set(); for (const s of history.stack) for (const m of s.matchAll(/"pic":(\d+)/g)) used.add(+m[1]); for (const k of [...PIC.keys()]) if (!used.has(k)) PIC.delete(k); }
  function snapshot() {
    const L = l => { SRC.set(l.id, { src: l.src, maskImg: l.maskImg, depthImg: l.depthImg, reliefImg: l.reliefImg, w: l.w, h: l.h }); return { id: l.id, kind: l.kind, name: l.name, x: l.x, y: l.y, scale: l.scale, rot: l.rot, opacity: l.opacity, blend: l.blend, visible: l.visible, adj: { ...l.adj }, fx: { ...l.fx }, picks: l.picks.map(p => [...p]), pickTol: l.pickTol, win: [...l.win], presetId: l.presetId, text: { ...l.text }, frame: { ...l.frame }, bg: { ...l.bg }, badge: { ...l.badge }, maskVersion: l.maskVersion, blur: l.fx.blur, pic: picKey(l) }; };
    return JSON.stringify({ formatId: project.formatId, custom: { ...project.custom }, edge: project.edge, coatKind: project.coatKind, coat: project.coat, grain: project.grain, grainV: project.grainV, grainT: project.grainT, grainTV: project.grainTV, grainFront: project.grainFront !== false, grainBack: project.grainBack !== false, glare: { ...project.glare }, core: project.print.core, packs: project.pack.packs, geo: project.cards.filter(c => c !== curCard()).flatMap(c => [c.front, c.back]).flatMap(q => q.layers).filter(l => l.kind === "image").map(l => [l.id, l.x, l.y, l.scale]), backStyle: { ...project.backStyle }, front: { stock: project.front.stock, fill: project.front.fill || "", layers: project.front.layers.map(L) }, back: { stock: project.back.stock, fill: project.back.fill || "", layers: project.back.layers.map(L) } });
  }
  function restore(json) {
    const d = JSON.parse(json); history.muted = true; const resized = d.formatId !== project.formatId || JSON.stringify(d.custom) !== JSON.stringify(project.custom);
    try {
    project.formatId = d.formatId; Object.assign(project.custom, d.custom); project.edge = d.edge; project.coatKind = d.coatKind; project.coat = d.coat; project.grain = d.grain == null ? 50 : d.grain; grainSet(d); project.grainFront = d.grainFront !== false; project.grainBack = d.grainBack !== false; glareSet(d.glare); project.print.core = d.core; Object.assign(project.backStyle, BACK_OPT, d.backStyle); if (resized) { project.pack.packs = d.packs; packSync(); }
    { const at = new Map(d.geo.map(g => [g[0], g])); for (const c of project.cards) { if (c === curCard()) continue; for (const q of [c.front, c.back]) for (const l of q.layers) { const g = at.get(l.id); if (g && (l.x !== g[1] || l.y !== g[2] || l.scale !== g[3])) { [, l.x, l.y, l.scale] = g; stale(c); } } } }
    for (const id of ["front", "back"]) {
      const old = new Map(project[id].layers.map(l => [l.id, l])); project[id].stock = d[id].stock; project[id].fill = d[id].fill || "";
      project[id].layers = d[id].layers.map(s => { const l = old.get(s.id) || Object.assign(newLayer(s.kind, s.name), { id: s.id }); const keep = SRC.get(s.id); Object.assign(l, { kind: s.kind, name: s.name, x: s.x, y: s.y, scale: s.scale, rot: s.rot, opacity: s.opacity, blend: s.blend, visible: s.visible, adj: { ...l.adj, ...s.adj }, fx: { ...base, ...s.fx }, picks: s.picks, pickTol: s.pickTol, win: s.win, presetId: s.presetId, text: s.text, frame: s.frame, bg: s.bg, badge: s.badge });
        const pic = s.pic && PIC.get(s.pic);
        if (pic && l.src !== pic.src) { setSrc(l, pic.src, pic.lite); l.assetId = pic.assetId || undefined; if (!l.assetId) delete l.assetId; }
        else if (!l.src && keep && keep.src) { l.w = keep.w; l.h = keep.h; setSrc(l, keep.src); } else if (l.src && l.analysis && Math.abs((l.analysis.blur ?? l.fx.blur) - l.fx.blur) > 0.01) { l.analysis = analysisFor(l.src, l.fx.blur); l.version++; }
        if (keep && keep.maskImg && l.maskImg !== keep.maskImg) { l.maskImg = keep.maskImg; l.maskVersion++; } if (keep && keep.reliefImg && l.reliefImg !== keep.reliefImg) { l.reliefImg = keep.reliefImg; l.reliefVersion = (l.reliefVersion || 0) + 1; }
        if (l.kind !== "image" && !l.src) regen(l); return l; });
    }
    syncGlobalsToUI(); applyFormat(); if (resized) { renderFormats(); for (const c of project.cards) stale(c); mockInvalidate(true); }
    } finally { history.muted = false; }
    refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; if (ui.page === "creation") crSync(); if (ui.page === "image") imgSync();
  }
  function commit() { if (history.muted) return; const s = snapshot(); if (history.stack[history.idx] === s) return; history.stack.length = history.idx + 1; history.stack.push(s); if (history.stack.length > 60) history.stack.shift(); history.idx = history.stack.length - 1; picPrune(); updateUndo(); autosave(); onCommit(); }
  /* "Annuler" takes back what was done on the page one is looking at: the card on its four pages; on the series, printing, mock-up and studio pages, what these pages change (UNDO, filled in undo.js).
     So it never changes something out of sight, and the message says what came back */
  const UNDO = {}, CARD_PAGES = new Set(["format", "image", "atelier", "creation"]);
  const undoHere = () => CARD_PAGES.has(ui.page) ? history : UNDO[ui.page] || null;
  function cardChange(a, b) {
    const A = JSON.parse(a), B = JSON.parse(b), J = JSON.stringify, ne = k => J(A[k]) !== J(B[k]); if (ne("formatId") || ne("custom")) return "format";
    for (const f of ["front", "back"]) {
      const P = A[f].layers, Q = B[f].layers, side = f === "back" ? " du verso" : ""; if (P.length !== Q.length) return (P.length < Q.length ? "calque ajouté" : "calque supprimé") + (side && " au verso"); if (P.some((l, i) => l.id !== Q[i].id)) return "ordre des calques" + side;
      for (let i = 0; i < P.length; i++) { const x = P[i], y = Q[i], d = (...ks) => ks.some(k => J(x[k]) !== J(y[k])); if (d("pic")) return "illustration" + side; if (d("presetId")) return "finition" + side; if (d("x", "y", "scale", "rot")) return (x.kind === "image" ? "cadrage" : "place de l'élément") + side; if (d("text")) return "texte" + side; if (d("frame")) return "cadre" + side; if (d("bg")) return "fond" + side; if (d("adj")) return "réglages de l'image"; if (d("visible")) return "affichage du calque"; if (d("name")) return "nom du calque"; if (d("fx", "picks", "pickTol", "win", "maskVersion")) return "réglages de la finition"; if (d("opacity", "blend", "badge", "blur")) return "réglages du calque"; }
      if (A[f].stock !== B[f].stock || A[f].fill !== B[f].fill) return "fond de la carte"; }
    return ne("backStyle") ? "dos de la carte" : ne("glare") ? "reflets blancs" : ne("edge") || ne("coatKind") || ne("coat") || ne("core") ? "carton et vernis" : ne("grain") || ne("grainV") || ne("grainT") || ne("grainTV") || ne("grainFront") || ne("grainBack") ? "texture du carton" : "";
  }
  function undoStep(dir) {
    const h = undoHere(); if (!h) return; if (h !== history) undoMark(); const to = h.idx + dir; if (to < 0 || to >= h.stack.length) return; const a = h.stack[h.idx], b = h.stack[to]; h.idx = to; let what = "";
    if (h === history) { what = cardChange(dir < 0 ? b : a, dir < 0 ? a : b); restore(b); } else { what = h.name(a, b); h.put(b); h.stack[to] = h.read(); }
    updateUndo(); autosave(); toast((dir < 0 ? "Annulé" : "Rétabli") + (what ? " : " + what : ""));
  }
  const undo = () => undoStep(-1), redo = () => undoStep(1);
  function updateUndo() { const h = undoHere(); $("#undo").disabled = !h || h.idx <= 0; $("#redo").disabled = !h || h.idx >= h.stack.length - 1; }
  /* the present state of a page other than the card, kept when it differs from the last one kept */
  function undoMark(page = ui.page) { clearTimeout(undoMark.t); const h = UNDO[page]; if (!h) return; const s = h.read(), top = h.stack[h.idx]; if (top && h.key(top) === h.key(s)) return; h.stack.length = h.idx + 1; h.stack.push(s); if (h.stack.length > 40) h.stack.shift(); h.idx = h.stack.length - 1; if (page === ui.page) updateUndo(); }
  /* arriving on a page: its steps are kept as long as nothing changed them from elsewhere */
  function undoOpen(page, was) { const h = UNDO[page]; if (h) { const s = h.read(); if (!h.stack.length || h.key(h.stack[h.idx]) !== h.key(s)) { h.stack = [s]; h.idx = 0; } } else if (CARD_PAGES.has(page) && !CARD_PAGES.has(was) && history.idx >= 0 && !history.muted) history.stack[history.idx] = snapshot(); updateUndo(); }
  for (const ev of ["input", "change", "click", "keyup", "pointerup"]) document.addEventListener(ev, () => { if (!UNDO[ui.page]) return; clearTimeout(undoMark.t); undoMark.t = setTimeout(undoMark, 450, ui.page); });
  $("#undo").addEventListener("click", undo); $("#redo").addEventListener("click", redo);
  /* where one writes, the keys belong to the text; on a slider, a list or a box they are free */
  const typing = (el = document.activeElement) => !!el && (el.isContentEditable || el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !/^(range|checkbox|radio|button|color|file|submit)$/.test(el.type)));
  const dialogOpen = () => !$("#maskEditor").hidden || !$("#gallery").hidden;
  document.addEventListener("keydown", e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || dialogOpen() || typing()) return; const k = e.key.toLowerCase(); if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); redo(); } });

  /* ---- layers list, menu, illustration strip ---- */
  function refreshLayers() {
    emptySync(); const doc = curDoc(); const list = $("#layerList"); list.innerHTML = ""; $("#layerCount").textContent = doc.layers.length;
    // layer menu on the stage
    const menu = $("#layerMenu"); menu.innerHTML = "";
    for (const l of [...doc.layers].reverse()) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(l.id === ui.selId)); b.textContent = l.name; const sm = document.createElement("small"); sm.textContent = KIND_LABEL[l.kind]; b.append(sm); b.addEventListener("click", () => { selectLayer(doc.id, l.id); closeMenus(); }); menu.append(b); }
    const sep = document.createElement("div"); sep.className = "sep"; menu.append(sep); const all = document.createElement("button"); all.type = "button"; all.textContent = "Gérer les calques…"; all.addEventListener("click", () => { closeMenus(); setTab("layers"); }); menu.append(all);
    stackRender(); renderLib();
    const l = sel(); $("#layerBtnName").textContent = l ? l.name : "Aucun calque"; ctxSync(); $("#fxname").textContent = l ? (PRESET_BY_ID[l.presetId]?.label || "") + (l.fx.mask ? " · " + MASK_LABEL[l.fx.mask] : "") : ""; $("#fxTag").firstElementChild.className = "proc-dot " + ((l && PRESET_BY_ID[l.presetId] && l.presetId !== "i-none") ? PRESET_BY_ID[l.presetId].cat : "");
    updateCardNav();
  }
  /* what is being worked on, named at the top of the panel whatever the tab: the layer, its finish, its zone */
  function ctxSync() { const l = sel(), p = l && PRESET_BY_ID[l.presetId], z = l && l.fx.mask ? MASK_LABEL[l.fx.mask] : "", t = !l ? "" : !p || l.presetId === "i-none" ? "sans finition" : p.label + " · " + (z || "partout"); const el = $("#ctxFx"); if (el.textContent !== t) { el.textContent = t; el.title = t; } }
  const artImages = new Map();
  /* one load per illustration: eight cards asking for the same picture at once get the same image, so it is decoded and analysed once */
  const artLoads = new Map();
  function loadArt(art) { let p = artLoads.get(art.id); if (!p) { p = fileOf(art).then(pictureOf).then(im => { artImages.set(art.id, im); return im; }, e => { artLoads.delete(art.id); throw e; }); artLoads.set(art.id, p); } return p; }
  function artTarget(doc) { const s = sel(); if (s && s.kind === "image" && !s.fx.clip && ui.selDoc === doc.id && doc.layers.includes(s)) return s; return doc.layers.find(l => l.kind === "image" && !l.fx.clip) || null; }
  function useArt(art) { loadArt(art).then(im => { const doc = curDoc(); const l = artTarget(doc); if (l) { ui.selDoc = doc.id; ui.selId = l.id; setSrc(l, im); l.assetId = art.id; l.name = art.name; fitLayer(l, "cover"); refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit(); } else { const nl = addImageLayer(doc, im, art.name, "i-none"); nl.assetId = art.id; refreshLayers(); syncInspector(); commit(); } toast("Illustration : " + art.name); }).catch(() => toast("Illustration indisponible")); }
  function addArtLayer(art) { loadArt(art).then(im => { const nl = addImageLayer(curDoc(), im, art.name, "h-rainbow"); nl.assetId = art.id; refreshLayers(); syncInspector(); commit(); toast("Nouveau calque : " + art.name + ". Choisis sa finition et sa zone."); }).catch(() => toast("Illustration indisponible")); }
  function selectLayer(docId, id) { ui.selDoc = docId; ui.selId = id; refreshLayers(); syncInspector(); invalidateThumbs(); }

  /* ---- format ---- */
  function renderFormats() {
    const groups = $("#fmtGroups"); groups.innerHTML = ""; groups.hidden = true; $("#fmtFilter").hidden = true; /* six formats: nothing to search or sort */ const q = "";
    for (const [id, label] of FORMAT_GROUPS) { const b = document.createElement("button"); b.type = "button"; b.className = "pill"; b.textContent = label; b.setAttribute("aria-pressed", String(ui.fmtGroup === id)); b.addEventListener("click", () => { ui.fmtGroup = id; renderFormats(); }); groups.append(b); }
    const list = $("#formats"); list.innerHTML = "";
    for (const f of FORMATS) {
      
      const b = document.createElement("button"); b.type = "button"; b.className = "format-row"; b.setAttribute("aria-pressed", String(f.id === project.formatId));
      const sh = document.createElement("div"); sh.className = "shape"; sh.style.height = Math.round(22 * f.h / f.w) + "px"; sh.style.borderRadius = Math.max(1, f.r / f.w * 22) + "px";
      const t = document.createElement("div"); const tb = document.createElement("b"); tb.textContent = f.game; const ts = document.createElement("span"); ts.textContent = f.pub; t.append(tb, ts);
      const d = document.createElement("div"); d.className = "dim"; d.textContent = `${f.w} × ${f.h}`;
      b.append(sh, t, d); b.addEventListener("click", () => selectFormat(f.id)); list.append(b);
    }
    const cu = $("#fmtCustom"); cu.hidden = project.formatId !== "custom"; cu.innerHTML = "";
    if (project.formatId === "custom") for (const [k, label] of [["w", "Largeur (mm)"], ["h", "Hauteur (mm)"], ["r", "Rayon (mm)"]]) { const lab = document.createElement("label"); lab.className = "field"; lab.textContent = label; const inp = document.createElement("input"); inp.type = "number"; inp.step = "0.5"; inp.min = "5"; inp.max = "400"; inp.value = project.custom[k]; inp.addEventListener("change", () => { { const v = +inp.value; project.custom[k] = inp.value = clamp(isFinite(v) && inp.value !== "" ? v : project.custom[k], k === "r" ? 0 : 20, k === "r" ? 20 : 400); } applyFormat(); commit(); }); lab.append(inp); cu.append(lab); }
    const f = fmt(); $("#fmtNote").textContent = `${f.game} · ${f.pack.note || ""}`;
  }
  function selectFormat(id) { project.formatId = id; const f = fmt(); boxFollow(() => { project.pack.packs = f.pack.packs; }); project.pack.cards = f.pack.cards; packSync(); applyFormat(); renderFormats(); mockInvalidate(true); if (ui.page === "plans") renderDieline(); commit(); }
  function applyCardWidth() {
    const d = fmtDims(); const a = d.w / d.h; const bw = bench.clientWidth || 640; const bh = Math.max(170, (bench.clientHeight || 620) - (bw < 620 ? 128 : 96)); /* on a phone the buttons of the stage sit above the card */
    let w = Math.min(bw - (ui.page === "image" ? 128 : 70), bench.classList.contains("is-fs") ? 1600 : (a >= 1 ? 620 : 520), bh * a);
    if (ui.marks) w = Math.min(w, (bw - 56) * 0.72, bh * a * 0.72);
    const px = Math.max(120, Math.round(w)); card.style.setProperty("--card-w", px + "px"); protect.style.setProperty("--card-w", px + "px");
    const ppm = px / d.w; card.style.setProperty("--thick", Math.max(1.5, 0.33 * ppm).toFixed(2) + "px"); card.style.setProperty("--bleed-px", (project.print.bleed * ppm).toFixed(2) + "px"); drawMarks(ppm);
  }
  /* after a change of size or of bleed, a picture that covered the card goes on covering it, on every card; the ones placed otherwise stay as they are */
  let coverGeo = null;
  function coverKeep() { const d = fmtDims(), was = coverGeo, now = { w: d.w, h: d.h, b: project.print.bleed }; coverGeo = now; if (!was || history.muted || !ui.imgLock || (was.w === now.w && was.h === now.h && was.b === now.b)) return; for (const c of project.cards) for (const q of [c.front, c.back]) for (const l of q.layers) if (l.kind === "image" && l.src && l.h && imgCovers(l, was) && !imgCovers(l)) { imgClamp(l); stale(c); } }
  function applyFormat() {
    coverKeep();
    const d = fmtDims(); const a = d.w / d.h; const rad = d.r / d.w * 100;
    for (const el of [card, document.documentElement]) el.style.setProperty("--card-aspect", round(a, 4));
    card.style.setProperty("--card-radius", `${round(rad, 2)}% / ${round(rad * a, 2)}%`);
    for (const doc of allDocs()) for (const l of doc.layers) if (l.kind !== "image") regen(l);
    if (!history.muted) for (const c of project.cards) stale(c);
    $("#formatVal").textContent = `${d.w} × ${d.h} mm`; fmtViz(); $("#dims").textContent = `${d.w} × ${d.h} mm / ${ui.face === "back" ? "verso" : "recto"} / 0,33 mm`;
    resize(); invalidateThumbs(); refreshLayers(); renderSeries(true); ui.dirty = true;
  }
  function drawMarks(ppm) {
    const svg = $("#marksSvg"); const d = fmtDims(); const b = project.print.bleed, s = project.print.safe; const g = sheetGeom(d.w, d.h, b); card.style.setProperty("--mark-px", ((b + g.M) * ppm).toFixed(2) + "px");
    svg.setAttribute("viewBox", `0 0 ${g.pw} ${g.ph}`); const o = guidesSvg(g, { r: d.r == null ? 3 : d.r, safe: s, px: true, ink: "currentColor", cut: "#111111", bars: true, legend: true });
    svg.innerHTML = o;
  }
  function resize() {
    if (ui.page === "studio") return; /* the Studio drives the card canvases itself */
    if (!R) return; applyCardWidth(); cardPx[0] = card.clientWidth; cardPx[1] = card.clientHeight; sizeCanvas();
  }
  /* the canvases follow the size of the card and the resolution of the moment. Called at each drawn frame: it reads nothing from the page */
  const cardPx = [0, 0], cardDpr = () => Math.min((window.devicePixelRatio || 1) * ui.quality, 2);
  function sizeCanvas() {
    if (!cardPx[0] || !cardPx[1]) return false; const dpr = cardDpr() * (ui.resScale || 1);
    const w = Math.max(1, Math.round(cardPx[0] * dpr)), h = Math.max(1, Math.round(cardPx[1] * dpr));
    R.size(w, h); if (RB) RB.size(w, h);
    return true;
  }
  window.addEventListener("resize", () => { resize(); ui.dirty = true; });
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { resize(); ui.dirty = true; }); ro.observe(bench); ro.observe(card); }
  document.addEventListener("input", () => { ui.dirty = true; }); document.addEventListener("change", () => { ui.dirty = true; }); document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#stTabs")) return; /* these tabs only change what the panel shows */ ui.dirty = true; });

  /* ---- popovers and menus ---- */
  const POPS = [["#helpBtn", "#helpPop"], ["#exportBtn", "#exportMenu"], ["#layerBtn", "#layerMenu"], ["#lookBtn", "#lookPop"], ["#viewsBtn", "#viewsPop"]];
  function closeMenus(except) { for (const [b, p] of POPS) if (p !== except) { $(p).hidden = true; $(b).setAttribute("aria-expanded", "false"); } }
  for (const [b, p] of POPS) { const el = $(b); el.setAttribute("aria-haspopup", "true"); el.setAttribute("aria-controls", p.slice(1)); el.setAttribute("aria-expanded", "false"); }
  for (const [b, p] of POPS) $(b).addEventListener("click", e => { e.stopPropagation(); const el = $(p); const open = el.hidden; closeMenus(p); el.hidden = !open; $(b).setAttribute("aria-expanded", String(open)); if (!el.hidden && p === "#formatPop") $("#fmtFilter").focus(); if (!el.hidden && p === "#lookPop") perfPanel(); });
  for (const [, p] of POPS) $(p).addEventListener("click", e => e.stopPropagation());
  document.addEventListener("click", () => closeMenus()); document.addEventListener("keydown", e => { if (e.key === "Escape") { const o = POPS.find(([, p]) => !$(p).hidden), a = document.activeElement; if (o && (!a || a === document.body || $(o[1]).contains(a))) $(o[0]).focus(); closeMenus(); setPicking(0); setBrush(false); $("#captureBox").hidden = true; } });
  /* an action that creates something answers once to a double click */
  const fastAt = {}; function tooFast(k) { const n = performance.now(); if (n - (fastAt[k] || -1e9) < 450) return true; fastAt[k] = n; return false; }

  /* ---- import ---- */
  const isPic = f => !!f && /^image\//.test(f.type || ""), NOT_PIC = "Ce fichier n'est pas une image. Formats acceptés : PNG, JPEG, WebP et SVG.";
  function loadFile(file, cb, fail) { if (!file) return; if (!isPic(file)) { toast(NOT_PIC); if (fail) fail(); return; } pictureOf(file).then(im => cb(im, file.name || "image.png"), () => { toast("Cette image n'a pas pu être lue : " + (file.name || "")); if (fail) fail(); }); }
  /* an imported image: on Illustration and Cadre it becomes the illustration of the face (the first file; the others wait in the library);
     elsewhere it is added as one more illustration. It never arrives with a finish */
  async function importImages(files) {
    const doc = curDoc(), all = [...files].filter(Boolean), list = all.filter(isPic), bad = all.filter(f => !isPic(f)).map(f => f.name || "fichier");
    if (!list.length) { if (all.length) toast(NOT_PIC); return; }
    const replace = ui.page === "image" || ui.page === "creation"; let first = "", more = 0, low = 0;
    for (const f of list) {
      let im; try { im = await pictureOf(f); } catch (e) { bad.push(f.name || "image"); continue; }
      const nm = (f.name || "image.png").replace(/\.[^.]+$/, "").slice(0, 24), it = { src: im, name: nm }; ui.imports.unshift(it);
      if (replace && first) { more++; continue; }
      if (replace) useImage(it); else addImageLayer(doc, im, nm, "i-none");
      if (first) more++; else first = nm;
      const d = fmtDims(), dpi = Math.round((im.naturalWidth || im.width) / ((d.w + 2 * project.print.bleed) / 25.4)); if (dpi < 200) low = low ? Math.min(low, dpi) : dpi;
    }
    if (more && replace) renderLib();
    /* one message for the whole drop: what arrived, what is too small, what could not be read */
    const say = []; if (more) say.push(replace ? `« ${first} » est l'illustration, ${more > 1 ? `les ${more} autres sont` : "l'autre est"} dans ta bibliothèque.` : `${more + 1} illustrations ajoutées.`); else if (first && (!replace || bad.length) && !low) say.push(`Illustration ajoutée : ${first}.`);
    if (low) say.push(`Image petite : ${low} dpi à l'impression, elle risque d'être floue. Vise 300 dpi.`);
    if (bad.length) say.push(`${bad.length > 1 ? "Ces fichiers n'ont pas pu être lus" : "Cette image n'a pas pu être lue"} : ${bad.slice(0, 3).join(", ")}${bad.length > 3 ? ` et ${bad.length - 3} de plus` : ""}.`);
    if (say.length) toast(say.join(" "));
  }
  $("#file").addEventListener("change", e => { importImages(e.target.files); e.target.value = ""; });
  $("#maskfile").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; loadFile(f, im => { const l = sel(); if (!l) return; l.maskImg = im; l.maskVersion++; l.fx.mask = 4; l.fx.zoneUser = 1; syncInspector(); refreshLayers(); commit(); }); });
  $("#depthfile").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; loadFile(f, im => { const l = sel(); if (!l) return; l.depthImg = im; l.depthVersion++; l.fx.depthSrc = 4; ui.dirty = true; syncInspector(); commit(); }); });
  $("#backfile").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; loadFile(f, im => { addImageLayer(project.back, im, "Dos importé", "i-none"); if (ui.face !== "back") setFace("back"); }); });
  document.addEventListener("paste", e => { if (ui.page !== "atelier" || /input|textarea/i.test(document.activeElement?.tagName || "")) return; const items = [...(e.clipboardData?.items || [])].filter(i => i.type.startsWith("image/")); if (items.length) importImages(items.map(i => i.getAsFile())); });
  /* only files that come from outside the page are imported: an image of the interface (mockup, finish thumbnail, contact sheet) must never become a layer */
  let pageDrag = false;
  document.addEventListener("dragstart", e => { pageDrag = true; if (e.target && e.target.tagName === "IMG") e.preventDefault(); }, true);
  document.addEventListener("dragend", () => { pageDrag = false; }, true);
  const hasFiles = e => !!e.dataTransfer && [...(e.dataTransfer.types || [])].includes("Files");
  bench.addEventListener("dragover", e => { if (pageDrag || !hasFiles(e)) return; e.preventDefault(); bench.classList.add("dropping"); });
  bench.addEventListener("dragleave", () => bench.classList.remove("dropping"));
  bench.addEventListener("drop", e => { e.preventDefault(); bench.classList.remove("dropping"); const own = pageDrag; pageDrag = false; e.stopPropagation(); if (own) return; importImages(e.dataTransfer.files); });
  /* a file dropped beside the card is never opened by the browser in place of the app: it is imported where the page has a use for it */
  document.addEventListener("dragover", e => { if (!pageDrag && hasFiles(e)) e.preventDefault(); });
  document.addEventListener("drop", e => { if (pageDrag || !hasFiles(e) || e.defaultPrevented) { pageDrag = false; return; } e.preventDefault(); const fs = e.dataTransfer.files; if (!fs.length) return; if (ui.page === "serie") cardsFromFiles(fs); else if (ui.page === "image" || ui.page === "atelier" || ui.page === "creation" || !$("#gallery").hidden) importImages(fs); else toast([...fs].some(isPic) ? "Pour importer une image, ouvre Illustration ou Série, puis dépose-la." : NOT_PIC); });
  /* a finish layer: a copy of the illustration that shows only its zone, so several processes can be stacked on the same image */
  function addFinishLayer() {
    const doc = selDoc(); const cur = sel(); const base = (cur && cur.kind === "image" && cur.src) ? cur : [...doc.layers].reverse().find(l => l.kind === "image" && l.src && l.visible); if (!base) { toast("Ajoute d'abord une illustration"); return; }
    const c = JSON.parse(JSON.stringify({ ...base, src: null, analysis: null, maskImg: null, depthImg: null, reliefImg: null })); c.id = uid(); c.src = base.src; c.analysis = base.analysis; c.maskImg = null; c.depthImg = base.depthImg; c.version = 1; c.assetId = null;
    applyPreset(c, "v-gloss"); c.fx.mask = 9; c.fx.maskInvert = 0; c.fx.maskEdge = 0; c.fx.maskShift = 0; c.fx.clip = 1; c.name = "Finition " + (doc.layers.filter(q => q.fx.clip).length + 2);
    doc.layers.splice(doc.layers.indexOf(base) + 1, 0, c); ui.selId = c.id; refreshLayers(); syncInspector(); setTab("fx"); ui.dirty = true; commit(); toast("Finition ajoutée sur le sujet : choisis-la ici, puis règle sa zone dans l'onglet Zone");
  }
  $("#addKind").addEventListener("change", e => { const v = e.target.value; if (!v) return; if (v === "finish") addFinishLayer(); else if (v === "serial" || v === "cardname") addTokenText(v); else addKind(v); e.target.value = ""; });
  $("#sample").addEventListener("click", () => { addImageLayer(curDoc(), makeFox(), "Illustration exemple"); });

  /* ---- swatch book ---- */
  const plain = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const fxQuery = () => plain(ui.fxq).trim();
  function catPresets() { const q = fxQuery(); if (q) { const words = q.split(/\s+/); return PRESETS.filter(p => { const hay = plain(p.label + " " + p.sub + " " + CAT_LABEL[p.cat] + " " + p.id); return words.every(w => hay.includes(w)); }); } if (ui.cat === "pick") return PICKS.map(id => PRESET_BY_ID[id]).filter(Boolean); if (ui.cat === "combo") return []; return PRESETS.filter(p => p.cat === ui.cat); }
  function renderCatTabs() { const el = $("#catTabs"); el.innerHTML = ""; for (const [id, label] of NUANCIER) { const b = document.createElement("button"); b.type = "button"; b.className = "pill"; b.textContent = label; b.setAttribute("aria-pressed", String(ui.cat === id && !fxQuery())); b.addEventListener("click", () => { ui.cat = id; ui.fxq = ""; $("#fxSearch").value = ""; renderCatTabs(); renderEffects(); }); el.append(b); } }
  const fxThumbCache = new Map(); let fxGen = 0;
  function invalidateThumbs() { renderEffects(); }
  function thumbKey(l, id) { return `${l.id}:${l.version}:${id}:${round(aspect(), 3)}:${selDoc().stock}:${selDoc().fill || ""}:${l.adj ? Object.values(l.adj).join("/") : ""}:${l.fx.mask}:${zoneOf(PRESET_BY_ID[l.presetId])}:${l.fx.zoneUser ? 1 : 0}`; }
  function renderEffects() {
    if (ui.page !== "atelier") return; const grid = $("#effects"), l = sel(), gen = ++fxGen, had = new Map(); for (const im of grid.querySelectorAll("img")) if (im.src && !im.classList.contains("is-wait")) had.set(im.dataset.fx, im.src); grid.textContent = "";
    const items = (ui.cat === "combo" && !fxQuery()) ? RECIPES.map(([label, desc, r]) => ({ id: "combo:" + label, label, title: desc, recipe: r })) : catPresets().map(p => ({ id: p.id, label: p.label, title: p.sub || p.label, preset: p }));
    const shown = items; if (!items.length) { const em = document.createElement("p"); em.className = "fx-empty"; em.textContent = "Aucune finition ne correspond. Essaie « or », « holo », « vernis » ou « UV »."; grid.append(em); }
    for (const it of shown) {
      const b = document.createElement("button"); b.type = "button"; b.className = "fx"; b.title = it.title; const pressed = l && (it.preset ? l.presetId === it.id : false); b.setAttribute("aria-pressed", String(!!pressed));
      const im = document.createElement("img"); im.alt = ""; im.dataset.fx = it.id; const key = l ? thumbKey(l, it.id) : null, cached = key && fxThumbCache.get(key); if (cached) im.src = cached; else if (l && T) { if (had.has(it.id)) im.src = had.get(it.id); /* the picture on screen stays until the new one is there */ else { const u = l.src ? smallPic(l.src, 240, 336, u2 => { if (!im.src && u2) { im.src = u2; im.classList.add("is-wait"); } }) : ""; if (u) { im.src = u; im.classList.add("is-wait"); } } fxThumbAsk(it, l, key, im, gen); }
      const s = document.createElement("span"); s.textContent = it.label; b.append(im, s); grid.append(b);
      b.addEventListener("click", () => { clearTimeout(ui.pvT); endPreview(); const L = sel(); if (!L) { toast("Importe d'abord une illustration"); return; } fxView(); if (it.recipe) applyRecipe(L, it.recipe, it.label, it.title); else applyPreset(L, it.id); syncInspector(); refreshLayers(); commit(); shimmer(); });
      if (!it.recipe) { b.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; clearTimeout(ui.pvT); ui.pvT = setTimeout(() => { fxView(); previewFx(it.id); }, 170); }); b.addEventListener("pointerleave", () => { clearTimeout(ui.pvT); endPreview(); }); }
    }
  }
  /* one tile of the gallery: the finish on the zone it would take, drawn when nothing moves and encoded beside the page */
  function fxThumbAsk(it, l, key, im, gen) {
    miniAsk({ key: "fx:" + it.id, w: 220, o: { pointer: [0.32, 0.7], tilt: [-0.2, 0.12] }, doc: () => {
      if (gen !== fxGen || ui.page !== "atelier" || !l.src || !l.analysis) return null; let fx;
      if (it.recipe) { const p = PRESET_BY_ID[it.recipe.preset]; fx = { ...presetFx(p), mask: it.recipe.mask, maskInvert: 0 }; if (it.recipe.thr) fx.maskThr = it.recipe.thr; if (it.recipe.accent) { fx.accent = 1; fx.accentType = it.recipe.accent[0]; fx.accentMask = it.recipe.accent[1]; } } else { const z = zoneAfter(l, it.preset); fx = { ...presetFx(it.preset), mask: z[0], maskInvert: z[1] }; }
      return { stock: selDoc().stock, fill: selDoc().fill, layers: [{ ...l, fx }], coat: 0 };
    }, done: u => { fxThumbCache.set(key, u); if (gen === fxGen) { im.src = u; im.classList.remove("is-wait"); } } });
  }
  /* choosing a finish is judged on the render: leave the zone and mask views */
  function fxView() { if (ui.view === 3 || ui.view === 9) { const b = document.querySelector('[data-view="0"]'); if (b) b.click(); } }
  function applyRecipe(l, r, label, desc) { applyPreset(l, r.preset); l.fx.mask = r.mask; l.fx.maskInvert = 0; l.fx.zoneUser = 1; if (r.thr) l.fx.maskThr = r.thr; if (r.accent) { l.fx.accent = 1; l.fx.accentType = r.accent[0]; l.fx.accentMask = r.accent[1]; l.fx.accentColor = ""; } else l.fx.accent = 0; toast(label + " · " + desc); }
  $("#fxSearch").addEventListener("input", e => { ui.fxq = e.target.value; renderCatTabs(); renderEffects(); });
  function renderAccentQuick() {
    const el = $("#accentQuick"); el.innerHTML = ""; const l = sel();
    for (const a of ACCENTS) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(!!(l && l.fx.accent && l.fx.accentType === a.type))); const d = document.createElement("span"); d.className = "dot"; d.style.background = a.css; const s = document.createElement("span"); s.textContent = a.label; b.append(d, s); b.addEventListener("click", () => { const L = sel(); if (!L) { toast("Importe d'abord une illustration"); return; } L.fx.accent = 1; L.fx.accentType = a.type; L.fx.accentColor = ""; if (L.fx.accentMask === 8 && !L.picks.length) setPicking(2); syncInspector(); commit(); }); el.append(b); }
  }

  /* ---- inspector ---- */
  const PCT = v => Math.round(v * 100) + " %";
  const NUM = { imgRelief: [100, PCT], blur: [1, v => v + " px"], detail: [100, PCT], cavity: [100, PCT], bump: [100, PCT], angle: [1, v => Math.round(v) + "°"], depth: [100, PCT], relief: [100, PCT], foil: [100, PCT], sat: [100, PCT], bands: [100, v => v.toFixed(2).replace(".", ",")], sparkle: [100, PCT], edgeFoil: [100, PCT], ink: [100, PCT], glare: [100, PCT], specPow: [1, v => String(Math.round(v))], lightZ: [100, v => v.toFixed(2).replace(".", ",")], warm: [100, v => (v > 0 ? "chaud " : v < 0 ? "froid " : "neutre ") + Math.abs(Math.round(v * 100)) + " %"], maskThr: [100, PCT], maskSoft: [100, PCT], maskEdge: [100, PCT], maskShift: [100, v => (v > 0 ? "+" : "") + Math.round(v * 100) + " %"], maskGrow: [100, v => (v > 0 ? "+" : "") + Math.round(v * 100) + " %"], accentAmt: [100, PCT], accentRelief: [100, PCT] };
  const SELS = [["reliefSrc", "reliefSrc"], ["pattern", "pattern"], ["depthSrc", "depthSrc"], ["blend", "blend"], ["palette", "palette"], ["accentType", "accentType"]];
  function syncInspector() {
    { const rz = $("#reliefZone"), L0 = sel(); if (rz && L0) rz.value = String(L0.fx.reliefZone || 0); }
    const l = sel();
    for (const id of ["edText", "edFrame", "edBg", "edBadge"]) $("#" + id).hidden = true;
    $("#backFold").hidden = ui.face !== "back"; if (ui.face === "back" && ui.backsLate) renderBacks();
    { const fn = $("#fxNone"); if (fn) fn.disabled = !l; }
    if (!l) { mainSync(null); $("#fxTitle").textContent = "Aucune finition"; $("#fxSub").textContent = "Choisis d'abord une illustration"; $("#fxDot").className = "proc-dot"; $("#fxFor").textContent = ""; $("#zoneNow").textContent = ""; $("#fxNote").textContent = ""; $("#layerName").value = ""; $("#layerKind").textContent = "—"; for (const b of $$("#zones [data-mask], #accentZones [data-amask], #invertChip")) b.setAttribute("aria-pressed", "false"); for (const id of ["winRow", "thrRow", "pickRow", "brushRow"]) $("#" + id).hidden = true; maskBarSync(); renderAccentQuick(); renderEffects(); return; }
    const p = PRESET_BY_ID[l.presetId]; $("#fxTitle").textContent = p ? p.label : "—"; $("#fxSub").textContent = p ? (CAT_LABEL[p.cat] + (p.sub ? " · " + p.sub : "")) : ""; $("#fxNote").textContent = p ? p.note || "" : ""; $("#fxDot").className = "proc-dot " + (p && p.id !== "i-none" ? p.cat : "");
    $("#layerName").value = l.name; $("#layerKind").textContent = KIND_LABEL[l.kind]; $("#layerVisible").checked = l.visible; $("#layerBlend").value = l.blend;
    $("#layerOpacity").value = Math.round(l.opacity * 100); $("#o-layerOpacity").value = PCT(l.opacity);
    $("#layerX").value = Math.round(l.x * 100); $("#o-layerX").value = Math.round(l.x * 100) + " %"; $("#layerY").value = Math.round(l.y * 100); $("#o-layerY").value = Math.round(l.y * 100) + " %";
    $("#layerScale").value = Math.round(l.scale * 100); $("#o-layerScale").value = Math.round(l.scale * 100) + " %"; $("#layerRot").value = Math.round(l.rot); $("#o-layerRot").value = Math.round(l.rot) + "°";
    if (l.kind === "text") { $("#edText").hidden = false; const t = l.text; $("#txtText").value = t.text; $("#txtFont").value = t.font; $("#txtWeight").value = t.weight; $("#txtSize").value = t.size; $("#o-txtSize").value = t.size + " %"; $("#txtSpacing").value = t.spacing; $("#o-txtSpacing").value = t.spacing; $("#txtColor").value = t.color; $("#txtStroke").value = t.stroke; $("#txtStrokeW").value = t.strokeW; $("#o-txtStrokeW").value = t.strokeW; $("#txtAlign").value = t.align; $("#txtUpper").checked = t.upper; $("#txtShadow").checked = t.shadow; }
    if (l.kind === "frame") { $("#edFrame").hidden = false; const f = l.frame; $("#frStyle").value = f.style; $("#frColor").value = f.color; $("#frPanel").value = f.panel; $("#frWidth").value = f.width; $("#o-frWidth").value = f.width + " %"; $("#frPanelA").value = Math.round(f.panelA * 100); $("#o-frPanelA").value = PCT(f.panelA); }
    if (l.kind === "bg") { $("#edBg").hidden = false; const b = l.bg; $("#bgType").value = b.type; $("#bgC1").value = b.c1; $("#bgC2").value = b.c2; $("#bgAngle").value = b.angle; $("#o-bgAngle").value = b.angle + "°"; }
    if (l.kind === "badge") { $("#edBadge").hidden = false; const b = l.badge; $("#bdShape").value = b.shape; $("#bdText").value = b.text; $("#bdColor").value = b.color; $("#bdTextColor").value = b.textColor; }
    const m = l.fx;
    for (const [k, [mul, f]] of Object.entries(NUM)) { $("#" + k).value = m[k] * mul; $("#o-" + k).value = f(m[k]); }
    mainSync(l);
    const bs = ui.baseScale || m.scale || 1; $("#scale").value = Math.round(100 * m.scale / bs); $("#o-scale").value = "× " + (m.scale / bs).toFixed(2).replace(".", ",");
    for (const [id, key] of SELS) $("#" + id).value = m[key]; $("#tint").value = m.tint;
    $("#flatOnly").checked = !!m.flatOnly; $("#accent").checked = !!m.accent; $("#accentInvert").checked = !!m.accentInvert; $("#accentWithin").checked = !!m.accentWithin;
    $("#depthRow").hidden = m.depthSrc !== 4;
    $("#winRow").hidden = !(m.mask === 1 || m.mask === 2); $("#thrRow").hidden = ![5, 6, 7, 9, 10, 11, 12, 13].includes(m.mask); $("#pickRow").hidden = !(m.mask === 8 || (m.accent && m.accentMask === 8)); $("#brushRow").hidden = m.mask !== 4; maskBarSync();
    for (const [i, id] of ["wt", "wr", "wb", "wl"].entries()) { $("#" + id).value = l.win[i] * 100; $("#o-" + id).value = Math.round(l.win[i] * 100) + "%"; }
    $("#pickTol").value = Math.round(l.pickTol * 100); $("#o-pickTol").value = Math.round(l.pickTol * 100) + " %"; renderSwatches();
    for (const b of $$("#zones [data-mask]")) b.setAttribute("aria-pressed", String(+b.dataset.mask === m.mask)); $("#brushBtn").setAttribute("aria-pressed", String(m.mask === 4)); $("#invertChip").setAttribute("aria-pressed", String(!!m.maskInvert));
    for (const b of $$("#accentZones [data-amask]")) b.setAttribute("aria-pressed", String(+b.dataset.amask === m.accentMask));
    renderAccentQuick(); renderEffects();
    $("#fxname").textContent = (p ? p.label : "") + (m.mask ? " · " + MASK_LABEL[m.mask] : "");
    { const thr = [5, 6, 10, 11, 12, 13].includes(m.mask), subj = m.mask === 7 || m.mask === 9; ctxSync(); $("#refineRow").hidden = m.mask === 0; $("#fxFor").textContent = "de « " + l.name + " »"; $("#zoneNow").textContent = ": " + (MASK_LABEL[m.mask] || "zone") + (m.maskInvert ? ", inversée" : "");
      $("#fxNone").hidden = !p || l.presetId === "i-none"; $("#maskEdgeW").title = thr ? "S'ajoute à « Adoucir le bord » de la détection" : "Bord net ou fondu"; $("#maskShiftW").hidden = subj; }
  }
  function mainKey(l) { const p = l && PRESET_BY_ID[l.presetId]; if (!p || p.id === "i-none") return null; return p.cat === "varnish" ? "glare" : p.cat === "emboss" ? "relief" : "foil"; }
  function mainSync(l) { const k = mainKey(l), el = $("#foil"); el.disabled = !k; if (!k) { el.value = 0; $("#o-foil").value = "—"; return; } el.value = l.fx[k] * 100; $("#o-foil").value = PCT(l.fx[k]); }
  for (const k of Object.keys(NUM)) { const el = $("#" + k); el.addEventListener("input", e => { const l = sel(); if (!l) return; const [mul, f] = NUM[k];
      if (k === "foil") { const mk = mainKey(l); if (!mk) return; l.fx[mk] = +e.target.value / 100; $("#o-foil").value = PCT(l.fx[mk]); if (mk !== "foil") { $("#" + mk).value = l.fx[mk] * 100; $("#o-" + mk).value = PCT(l.fx[mk]); } return; }
      l.fx[k] = +e.target.value / mul; $("#o-" + k).value = f(l.fx[k]); if (k === mainKey(l)) mainSync(l); if (k === "blur") { clearTimeout(regenTimer); regenTimer = setTimeout(() => { if (l.src) { l.analysis = analysisFor(l.src, l.fx.blur); l.version++; ui.dirty = true; } }, 80); } }); el.addEventListener("change", commit); }
  $("#scale").addEventListener("input", e => { const l = sel(); if (!l) return; l.fx.scale = (ui.baseScale || 1) * e.target.value / 100; $("#o-scale").value = "× " + (e.target.value / 100).toFixed(2).replace(".", ","); }); $("#scale").addEventListener("change", commit);
  for (const [id, key] of SELS) $("#" + id).addEventListener("change", e => { const l = sel(); if (!l) return; l.fx[key] = +e.target.value; if (key === "accentType") l.fx.accentColor = ""; syncInspector(); commit(); });
  $("#tint").addEventListener("change", e => { const l = sel(); if (l) { l.fx.tint = e.target.value; commit(); } });
  for (const id of ["flatOnly", "accent", "accentInvert", "accentWithin"]) $("#" + id).addEventListener("change", e => { const l = sel(); if (l) { l.fx[id] = e.target.checked ? 1 : 0; syncInspector(); commit(); } });
  for (const b of $$("#zones [data-mask]")) b.addEventListener("click", () => { const l = sel(); if (!l) { toast("Importe d'abord une illustration"); return; } setBrush(false); l.fx.mask = +b.dataset.mask; l.fx.zoneUser = 1; if (l.fx.mask === 8 && !l.picks.length) setPicking(1); syncInspector(); refreshLayers(); commit(); });
  $("#invertChip").addEventListener("click", () => { const l = sel(); if (l) { l.fx.maskInvert = l.fx.maskInvert ? 0 : 1; syncInspector(); commit(); } });
  for (const b of $$("#accentZones [data-amask]")) b.addEventListener("click", () => { const l = sel(); if (!l) return; l.fx.accentMask = +b.dataset.amask; l.fx.accent = 1; if (l.fx.accentMask === 8 && !l.picks.length) setPicking(2); syncInspector(); commit(); });
  for (const [i, id] of ["wt", "wr", "wb", "wl"].entries()) { $("#" + id).addEventListener("input", e => { const l = sel(); if (l) { l.win[i] = +e.target.value / 100; $("#o-" + id).value = e.target.value + " %"; } }); $("#" + id).addEventListener("change", commit); }
  $("#pickTol").addEventListener("input", e => { const l = sel(); if (l) { l.pickTol = e.target.value / 100; $("#o-pickTol").value = e.target.value + " %"; } });
  $("#pickbtn").addEventListener("click", () => setPicking(ui.picking ? 0 : 1));
  $("#pickclear").addEventListener("click", () => { const l = sel(); if (l) { l.picks = []; renderSwatches(); commit(); } });
  $("#noteBtn").addEventListener("click", () => { $("#fxNote").hidden = !$("#fxNote").hidden; });
  /* the Finitions panel shows one thing at a time: the finish, its zone, its settings, the layers, the sheet of the card */
  const tabTop = {};
  function setTab(t) {
    const flow = $("#inspFlow"), sec = document.querySelector('#insp [data-pane="' + t + '"]'); if (!sec) return; if (ui.tab && ui.tab !== t) tabTop[ui.tab] = flow.scrollTop; const same = ui.tab === t; ui.tab = t;
    for (const b of $$("#inspTabs [data-tab]")) { const on = b.dataset.tab === t; b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; }
    for (const s of $$("#insp [data-pane]")) s.hidden = s !== sec; $("#inspCtx").hidden = t === "layers" || t === "sheet"; flow.scrollTop = same ? 0 : tabTop[t] || 0;
    if (t === "fx") renderEffects(); if (t === "sheet") renderSheet();
  }
  for (const b of $$("#inspTabs [data-tab]")) b.addEventListener("click", () => setTab(b.dataset.tab));
  $("#inspTabs").addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; const t = [...$("#inspTabs").children], i = t.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); const n = t[(i + (e.key === "ArrowRight" ? 1 : t.length - 1)) % t.length]; n.focus(); n.click(); });
  $("#fitBtn").addEventListener("click", () => { const r = $("#fitRow"); r.hidden = !r.hidden; });
  const NOWHEEL = !!(window.matchMedia && matchMedia("(hover: none)").matches), noWheel = t => NOWHEEL ? t.split(" · ").filter(p => !/^Molette/.test(p)).join(" · ") : t; /* a touch screen has no wheel */
  const HINT = noWheel("Glisser pour incliner · Molette pour zoomer");
  function setPicking(on) { ui.picking = on; if (on) setBrush(false); bench.classList.toggle("picking", !!on); $("#pickbtn").setAttribute("aria-pressed", String(!!on)); $("#hint").textContent = on ? "Clique sur la carte pour choisir une couleur (Maj + clic pour en ajouter)" : HINT; }
  function renderSwatches() { const el = $("#pickswatches"); el.innerHTML = ""; const l = sel(); if (!l) return; for (const c of l.picks) { const s = document.createElement("span"); s.className = "swatch"; s.style.background = `rgb(${Math.round(c[0]*255)},${Math.round(c[1]*255)},${Math.round(c[2]*255)})`; el.append(s); } }
  function layerUV(l, e) { const rect = card.getBoundingClientRect(); const u = (e.clientX - rect.left) / rect.width, v = (e.clientY - rect.top) / rect.height; const ca = aspect(), la = l.w / l.h; const hw = l.scale * ca / 2, hh = hw / la; const px = (u - l.x) * ca, py = (v - l.y); const r = -l.rot * Math.PI / 180; const A = l.adj || {}, rx = (px * Math.cos(r) - py * Math.sin(r)) * (A.fx === -1 ? -1 : 1), ry = (px * Math.sin(r) + py * Math.cos(r)) * (A.fy === -1 ? -1 : 1); return [rx / (2 * hw) + 0.5, ry / (2 * hh) + 0.5]; }
  function pickAt(e) {
    const l = sel(); if (!l || !l.analysis) return; const [lu, lv] = layerUV(l, e); if (lu < 0 || lu > 1 || lv < 0 || lv > 1) { toast("Clique à l'intérieur de l'illustration"); return; }
    const A = l.analysis; if (!A.data) { toast("L'image finit de se préparer, réessaie dans un instant"); return; } const ix = Math.min(A.w - 1, Math.floor(lu * A.w)), iy = Math.min(A.h - 1, Math.floor(lv * A.h)); const j = (iy * A.w + ix) * 4; const d = A.data; const col = [d[j] / 255, d[j+1] / 255, d[j+2] / 255];
    if (e.shiftKey && l.picks.length < 4) l.picks.push(col); else l.picks = [col];
    renderSwatches(); if (!e.shiftKey) setPicking(0); commit();
  }
  /* brush mask: paint white (finish) or black on a layer-space canvas */
  function brushCanvas(l) { if (!(l.maskImg instanceof HTMLCanvasElement) || !l.maskImg.dataset.brush) { const w = 1024, h = Math.round(1024 * l.h / l.w); const [c, x] = cv(w, h); c.dataset.brush = "1"; if (l.maskImg) x.drawImage(l.maskImg, 0, 0, w, h); else { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); } l.maskImg = c; } return l.maskImg; }
  function setBrush(on) { ui.brush = on; bench.classList.toggle("brushing", on); $("#brushBtn").setAttribute("aria-pressed", String(on || (sel() && sel().fx.mask === 4))); if (on) { setPicking(0); $("#hint").textContent = "Peins sur la carte · Gomme pour retirer · Échap pour terminer"; } else $("#hint").textContent = HINT; }
  /* a stroke is drawn as a chain of soft discs from the last point to this one, so a fast hand leaves no gaps; the hardness sets how far the edge fades */
  const brushUndo = []; let brushLast = null;
  function brushSnap(l) { const c = brushCanvas(l); const [k, x] = cv(c.width, c.height); x.drawImage(c, 0, 0); brushUndo.push({ id: l.id, c: k }); if (brushUndo.length > 12) brushUndo.shift(); $("#brushUndo").disabled = false; }
  function brushBack() { const s = brushUndo.pop(); $("#brushUndo").disabled = !brushUndo.length; if (!s) return false; const l = [...project.front.layers, ...project.back.layers].find(q => q.id === s.id); if (!l) return false; const c = brushCanvas(l), x = c.getContext("2d"); x.globalCompositeOperation = "copy"; x.drawImage(s.c, 0, 0, c.width, c.height); x.globalCompositeOperation = "source-over"; l.maskVersion++; ui.dirty = true; stackSoon(); return true; }
  function paintAt(l, e, first) {
    const c = brushCanvas(l); const x = c.getContext("2d"); const [lu, lv] = layerUV(l, e); const rpx = Math.max(1, ui.brushSize / 100 / l.scale * c.width * 0.5), px = lu * c.width, py = lv * c.height, hard = ui.brushHard == null ? 0.8 : ui.brushHard, col = ui.brushErase ? "0,0,0" : "255,255,255";
    if (first || !brushLast) { brushSnap(l); brushLast = [px, py]; }
    const dx = px - brushLast[0], dy = py - brushLast[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, rpx * 0.3)));
    for (let i = first ? 0 : 1; i <= n; i++) { const qx = brushLast[0] + dx * i / n, qy = brushLast[1] + dy * i / n; if (hard >= 0.99) { x.fillStyle = "rgb(" + col + ")"; x.beginPath(); x.arc(qx, qy, rpx, 0, Math.PI * 2); x.fill(); } else { const g = x.createRadialGradient(qx, qy, rpx * hard, qx, qy, rpx); g.addColorStop(0, "rgba(" + col + ",1)"); g.addColorStop(1, "rgba(" + col + ",0)"); x.fillStyle = g; x.beginPath(); x.arc(qx, qy, rpx, 0, Math.PI * 2); x.fill(); } }
    brushLast = [px, py]; l.maskVersion++; ui.dirty = true;
  }
  $("#brushBtn").addEventListener("click", () => { const l = sel(); if (!l) { toast("Importe d'abord une illustration"); return; } l.fx.mask = 4; l.fx.zoneUser = 1; brushCanvas(l); l.maskVersion++; setBrush(true); syncInspector(); refreshLayers(); });
  $("#brushErase").addEventListener("click", () => { ui.brushErase = !ui.brushErase; $("#brushErase").setAttribute("aria-pressed", String(ui.brushErase)); });
  $("#brushClear").addEventListener("click", () => { const l = sel(); if (!l) return; l.maskImg = null; brushCanvas(l); l.maskVersion++; ui.dirty = true; });
  $("#brushSize").addEventListener("input", e => { ui.brushSize = +e.target.value; $("#o-brushSize").value = e.target.value + " %"; });
  $("#brushHard").addEventListener("input", e => { ui.brushHard = +e.target.value / 100; $("#o-brushHard").value = e.target.value + " %"; });
  $("#brushUndo").addEventListener("click", () => { if (brushBack()) toast("Trait annulé"); });
  document.addEventListener("keydown", e => { if (ui.brush && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && brushUndo.length) { e.preventDefault(); e.stopImmediatePropagation(); brushBack(); } }, true);
  $("#fxNone").addEventListener("click", () => { const l = sel(); if (!l) return; applyPreset(l, "i-none"); syncInspector(); refreshLayers(); commit(); toast("Finition retirée de « " + l.name + " »"); });
  $("#refineReset").addEventListener("click", () => { const l = sel(); if (!l) return; l.fx.maskEdge = 0; l.fx.maskShift = 0; syncInspector(); ui.dirty = true; commit(); });
  $("#layerName").addEventListener("input", e => { const l = sel(); if (l) { l.name = e.target.value; refreshLayers(); } }); $("#layerName").addEventListener("change", commit);
  $("#layerVisible").addEventListener("change", e => { const l = sel(); if (l) { l.visible = e.target.checked; refreshLayers(); commit(); } });
  $("#layerBlend").addEventListener("change", e => { const l = sel(); if (l) { l.blend = e.target.value; commit(); } });
  $("#layerOpacity").addEventListener("input", e => { const l = sel(); if (l) { l.opacity = e.target.value / 100; $("#o-layerOpacity").value = e.target.value + " %"; } });
  $("#layerX").addEventListener("input", e => { const l = sel(); if (l) { l.x = e.target.value / 100; $("#o-layerX").value = e.target.value + " %"; } });
  $("#layerY").addEventListener("input", e => { const l = sel(); if (l) { l.y = e.target.value / 100; $("#o-layerY").value = e.target.value + " %"; } });
  $("#layerScale").addEventListener("input", e => { const l = sel(); if (l) { l.scale = e.target.value / 100; $("#o-layerScale").value = e.target.value + " %"; } });
  $("#layerRot").addEventListener("input", e => { const l = sel(); if (l) { l.rot = +e.target.value; $("#o-layerRot").value = e.target.value + "°"; } });
  for (const id of ["layerOpacity", "layerX", "layerY", "layerScale", "layerRot"]) $("#" + id).addEventListener("change", commit);
  for (const b of $$("[data-fit]")) b.addEventListener("click", () => { const l = sel(); if (l) { fitLayer(l, b.dataset.fit); syncInspector(); commit(); } });
  $("#layerDup").addEventListener("click", () => { const l = sel(); if (l) duplicateLayer(selDoc(), l.id); });
  $("#layerDel").addEventListener("click", () => { const l = sel(); if (l) removeLayer(selDoc(), l.id); });
  const bindKind = (id, kind, key, parse, after) => $("#" + id).addEventListener("input", e => { const l = sel(); if (!l || l.kind !== kind) return; l[kind][key] = parse ? parse(e.target.value, e.target) : e.target.value; if (after) after(l); regenSoon(l); });
  bindKind("txtText", "text", "text"); bindKind("txtFont", "text", "font"); bindKind("txtWeight", "text", "weight"); bindKind("txtSize", "text", "size", v => +v, () => { $("#o-txtSize").value = $("#txtSize").value + " %"; }); bindKind("txtSpacing", "text", "spacing", v => +v, () => { $("#o-txtSpacing").value = $("#txtSpacing").value; });
  bindKind("txtColor", "text", "color"); bindKind("txtStroke", "text", "stroke"); bindKind("txtStrokeW", "text", "strokeW", v => +v, () => { $("#o-txtStrokeW").value = $("#txtStrokeW").value; }); bindKind("txtAlign", "text", "align"); bindKind("txtUpper", "text", "upper", (v, t) => t.checked); bindKind("txtShadow", "text", "shadow", (v, t) => t.checked);
  bindKind("frStyle", "frame", "style"); bindKind("frColor", "frame", "color"); bindKind("frPanel", "frame", "panel"); bindKind("frWidth", "frame", "width", v => +v, () => { $("#o-frWidth").value = $("#frWidth").value + " %"; }); bindKind("frPanelA", "frame", "panelA", v => v / 100, () => { $("#o-frPanelA").value = $("#frPanelA").value + " %"; });
  bindKind("bgType", "bg", "type"); bindKind("bgC1", "bg", "c1"); bindKind("bgC2", "bg", "c2"); bindKind("bgAngle", "bg", "angle", v => +v, () => { $("#o-bgAngle").value = $("#bgAngle").value + "°"; });
  bindKind("bdShape", "badge", "shape"); bindKind("bdText", "badge", "text"); bindKind("bdColor", "badge", "color"); bindKind("bdTextColor", "badge", "textColor");
  $("#intensity").addEventListener("input", e => { ui.intensity = e.target.value / 100; $("#o-intensity").value = e.target.value + " %"; });
  $("#tilt").addEventListener("input", e => { ui.tilt = +e.target.value; $("#o-tilt").value = e.target.value + "°"; });
  /* ---- fluidity ----
     One regulator for every page. Whatever moves (the card that leans, the example of the home, a product that turns, an animation that plays) tells it how long each
     picture took; it then chooses how many pixels are drawn while things move, on a scale of five. At rest everything is drawn again at full resolution.
     It reacts within a dozen pictures when the display falls behind, and comes back up after a few quiet seconds. From the third step the light form (ui.low) also cuts
     the paper grain, the size of the shadows and of the textures of the mock-ups. When fewer pixels change nothing (a display held at 30 pictures a second, a busy
     processor), it stops lowering the picture for nothing. Nothing is measured at startup: no benchmark freezes the opening. */
  const PACE = [1, 0.85, 0.7, 0.55, 0.42], PACE_CARD = [3e6, 9e5, 6e5, 4e5, 2.4e5], PACE_3D = [6e6, 1.7e6, 1e6, 6e5, 3.4e5];
  const PERF_TXT = { auto: "Automatique : la netteté pendant les mouvements suit ce que ton ordinateur peut dessiner. À l'arrêt, tout redevient net.", autoLow: "Automatique : l'image est allégée pendant les mouvements pour rester fluide. À l'arrêt, tout redevient net.", autoSoft: "Automatique : ton navigateur dessine sans la carte graphique, l'image est allégée pendant les mouvements. Active l'accélération graphique dans les réglages du navigateur pour retrouver toute la fluidité.", quality: "Qualité : tout au plus fin, même si l'affichage ralentit.", fluid: "Fluide : image allégée pendant les mouvements, ombres simplifiées. À l'arrêt, tout redevient net." };
  const perf = { sum: 0, n: 0, max: 0, slow: 0, good: 0, lvl: 0, up: 0, wait: 0, from: null, log: {} };
  const paceLevel = () => ui.perf === "quality" ? 0 : ui.perf === "fluid" ? Math.max(3, perf.lvl) : perf.lvl;
  /* the resolution of a moving picture that would be w by h pixels at rest */
  function paceScale(w, h, solid) { if (ui.perf === "quality") return 1; const l = paceLevel(); return Math.min(PACE[l], Math.sqrt((solid ? PACE_3D : PACE_CARD)[l] / Math.max(1, w * h))); }
  function perfSync() { for (const b of $$("[data-perf-set]")) b.setAttribute("aria-pressed", String(b.dataset.perfSet === ui.perf)); const n = $("#perfNote"); if (n) n.textContent = PERF_TXT[ui.perf === "auto" && (ui.low || perf.lvl) ? (ui.soft ? "autoSoft" : "autoLow") : ui.perf] || ""; }
  function perfApply() {
    const was = ui.low; ui.low = ui.perf === "fluid" || (ui.perf === "auto" && (ui.autoLow || ui.soft)); document.documentElement.dataset.perf = ui.low ? "low" : "high"; perfSync();
    if (was !== ui.low) { try { resize(); mockInvalidate(true); } catch (e) {} ui.dirty = true; }
  }
  const perfZero = () => { perf.sum = perf.n = perf.max = 0; };
  function perfKeep() { try { localStorage.setItem("layrys-perf-auto", perf.lvl + ":" + Date.now()); } catch (e) {} }
  function setPerf(v) { if (!PERF_TXT[v] || v === "autoLow" || v === "autoSoft") return; ui.perf = v; perfZero(); if (v === "auto") { perf.slow = perf.good = perf.wait = 0; perf.from = null; } try { localStorage.setItem("layrys-perf", v); } catch (e) {} perfApply(); }
  function perfStep(l) { const was = perf.lvl; perf.lvl = Math.max(0, Math.min(4, l)); if (perf.lvl === was) return; perf.good = 0; perfKeep(); if (perf.lvl >= 2 && !ui.autoLow) { ui.autoLow = true; perfApply(); } else perfSync(); }
  /* dt: the time between two pictures of a movement, in milliseconds */
  function perfFeed(dt) {
    if (document.hidden || !(dt > 0)) { perfZero(); return; }
    { const g = perf.log[ui.page] || (perf.log[ui.page] = { ms: dt, n: 0, worst: 0 }); g.n++; g.ms += (Math.min(dt, 400) - g.ms) * (g.n < 20 ? 0.2 : 0.04); if (g.n > 5) g.worst = Math.max(g.worst * 0.998, dt); }
    if (ui.perf === "quality") return;
    /* a picture that takes more than 0.4 s: once, it is something being prepared; three times in a row, it is a machine that cannot follow */
    if (dt > 400) { perfZero(); if (++perf.slow >= 3) { perf.slow = 0; perfStep(perf.lvl + 2); } return; }
    perf.slow = Math.max(0, perf.slow - 0.34); perf.sum += dt; perf.n++; perf.max = Math.max(perf.max, dt); if (perf.n < 9 || perf.sum < 150) return;
    const avg = (perf.sum - perf.max) / (perf.n - 1), now = performance.now(); /* the longest is left aside: a surface being prepared, a picture arriving */ perfZero();
    if (avg > 21.5) {
      perf.good = 0; if (perf.up && now - perf.up < 6000) { perf.wait = now + 60000; perf.up = 0; } if (now < (perf.mute || 0)) return;
      if (perf.from && perf.lvl - perf.from.l >= 2 && !ui.soft && avg > perf.from.ms * 0.96) { perf.mute = now + 45000; const l = perf.from.l; perf.from = null; perfStep(l); return; } /* fewer pixels changed nothing */
      if (!perf.from) perf.from = { l: perf.lvl, ms: avg }; perfStep(perf.lvl + (avg > 40 ? 2 : 1));
    } else { perf.from = null; if (avg < 18.2 && perf.lvl > (ui.soft ? 3 : 0) && ++perf.good >= 26 && now > perf.wait) { perf.up = now; perfStep(perf.lvl - 1); } else if (avg >= 18.2) perf.good = Math.max(0, perf.good - 1); }
  }
  /* what draws the pages, and how fast: shown in the display menu, and copied to be sent when something is slow */
  function perfReport() {
    let gpu = "inconnue", v = ""; try { const g = CORE.gl, dx = g.getExtension("WEBGL_debug_renderer_info"); gpu = String(g.getParameter(dx ? dx.UNMASKED_RENDERER_WEBGL : g.RENDERER)); v = CORE.canvas.getContext("webgl2") ? "WebGL 2" : "WebGL 1"; } catch (e) {}
    const names = { accueil: "Accueil", atelier: "Finitions", image: "Image", creation: "Création", maquettes: "Maquettes", studio: "Studio" }, L = [];
    L.push("Carte graphique : " + gpu + (v ? " (" + v + ")" : "")); L.push("Écran : " + screen.width + " × " + screen.height + ", échelle " + (window.devicePixelRatio || 1) + ", fenêtre " + innerWidth + " × " + innerHeight); L.push("Processeur : " + (navigator.hardwareConcurrency || "?") + " cœurs" + (navigator.deviceMemory ? ", mémoire " + navigator.deviceMemory + " Go ou plus" : ""));
    L.push("Réglage : " + ({ auto: "Automatique", quality: "Qualité", fluid: "Fluide" })[ui.perf] + ", netteté en mouvement " + Math.round(PACE[paceLevel()] * 100) + " %" + (ui.low ? ", forme allégée" : ""));
    for (const k in perf.log) { const g = perf.log[k]; if (g.n > 12) L.push((names[k] || k) + " : " + Math.round(1000 / g.ms) + " images par seconde (" + g.ms.toFixed(0) + " ms, au pire " + g.worst.toFixed(0) + " ms)"); }
    return L;
  }
  function perfPanel() { const el = $("#perfInfo"); if (el) { const L = perfReport(); if (!Object.values(perf.log).some(g => g.n > 12)) L.push("Vitesse : bouge une carte ou une maquette, puis rouvre ce menu."); el.textContent = L.join("\n"); } }
  { const b = $("#perfCopy"); if (b) b.addEventListener("click", async () => { perfPanel(); const t = "LAYRIS, diagnostic de fluidité\n" + perfReport().join("\n") + "\nNavigateur : " + navigator.userAgent; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const x = document.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; document.body.append(x); x.select(); try { ok = document.execCommand("copy"); } catch (e2) {} x.remove(); } toast(ok ? "Diagnostic copié : colle-le dans la conversation." : "La copie est refusée par le navigateur : sélectionne le texte du cadre."); }); }
  { let v = "auto", a = ""; try { v = localStorage.getItem("layrys-perf") || "auto"; a = localStorage.getItem("layrys-perf-auto") || ""; } catch (e) {} ui.perf = PERF_TXT[v] && v !== "autoLow" && v !== "autoSoft" ? v : "auto"; if (params.get("perf") === "low") ui.perf = "fluid"; else if (params.get("perf") === "high") ui.perf = "quality";
    /* a slow machine found earlier starts light at once; the measure is taken again after a week */
    { const q = a.split(":"), l = +q[0]; if (l > 0 && l <= 4 && Date.now() - (+q[1] || 0) < 7 * 864e5) perf.lvl = l; else if (ui.soft) perf.lvl = 4; else { let g = ""; try { const dx = CORE.gl.getExtension("WEBGL_debug_renderer_info"); g = String(CORE.gl.getParameter(dx ? dx.UNMASKED_RENDERER_WEBGL : CORE.gl.RENDERER)); } catch (e) {} if (/intel|uhd|iris|mali|adreno|powervr|radeon\(tm\) graphics|radeon graphics|vega \d/i.test(g) && !/arc\(?/i.test(g)) perf.lvl = 1; } /* a graphics chip built into the processor starts one step down */ ui.autoLow = perf.lvl >= 2; }
    for (const b of $$("[data-perf-set]")) b.addEventListener("click", () => setPerf(b.dataset.perfSet)); perfApply(); }
  $("#stock").addEventListener("change", e => { for (const doc of allDocs()) doc.stock = e.target.value; invalidateThumbs(); commit(); });
  $("#core").addEventListener("change", e => { project.print.core = e.target.value; applyCore(); commit(); });
  function applyCore() { card.style.setProperty("--core-color", CORE_COLORS[project.print.core] || "#26262b"); }
  function applyEdge() { card.classList.remove("edge-gold", "edge-silver", "edge-black", "edge-red"); if (project.edge) card.classList.add("edge-" + project.edge); }
  $("#edge").addEventListener("change", e => { project.edge = e.target.value; applyEdge(); commit(); });
  $("#coatKind").addEventListener("change", e => { project.coatKind = e.target.value; applyCoat(); commit(); });
  $("#coat").addEventListener("input", e => { project.coat = +e.target.value; $("#o-coat").value = e.target.value + " %"; applyCoat(); }); $("#coat").addEventListener("change", commit);
  /* the texture of the card stock: its strength and its kind, for each face. A save from before the two faces had their own settings gets the light one of the back */
  function grainSet(d) { project.grainV = d.grainV == null ? 60 : clamp(+d.grainV || 0, 0, 100); project.grainT = clamp(Math.round(+d.grainT || 0), 0, 3); project.grainTV = clamp(Math.round(+d.grainTV || 0), 0, 3); }
  for (const k of ["grain", "grainV"]) { $("#" + k).addEventListener("input", e => { project[k] = +e.target.value; $("#o-" + k).value = e.target.value + " %"; applyCoat(); for (const c of project.cards) stale(c); ui.dirty = true; }); $("#" + k).addEventListener("change", commit); }
  for (const k of ["grainT", "grainTV"]) $("#" + k).addEventListener("change", e => { project[k] = +e.target.value; applyCoat(); grainTouch(); commit(); });
  /* the card stock texture, face by face. A face switched off shows none, on the stage and in every picture made from the card */
  function grainTouch() { for (const doc of allDocs()) for (const l of doc.layers) if (l.kind === "back") regen(l); for (const c of project.cards) stale(c); grainUi(); try { mockInvalidate(false); } catch (e) {} invalidateThumbs(); ui.dirty = true; }
  function grainUi() { for (const [on, id, t] of [["grainFront", "grain", "grainT"], ["grainBack", "grainV", "grainTV"]]) { const v = project[on] !== false; $("#" + on).checked = v; $("#" + id).disabled = $("#" + t).disabled = !v; $("#" + id).value = project[id] ?? (id === "grain" ? 50 : 60); $("#o-" + id).value = $("#" + id).value + " %"; $("#" + t).value = String(project[t] || 0); } }
  for (const k of ["grainFront", "grainBack"]) $("#" + k).addEventListener("change", e => { project[k] = e.target.checked; applyCoat(); grainTouch(); commit(); });
  function applyCoat() { const k = project.coatKind; const v = project.coat / 100; /* a film smooths the paper: the grain shows most on a bare or matte card */ PAPER[0] = project.grainFront === false ? 0 : clamp((project.grain ?? 50) / 100, 0, 1) * (k === "gloss" ? 0.6 : k === "satin" ? 0.8 : k === "matte" ? 1 : 1.15); PAPER[1] = project.grainBack === false ? 0 : clamp((project.grainV ?? 60) / 100, 0, 1) * 1.25; /* the back is never laminated with a gloss film: its grain shows whatever the front */ PAPER_KIND[0] = project.grainT || 0; PAPER_KIND[1] = project.grainTV || 0; const f = k === "none" ? 0 : k === "matte" ? 0.15 : k === "satin" ? 0.5 : 1; for (const doc of allDocs()) doc.coat = v * (doc.id === "back" ? Math.min(f, 0.12) : f); /* the back of a card is matte whatever the front */ $("#stockBtn").innerHTML = `Carton <small>0,33 mm · ${({ gloss: "brillant", satin: "satiné", matte: "mat", none: "sans vernis" })[k]}</small>`; }
  $("#marks").addEventListener("change", e => { ui.marks = e.target.checked; card.classList.toggle("show-marks", ui.marks); resize(); });
  { const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === "1"; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} };
    ui.hoverTilt = get("layrys-tilt", true); ui.autoRot = get("layrys-auto", false); $("#hoverTilt").checked = ui.hoverTilt; $("#autoRot").checked = ui.autoRot;
    $("#hoverTilt").addEventListener("change", e => { ui.hoverTilt = e.target.checked; put("layrys-tilt", ui.hoverTilt); if (!ui.hoverTilt) interactEnd(true); });
    $("#autoRot").addEventListener("change", e => { ui.autoRot = e.target.checked; put("layrys-auto", ui.autoRot); if (!ui.autoRot) interactEnd(true); ui.dirty = true; }); }
  function syncGlobalsToUI() { glareSync(); $("#stock").value = project.front.stock; $("#edge").value = project.edge; $("#coatKind").value = project.coatKind; $("#core").value = project.print.core; $("#coat").value = project.coat; $("#o-coat").value = project.coat + " %"; grainUi(); for (const doc of allDocs()) for (const l of doc.layers) if (l.kind === "back" && l.src) regen(l); $("#bleed").value = project.print.bleed; $("#safe").value = project.print.safe; $("#dpi").value = project.print.dpi; $("#backC1").value = project.backStyle.c1; $("#backC2").value = project.backStyle.c2; $("#backText").value = project.backStyle.text || ""; applyCoat(); applyCore(); applyEdge(); renderBacks(); }

  /* ---- back of card ---- */
  function ensureBackLayer() { let l = project.back.layers.find(x => x.kind === "back"); if (!l) { l = newLayer("back", "Motif du dos"); applyPreset(l, project.backStyle.style === "official" ? "i-none" : "h-rainbow"); regen(l); project.back.layers.unshift(l); } return l; }
  fileOf({ src: BACK_OFFICIAL_SRC }).then(pictureOf).then(im => { backCanvas.img = im; for (const doc of allDocs()) for (const l of doc.layers) if (l.kind === "back") regen(l); renderBacks(); ui.dirty = true; }).catch(() => toast("Le dos officiel n'a pas pu être chargé. Recharge la page."));
  /* size of the pattern, border, emblem, second line: kept with the back, and undone with the rest */
  function backOptUi() { const b = project.backStyle; $("#backScale").value = b.scale || 100; $("#o-backScale").value = (b.scale || 100) + " %"; $("#backFrame").value = b.frame || "single"; $("#backEmblem").value = b.emblem || "star"; if (document.activeElement !== $("#backSub")) $("#backSub").value = b.sub === undefined ? "TRADING CARD" : b.sub; $("#backSub").closest("label").hidden = !b.text; }
  for (const [id, l] of [["backFrame", BACK_FRAMES], ["backEmblem", BACK_EMBLEMS]]) for (const [v, t] of l) $("#" + id).add(new Option(t, v));
  { let tm = 0; const put = (k, v, now) => { project.backStyle[k] = v; backOptUi(); regenSoon(ensureBackLayer()); clearTimeout(tm); tm = setTimeout(() => { renderBacks(); syncBacks(); commit(); }, now ? 0 : 260); };
    $("#backScale").addEventListener("input", e => put("scale", +e.target.value)); $("#backFrame").addEventListener("change", e => put("frame", e.target.value, 1)); $("#backEmblem").addEventListener("change", e => put("emblem", e.target.value, 1)); $("#backSub").addEventListener("input", e => put("sub", e.target.value.slice(0, 32))); }
  function renderBacks() {
    if ($("#backFold").hidden || ui.page !== "atelier") { ui.backsLate = true; return; } ui.backsLate = false; /* eight backs to draw: only when they are looked at */
    const el = $("#backs"); el.innerHTML = ""; const ca = aspect(); { const off = project.backStyle.style === "official"; $("#backC1").closest(".kv").hidden = off; $("#backText").closest("label").hidden = off; $("#backMore").hidden = off; backOptUi(); }
    for (const [id, label] of BACK_STYLES) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(project.backStyle.style === id)); const c = backCanvas(id, project.backStyle.c1, project.backStyle.c2, project.backStyle.text, ca, project.backStyle); const small = document.createElement("canvas"); small.width = 112; small.height = Math.round(112 / ca); small.getContext("2d").drawImage(c, 0, 0, small.width, small.height); const s = document.createElement("span"); s.textContent = label; b.append(small, s); b.addEventListener("click", () => { project.backStyle.style = id; const l = ensureBackLayer(); regen(l); renderBacks(); syncBacks(); selectLayer("back", l.id); ui.dirty = true; commit(); }); el.append(b); }
  }
  for (const [id, key] of [["backC1", "c1"], ["backC2", "c2"], ["backText", "text"]]) $("#" + id).addEventListener("input", e => { project.backStyle[key] = e.target.value; const l = ensureBackLayer(); regenSoon(l); clearTimeout(ui.backsTimer); ui.backsTimer = setTimeout(() => { renderBacks(); syncBacks(); }, 200); });
  function setFace(f) {
    const prev = ui.face; ui.face = f; for (const b of $$("[data-face]")) b.setAttribute("aria-pressed", String(b.dataset.face === f));
    flipEl.style.setProperty("--flip", f === "back" ? "180deg" : "0deg"); if (prev !== f) ui.flipping = performance.now() + 950;
    if (f === "back") { ensureBack(); ensureBackLayer(); ui.selDoc = "back"; if (!project.back.layers.find(l => l.id === ui.selId)) ui.selId = project.back.layers[project.back.layers.length - 1]?.id || null; }
    else { ui.selDoc = "front"; if (!project.front.layers.find(l => l.id === ui.selId)) ui.selId = project.front.layers[project.front.layers.length - 1]?.id || null; }
    $("#dims").textContent = `${fmtDims().w} × ${fmtDims().h} mm / ${f === "back" ? "verso" : "recto"} / 0,33 mm`;
    refreshLayers(); syncInspector(); if (ui.compare) updateCmp(); ui.dirty = true; if (ui.page === "image") imgSync();
  }
  for (const b of $$("[data-face]")) b.addEventListener("click", () => setFace(b.dataset.face));
  $("#flipBtn").addEventListener("click", () => setFace(ui.face === "back" ? "front" : "back"));

  /* ---- pages ---- */
  const PAGE_TEXT = { accueil: ["Accueil", "Reprends ta carte, ouvre une autre page ou suis le tutoriel."], format: ["Format", "Choisis la taille de la carte et son carton. Tout le reste s'y adapte."], image: ["Illustration", "Choisis l'image de la carte, puis cadre-la."], studio: ["Studio", "Filme ta carte : un mouvement, un décor, des effets, puis la vidéo."], creation: ["Cadre et texte", "Option : un cadre, un nom, des textes, si ton illustration n'en a pas."], guide: ["Guide", "Le tutoriel complet, puis les repères d'une carte réussie."], atelier: ["Finitions", "Choisis une finition et sa zone. Incline la carte pour examiner le reflet."], serie: ["Série", "La liste des cartes de ton jeu : noms, raretés et exemplaires à imprimer."], plans: ["Impression", "Plans de découpe à l'échelle, marges et contrôle avant impression."], maquettes: ["Maquettes", "Manipule tes cartes en volume : blocs acryliques, cadres, slab, boosters."] };
  const STEPS = ["format", "image", "atelier", "serie", "plans"];
  /* the sidebar lists every page, by group; on a phone the bar holds four spaces and the pages of a space are tabs in the header */
  const SPACES = { carte: ["format", "image", "atelier", "creation"], serie: ["serie"], plans: ["plans"], presenter: ["maquettes", "studio"] };
  const NEXT_PAGE = { format: "image", image: "atelier", atelier: "serie", creation: "serie", serie: "plans" };
  const spaceOf = p => { for (const k in SPACES) if (SPACES[k].includes(p)) return k; return ""; };
  function spaceTab(k) { let t = ""; try { t = localStorage.getItem("layrys-tab-" + k) || ""; } catch (e) {} return SPACES[k].includes(t) ? t : SPACES[k][0]; }
  function setPage(p) {
    const was = ui.page; if (was !== p) undoMark(was); ui.page = p; ui.opened = true; const sp = spaceOf(p); try { if (STEPS.includes(p)) localStorage.setItem("layrys-step", p); if (sp) localStorage.setItem("layrys-tab-" + sp, p); } catch (e) {} for (const b of $$("[data-page]")) { const on = b.dataset.page === p; b.setAttribute("aria-pressed", String(on)); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
    for (const b of $$(".brand")) { if (p === "accueil") b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
    for (const b of $$("[data-space]")) { const on = b.dataset.space === sp; b.setAttribute("aria-pressed", String(on)); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
    { const tabs = $("#pageTabs"), many = !!sp && SPACES[sp].length > 1; tabs.hidden = !many; $(".top").dataset.tabs = many ? "1" : "0"; for (const b of tabs.children) b.hidden = b.dataset.sp !== sp; }
    if (innerWidth <= 760) { const act = $('.nav [aria-pressed="true"]'); if (act && act.scrollIntoView) act.scrollIntoView({ inline: "nearest", block: "nearest" }); }
    for (const id of ["accueil", "format", "image", "studio", "creation", "guide", "atelier", "serie", "plans", "maquettes"]) $("#page-" + id).hidden = id !== p;
    { const sp = $("#stagePanel"); if (p === "image") $("#imageStageHost").append(sp); else if (p === "creation") $("#creationStageHost").append(sp); else if (p === "atelier") $("#atelierStageHost").append(sp); } /* the card follows the page that works on it */
    emptySync(); if (p === "accueil") renderHome(); if (p === "creation") crSync(); if (p === "format") fmtViz(); if (p === "image") splitSet(ui.split);
    if (was === "studio" && p !== "studio") studioLeave(); if (p === "studio") studioEnter();
    $("#stagePanel").dataset.step = p; if (p !== "image") $("#stageMode").hidden = true; if (p === "creation" && ui.view !== 0) { const b0 = $('[data-view="0"]'); if (b0) b0.click(); }
    if (was === "image" && p !== "image") { ui.imgMove = false; stageMode("img"); bench.style.cursor = ""; imgSync(); interactEnd(true); }
    if (p === "image") { ui.imgMove = true; stageMode("img"); if (ui.view !== 0) { const b0 = $('[data-view="0"]'); if (b0) b0.click(); } renderLib(); imgSync(); interactEnd(true); }
    $("#pageTitle").textContent = PAGE_TEXT[p][0]; $("#pageSub").textContent = PAGE_TEXT[p][1]; document.title = PAGE_TEXT[p][0] + " · LAYRIS";
    { const to = NEXT_PAGE[p], nx = $("#pageNext"); nx.hidden = !to; if (to) { nx.dataset.to = to; $("#pageNextT").textContent = PAGE_TEXT[to][0]; nx.title = "Continuer vers " + PAGE_TEXT[to][0]; nx.setAttribute("aria-label", nx.title); } } /* one quiet way forward, where there is a natural one */
    if (p === "maquettes") mockEnter(); else mockLeave();
    if (p === "atelier") { renderEffects(); renderCardList(); renderSheet(); }
    if (p === "plans") { renderDieline(); renderPreflight(); renderPrintPanel(); }
    if (p === "serie") renderSeries(true);
    railSync(); resize(); ui.dirty = true; window.scrollTo(0, 0); undoOpen(p, was);
  }
  for (const b of $$("[data-page]")) b.addEventListener("click", () => setPage(b.dataset.page));
  for (const b of $$("[data-space], [data-open-space]")) b.addEventListener("click", () => { setPage(spaceTab(b.dataset.space || b.dataset.openSpace)); const m = $(".main .page:not([hidden])"); if (m) m.scrollTop = 0; });
  $("#pageTabs").addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; const t = [...$("#pageTabs").children].filter(b => !b.hidden), i = t.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); const n = t[(i + (e.key === "ArrowRight" ? 1 : t.length - 1)) % t.length]; n.focus(); n.click(); });
  $("#toPlans").addEventListener("click", () => { const k = project.mock.product; project.dieline.kind = (k === "booster" || k === "display" || k === "etb" || k === "deckbox") ? k : "card"; renderDielineOpts(); setPage("plans"); });

  /* ---- light and angle ---- */
  const LAMP = { studio: "#fff1cf", soft: "#fff8ea", spot: "#ffffff", warm: "#ffc46b", cold: "#a9d4ff", vitrine: "#ffd9a0", candle: "#ff9a3c", uv: "#8a5cff", dark: "#20362a" };
  function renderLights() {
    for (const el of [$("#lightMenu")]) {
      if (!el) continue; el.innerHTML = ""; const lab = document.createElement("span"); lab.className = "lights__label"; lab.innerHTML = ICO("sun", 1) + "Lumière"; el.append(lab); let lastKind = "";
      for (const [id, label, small, def] of LIGHTS) {
        const kind = def.env ? "env" : def.kind; if (lastKind && kind !== lastKind) { const sep = document.createElement("span"); sep.className = "sep"; el.append(sep); } lastKind = kind;
        const b = document.createElement("button"); b.type = "button"; b.dataset.light = id; b.title = small ? label + " : " + small : label; b.setAttribute("aria-pressed", String(ui.light === id));
        const i = document.createElement("i"); i.style.setProperty("--lamp", LAMP[id] || (def.warm > 0.2 ? "#ffd08a" : def.warm < -0.2 ? "#b5d8ff" : "#fff1cf")); const t = label.replace("Fixe · ", "").replace("Animée · ", "");
        b.append(i, t.charAt(0).toUpperCase() + t.slice(1)); b.addEventListener("click", () => setLight(id)); el.append(b);
      }
    }
  }
  function setLight(id) { ui.light = id; const [, label, small] = LIGHTS.find(l => l[0] === id) || LIGHTS[0]; $("#lightName").textContent = small ? label + " · " + small : label; renderLights(); closeMenus(); interacting = false; interactEnd(true); ui.dirty = true; mockDirty(); mlSync(); }
  renderLights();
  function setAngle(i) { ui.angle = (i + ANGLES.length) % ANGLES.length; $("#angName").textContent = ANGLES[ui.angle][0]; interactEnd(true); }
  $("#angPrev").addEventListener("click", () => setAngle(ui.angle - 1)); $("#angNext").addEventListener("click", () => setAngle(ui.angle + 1));

  /* ---- packaging ---- */
  function snapshotDoc(doc, px, pointer = [0.35, 0.7], tilt = [-0.18, 0.1], o = {}) { if (!T) return ""; const a = o.aspect || aspect(); thumbCanvas.width = px; thumbCanvas.height = Math.round(px / a); T.renderDoc(doc, { pointer, tilt, aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 0, ...o }); return thumbCanvas.toDataURL("image/jpeg", 0.9); }
  function packDoc() {
    const p = project.pack; const ca = p.boosterW / p.boosterH; const art = project.front.layers.find(l => l.kind === "image" && l.visible && l.src)?.src || null;
    if (!ui.packLayer) ui.packLayer = newLayer("image", "Booster"); const l = ui.packLayer;
    setSrc(l, packCanvas({ title: p.title, sub: p.sub, cards: p.cards, c1: p.boxColor, c2: "#3a2f6b" }, art, ca)); l.scale = 1; l.x = 0.5; l.y = 0.5; applyPreset(l, p.finish); l.fx.mask = 0;
    return { id: "pack", layers: [l], stock: p.boxColor, coat: 0.5 };
  }
  /* closed display boxes as published: 36 packs 133 x 121 x 75 (retail listing), 30 packs 208 x 127 x 74 (maker), 24 packs 145 x 116 x 64 (retail listing). Smaller counts have no published size */
  /* the display of the cutting plan is the one of the mock-up: same boosters, same columns, same size. As long as nobody typed other sizes, it follows the number of boosters */
  function boxDims(packs) { const p = project.pack, D = MockScenes.displayDims({ w: p.boosterW, h: p.boosterH, packs }, ((project.mock.opts || {}).display || {}).cols); return [D.TW, D.hb, D.TD]; }
  const boxIs = a => { const k = project.dieline; return k.boxW === a[0] && k.boxH === a[1] && k.boxD === a[2]; };
  /* a project saved with the upright display of the earlier versions: its plan takes the sizes of the box that lies flat, and the picture given for its header goes on the new one. Sizes typed by hand stay */
  function boxRenew() {
    const p = project.pack, N = Math.max(1, Math.round(p.packs || 24)), cols = Math.min(N, +((project.mock.opts || {}).display || {}).cols || (N <= 12 ? 1 : N <= 24 || N === 36 ? 2 : 3)), k = project.dieline, a = project.mock.art;
    if ([[Math.round(cols * (p.boosterW - 0.5) + 1), Math.round(p.boosterH + 4), Math.max(30, Math.round(Math.ceil(N / cols) * 4 + 3))], [135, 122, 74], [134, 121, 51]].some(boxIs)) [k.boxW, k.boxH, k.boxD] = boxDims(N);
    if (a && a["display.lid"]) { if (!a["display.top"]) a["display.top"] = a["display.lid"]; delete a["display.lid"]; }
  }
  function boxFollow(change) { const own = !boxIs(boxDims(project.pack.packs)) && !boxIs([135, 122, 74]) && !boxIs([134, 121, 51]); change(); if (own) return; const [w, h, d] = boxDims(project.pack.packs), k = project.dieline; k.boxW = w; k.boxH = h; k.boxD = d; packSync(); }
  for (const [id, key, num] of [["packTitle", "title", 0], ["packSub", "sub", 0], ["packsPerBox", "packs", 1], ["boxColor", "boxColor", 0], ["packFinish", "finish", 0]]) $("#" + id).addEventListener("change", e => { if (key === "packs") boxFollow(() => { project.pack.packs = Math.max(1, +e.target.value || 1); }); else project.pack[key] = num ? Math.max(1, +e.target.value || 1) : e.target.value; autosave(); if (ui.page === "plans") { renderDieline(); renderPreflight(); } });

  /* ---- dielines ---- */
  const DIELINE_OPTS = [["card", "Carte"], ["booster", "Booster"], ["display", "Display"], ["etb", "Coffret"], ["deckbox", "Deck box"]];
  const boxOf = k => k === "display" ? [project.dieline.boxW, project.dieline.boxH, project.dieline.boxD] : k === "etb" ? [191, 165, 89] : [72, 95, 45];
  function snapshotArtwork(doc, px, bleed) { if (!T) return null; const d = fmtDims(); const c = renderDocMM(doc, d.w, d.h, bleed, px / ((d.w + 2 * bleed) / 25.4), { view: 0 }); return c ? c.toDataURL("image/jpeg", 0.85) : null; }
  /* the display of the plan: the shape of the mock-up, at the sizes of the plan */
  function displayPlan() { const p = project.pack; return { ...MockScenes.displayDims({ w: p.boosterW, h: p.boosterH, packs: p.packs }, ((project.mock.opts || {}).display || {}).cols), ...MockScenes.displayShape(...boxOf("display").map(v => Math.max(5, v))) }; }
  function currentDieline(withArt) {
    const d = fmtDims(); const pr = project.print; const k = project.dieline.kind; const p = project.pack; const hasBack = project.back.layers.some(l => l.visible && l.src);
    if (k === "card") { let img = null; if (withArt === "sheet") { const s = plSheet(); img = s[0]; currentDieline.said = s[1]; } else if (withArt) img = snapshotArtwork(project.front, 300, pr.bleed); return cardDieline(d.w, d.h, d.r, pr.bleed, pr.safe, { image: img, screen: withArt === "sheet" || currentDieline.screen }); }
    const quick = withArt === "sheet"; if (quick) withArt = true;
    if (k === "display") { const D = displayPlan(), dpi = quick ? 130 : 300; return displayDieline(D, pr.bleed, pr.safe, { image: withArt ? flatDisplayCanvas(D, displayFaces(D, dpi / MM_PER_IN), pr.bleed, dpi, p.boxColor).toDataURL("image/jpeg", quick ? 0.85 : 0.92) : null }); }
    const art = withArt ? snapshotDoc(project.front, 300, [0.5, 0.5], [0, 0]) : null;
    if (k === "booster") return boosterDieline(p.boosterW, p.boosterH, p.crimp, p.fin, pr.bleed, pr.safe, { image: art, back: withArt && hasBack ? snapshotDoc(project.back, 300, [0.5, 0.5], [0, 0]) : null });
    const dims = boxOf(k); return tuckBoxDieline(dims[0], dims[1], dims[2], pr.bleed, pr.safe, { image: art, sideColor: withArt ? p.boxColor : null, title: withArt ? p.title : null });
  }
  function renderDieline() {
    const view = $("#dielineView"), art = !!project.dieline.showArt, rd = !art || plansReady(); if (!rd) plansSoon(); currentDieline.said = ""; currentDieline.screen = true; let r; try { r = currentDieline(art && rd ? "sheet" : false); } finally { currentDieline.screen = false; } view.innerHTML = r.svg; const svg = view.querySelector("svg"); if (svg) { svg.removeAttribute("width"); svg.removeAttribute("height"); svg.style.width = "100%"; }
    const k = project.dieline.kind; const d = fmtDims(); const p = project.pack; const dims = boxOf(k);
    $("#dlTitle").textContent = { card: "Carte", booster: "Booster déplié", display: "Display déplié", etb: "Coffret déplié", deckbox: "Deck box dépliée" }[k];
    $("#dlFoot").textContent = `Feuille ${r.wmm.toFixed(0)} × ${r.hmm.toFixed(0)} mm · fond perdu ${project.print.bleed} mm · sécurité ${project.print.safe} mm · SVG ≈ ${(r.svg.length / 1024).toFixed(0)} Ko`;
    $("#dlDims").textContent = k === "card" ? `${d.w} × ${d.h} mm` : k === "booster" ? `${p.boosterW} × ${p.boosterH} mm` : `${dims[0]} × ${dims[1]} × ${dims[2]} mm`;
    $("#dlDimsNote").textContent = k === "card" ? `Format fini, angles r ${d.r} mm, épaisseur 0,33 mm. Fichier avec fond perdu : ${d.w + 2 * project.print.bleed} × ${d.h + 2 * project.print.bleed} mm.` : k === "booster" ? `Dimensions du sachet mesuré à plat. Film ${2 * p.boosterW + p.fin} × ${p.boosterH} mm.` : k === "display" ? "Une seule pièce, collée aux quatre coins. Le dessus se relève, se détache le long de la prédécoupe et se plie en deux : c'est le fronton. Dimensions prises aux plis, sans l'épaisseur du carton." : "Boîte à rabats (straight tuck end), dimensions intérieures.";
    const stack = (p.cards * 0.33).toFixed(2).replace(".", ","); const fits = k === "booster" ? (p.boosterW - 2 * 3 >= d.w && p.boosterH - 2 * p.crimp - 2 >= d.h) : true;
    $("#stackNote").textContent = `Pile : ${p.cards} × 0,33 mm = ${stack} mm. Format des cartes : ${d.w} × ${d.h} mm.` + (k === "booster" ? (fits ? ` La pile tient avec ${((p.boosterW - d.w) / 2).toFixed(1).replace(".", ",")} mm de jeu par côté.` : " Attention : le sachet est trop petit pour les cartes.") : "");
    $("#dlBooster").hidden = k !== "booster"; $("#dlBox").hidden = k !== "display";
    $("#plShown").textContent = k !== "card" ? "Le plan de l'emballage déplié, à l'échelle." : !project.dieline.showArt ? "Les lignes de la carte, sans visuel." : (currentDieline.said || "Le visuel du recto, avec ses repères.");
    { const f = plFind(ui.plSel); $("#plMode").hidden = !(k === "card" && project.dieline.showArt && f && f.pl && f.pl.kind !== "visuel"); view.classList.toggle("is-alone", !$("#plMode").hidden && ui.plMode === "alone"); }
    for (const b of $$("#dlArtSeg [data-art]")) b.setAttribute("aria-pressed", String((b.dataset.art === "1") === !!project.dieline.showArt));
  }
  /* the fields of the booster and of its box, and the kind of plan the menu will export */
  function packSync() { const p = project.pack, k = project.dieline; $("#packTitle").value = p.title; $("#packSub").value = p.sub; $("#packsPerBox").value = p.packs; $("#cardsPerPack").value = p.cards; $("#boxColor").value = p.boxColor; $("#packFinish").value = PRESET_BY_ID[p.finish] ? p.finish : "h-oil"; for (const f of ["boosterW", "boosterH", "crimp", "fin"]) $("#" + f).value = p[f]; for (const f of ["boxW", "boxH", "boxD"]) $("#" + f).value = k[f]; planKind(); }
  const planSlug = k => slugify((DIELINE_OPTS.find(o => o[0] === k) || DIELINE_OPTS[0])[1]); /* the name read on the button is the name of the file */
  function planKind() { const n = (DIELINE_OPTS.find(o => o[0] === project.dieline.kind) || DIELINE_OPTS[0])[1].toLowerCase(); for (const el of $$("[data-plankind]")) el.textContent = n; }
  function renderDielineOpts() { const el = $("#dielineOpts"); el.innerHTML = ""; for (const [id, name] of DIELINE_OPTS) { const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.setAttribute("aria-pressed", String(project.dieline.kind === id)); b.addEventListener("click", () => { project.dieline.kind = id; renderDielineOpts(); renderDieline(); planKind(); autosave(); }); el.append(b); } }
  for (const [id, obj, key] of [["bleed", "print", "bleed"], ["safe", "print", "safe"], ["dpi", "print", "dpi"], ["boosterW", "pack", "boosterW"], ["boosterH", "pack", "boosterH"], ["crimp", "pack", "crimp"], ["fin", "pack", "fin"], ["boxW", "dieline", "boxW"], ["boxH", "dieline", "boxH"], ["boxD", "dieline", "boxD"]]) $("#" + id).addEventListener("change", e => { const v = +e.target.value; if (!isFinite(v) || e.target.value === "" || v < 0) { e.target.value = project[obj][key]; return; } if (key === "boosterW" || key === "boosterH") boxFollow(() => { project.pack[key] = v; }); else project[obj][key] = v; autosave(); if (key === "bleed") { coverKeep(); invalidateThumbs(); ui.dirty = true; } if (ui.page === "plans") { renderDieline(); renderPreflight(); renderPrintPanel(); } resize(); });
  for (const b of $$("#dlArtSeg [data-art]")) b.addEventListener("click", () => { project.dieline.showArt = b.dataset.art === "1"; renderDieline(); autosave(); });
  $("#boxAuto").addEventListener("click", () => { const [w, h, d] = boxDims(project.pack.packs); project.dieline.boxW = w; project.dieline.boxH = h; project.dieline.boxD = d; packSync(); renderDieline(); autosave(); });
  for (const b of $$("#plMode [data-plmode]")) b.addEventListener("click", () => { ui.plMode = b.dataset.plmode; renderDieline(); renderPrintPanel(); });
  $("#dlExportSvg").addEventListener("click", () => exportSvg());
  function exportSvg() { const r = currentDieline(false); saveFile(`plan-de-decoupe_${planSlug(project.dieline.kind)}.svg`, new Blob([r.svg], { type: "image/svg+xml" })); }
  $("#dlPrint").addEventListener("click", () => {
    const r = currentDieline(project.dieline.showArt); const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Plan de découpe</title><style>@page{size:${r.wmm > r.hmm ? "landscape" : "portrait"};margin:8mm}body{margin:0}svg{width:${r.wmm}mm;height:${r.hmm}mm;display:block}</style><body>${r.svg}<script>setTimeout(()=>window.print(),400)<\/script></body></html>`;
    const w = window.open("", "_blank"); if (!w) { toast("Fenêtre bloquée : télécharge le SVG et imprime-le à 100 %"); return; } w.document.write(html); w.document.close();
  });
  async function exportFlat() { await anReady([project.front, project.back]);
    if (!T) { toast("WebGL indisponible"); return; } const d = fmtDims(), pr = project.print, p = project.pack, k = project.dieline.kind; let c;
    if (k === "card") c = artworkCanvas(project.front, d.w, d.h, pr.bleed, pr.dpi);
    else if (k === "display") { await mkArtReady(DISPLAY_ART); const D = displayPlan(); c = flatDisplayCanvas(D, displayFaces(D, 150 / MM_PER_IN), pr.bleed, 150, p.boxColor); }
    else { const front = artworkCanvas(project.front, d.w, d.h, 0, 150); const back = project.back.layers.some(l => l.visible && l.src) ? artworkCanvas(project.back, d.w, d.h, 0, 150) : null;
      if (k === "booster") c = flatBoosterCanvas(front, back, p.boosterW, p.boosterH, p.crimp, p.fin, pr.bleed, 150, p.boxColor); else { const dims = boxOf(k); c = flatBoxCanvas(front, dims[0], dims[1], dims[2], pr.bleed, 150, p.boxColor, p.title); } }
    if (c) saveFile(`visuel-a-plat_${planSlug(k)}.png`, await toBlob(c));
  }
  $("#dlExportPng").addEventListener("click", exportFlat);
  function renderPreflight() {
    const el = $("#preflight"); el.innerHTML = ""; const items = preflightItems(false); let warn = 0;
    for (const it of items) { const r = document.createElement("div"); r.className = it.level; const i = document.createElement("i"); const sp = document.createElement("span"); sp.textContent = it.text; r.append(i, sp); el.append(r); if (it.level === "warn") warn++; }
    const badge = $("#preBadge"); badge.textContent = warn ? `${warn} point${warn > 1 ? "s" : ""} à vérifier` : "Prêt"; badge.className = "badge " + (warn ? "warn" : "ok"); { const b2 = $("#plBarBadge"); if (b2) { b2.textContent = badge.textContent; b2.className = badge.className; } }
    const ps = $("#passes"); ps.innerHTML = ""; for (const st of fabricationSteps()) { const li = document.createElement("li"); li.textContent = st; ps.append(li); }
  }

  /* ---- references (help) ---- */
  function renderRef() {
    const mkTable = (heads, rows) => { const t = document.createElement("table"); t.className = "ref"; const hr = document.createElement("tr"); for (const h of heads) { const th = document.createElement("th"); th.textContent = h; hr.append(th); } t.append(hr); for (const row of rows) { const tr = document.createElement("tr"); row.forEach((v, i) => { const td = document.createElement("td"); if (i > 0) td.className = "mono"; td.textContent = v; tr.append(td); }); t.append(tr); } return t; };
    $("#refFormats").append(mkTable(["Jeu", "Format", "Rayon", "Boosters"], FORMATS.map(f => [f.game, `${f.w} × ${f.h} mm`, `≈ ${f.r} mm`, f.group === "other" ? "—" : `${f.pack.cards} c. · ${f.pack.packs} b.`])));
    const pr = $("#protectRef"); const t2 = mkTable(["Protection", "Dimensions"], PROTECTIONS.slice(1).map(p => [p.name, p.dims])); for (const td of t2.querySelectorAll("td.mono")) { td.className = ""; } pr.append(t2);
    $("#packRef").append(mkTable(["Jeu", "Cartes / booster", "Boosters / display"], FORMATS.filter(f => f.group !== "other").map(f => [f.game, f.pack.cards, f.pack.packs])));
    const gl = $("#refFinishes");
    for (const g of FINISH_GLOSSARY) { const box = document.createElement("div"); box.className = "g"; const b = document.createElement("b"); b.textContent = g.game; box.append(b); for (const [name, desc, preset] of g.items) { const p = document.createElement("p"); const nb = document.createElement("b"); nb.textContent = name + " · "; nb.style.display = "inline"; nb.style.fontSize = "inherit"; p.append(nb, desc); box.append(p); const tags = document.createElement("div"); tags.className = "tags"; const bt = document.createElement("button"); bt.type = "button"; bt.className = "pill"; bt.textContent = "Appliquer « " + (PRESET_BY_ID[preset]?.label || preset) + " »"; bt.addEventListener("click", () => { const l = sel(); if (!l) { toast("Importe d'abord une illustration"); return; } applyPreset(l, preset); syncInspector(); refreshLayers(); commit(); closeMenus(); }); tags.append(bt); box.append(tags); } gl.append(box); }
    const src = $("#refSources"); const h = document.createElement("h3"); h.textContent = "Sources consultées"; src.append(h); const ul = document.createElement("ul"); ul.style.margin = "6px 0 0"; ul.style.paddingLeft = "18px"; ul.style.fontSize = "12px"; for (const [t, u] of SOURCES) { const li = document.createElement("li"); const a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; a.textContent = t; li.append(a); ul.append(li); } src.append(ul);
    const n = document.createElement("p"); n.className = "note"; n.style.marginTop = "8px"; n.textContent = "Les valeurs marquées ≈ sont approximatives ; vérifie-les auprès de l'imprimeur avant production."; src.append(n);
  }

  /* ---- zoom and pan ---- */
  function applyZoom() { stagewrap.style.transform = `translate(${ui.panX}px, ${ui.panY}px) scale(${ui.zoom})`; $("#zoomOutp").value = Math.round(ui.zoom * 100) + " %"; }
  function zoomTo(z, cx, cy) { z = clamp(z, 0.4, 5); if (cx !== undefined) { const k = z / ui.zoom; ui.panX = cx - (cx - ui.panX) * k; ui.panY = cy - (cy - ui.panY) * k; } ui.zoom = z; applyZoom(); }
  bench.addEventListener("wheel", e => { e.preventDefault(); const r = bench.getBoundingClientRect(); const cx = e.clientX - r.left - r.width / 2, cy = e.clientY - r.top - r.height / 2; zoomTo(ui.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), cx, cy); }, { passive: false });
  $("#zoomIn").addEventListener("click", () => { stagewrap.classList.add("smooth"); zoomTo(ui.zoom * 1.25, 0, 0); }); $("#zoomOut").addEventListener("click", () => { stagewrap.classList.add("smooth"); zoomTo(ui.zoom / 1.25, 0, 0); }); $("#zoomFit").addEventListener("click", () => { stagewrap.classList.add("smooth"); ui.zoom = 1; ui.panX = ui.panY = 0; applyZoom(); });
  for (const ev of ["wheel", "pointerdown"]) bench.addEventListener(ev, () => stagewrap.classList.remove("smooth"), { capture: true, passive: true });
  function stageMode(m) { ui.panMode = m === "view"; $("#panMode").setAttribute("aria-pressed", String(ui.panMode)); bench.classList.toggle("panning", ui.panMode); for (const b of $$("[data-stmode]")) b.setAttribute("aria-pressed", String((b.dataset.stmode === "view") === ui.panMode)); bench.style.cursor = ""; }
  $("#panMode").addEventListener("click", () => stageMode(ui.panMode ? "img" : "view")); for (const b of $$("[data-stmode]")) b.addEventListener("click", () => stageMode(b.dataset.stmode));
  document.addEventListener("keydown", e => { if (e.code === "Space" && !/input|textarea|select|button/i.test(document.activeElement?.tagName || "")) { ui.space = true; bench.classList.add("panning"); e.preventDefault(); } });
  document.addEventListener("keyup", e => { if (e.code === "Space") { ui.space = false; bench.classList.toggle("panning", ui.panMode); } });
  const pointers = new Map(); let panDrag = null, pinch = null, painting = false, imgDrag = null;
  /* framing: the picture follows the pointer in card space. The card is flat while framing, so one pixel of pointer is one pixel of picture at any zoom */
  const imgDragEnd = () => { const d = imgDrag; if (!d) return; imgDrag = null; bench.classList.remove("img-grabbing"); if (d.moved) { refreshLayers(); syncInspector(); invalidateThumbs(); commit(); } };
  const brushCursor = $("#brushCursor");
  bench.addEventListener("pointerdown", e => {
    if (e.target.closest(".stage__zoom, .stage__mode")) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: ui.zoom }; panDrag = null; imgDragEnd(); if (ui.drag) { ui.drag = null; interactEnd(); } return; }
    if (ui.picking) { pickAt(e); return; }
    if (ui.brush && card.contains(e.target)) { const l = sel(); if (l) { painting = true; bench.setPointerCapture(e.pointerId); paintAt(l, e, true); } return; }
    if (ui.panMode || ui.space || e.button === 1 || !card.contains(e.target)) { panDrag = { x: e.clientX, y: e.clientY, px: ui.panX, py: ui.panY }; bench.setPointerCapture(e.pointerId); return; }
    if (ui.imgMove) { const im = e.button === 0 ? imgTarget() : null; if (im) { const r = card.getBoundingClientRect(); imgDrag = { l: im, u: (e.clientX - r.left) / r.width, v: (e.clientY - r.top) / r.height, r, x0: im.x, y0: im.y, moved: false }; bench.setPointerCapture(e.pointerId); bench.classList.add("img-grabbing"); e.preventDefault(); } return; }
    ui.drag = true; bench.setPointerCapture(e.pointerId); interact(e, true);
  });
  bench.addEventListener("pointermove", e => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (ui.brush) { const r = bench.getBoundingClientRect(); const l = sel(); const px = ui.brushSize / 100 * card.clientWidth * ui.zoom; brushCursor.style.left = (e.clientX - r.left) + "px"; brushCursor.style.top = (e.clientY - r.top) + "px"; brushCursor.style.width = brushCursor.style.height = px + "px"; if (painting && l) { paintAt(l, e); return; } }
    if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomTo(pinch.z * d / pinch.d, 0, 0); return; }
    if (panDrag) { ui.panX = panDrag.px + (e.clientX - panDrag.x); ui.panY = panDrag.py + (e.clientY - panDrag.y); applyZoom(); return; }
    if (imgDrag) { const d = imgDrag; const wx = d.x0 + (e.clientX - d.r.left) / d.r.width - d.u, wy = d.y0 + (e.clientY - d.r.top) / d.r.height - d.v; d.l.x = wx; d.l.y = wy; imgClamp(d.l); d.moved = true; /* held back by the edge of the card: say why, once per drag */ if (ui.imgLock && !d.told && Math.hypot(wx - d.l.x, (wy - d.l.y) / aspect()) > 0.06) { d.told = true; toast("L'image est au bord de la carte. Agrandis-la, ou décoche « Carte toujours couverte » pour la placer librement."); } ui.dirty = true; imgSync(); return; }
    if (ui.drag) { interact(e, true); return; }
    if (ui.imgMove) { if (!ui.picking && !ui.brush) bench.style.cursor = !ui.panMode && !ui.space && card.contains(e.target) && imgTarget() ? "move" : ""; return; } /* framing: no leaning, the lamp stays where it is */
    /* hovering: the lamp follows the pointer (when the light is set to follow) and, unless switched off, the card leans towards it */
    const lean = ui.hoverTilt && !ui.imgMove && !ui.brush && !ui.picking; if (lightDef().kind !== "follow" && !lean) return;
    if (card.contains(e.target)) interact(e, lean, 0.8); else if (interacting) interactEnd();
  });
  const endPtr = e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; panDrag = null; imgDragEnd(); if (painting) { painting = false; brushLast = null; stackSoon(); commit(); } if (ui.drag) { ui.drag = null; interactEnd(); } else if (e.pointerType !== "mouse" && interacting) interactEnd(); };
  bench.addEventListener("pointerup", endPtr); bench.addEventListener("pointercancel", endPtr);
  bench.addEventListener("pointerleave", () => { if (!ui.drag && !panDrag && (lightDef().kind === "follow" || ui.hoverTilt)) interactEnd(); });

  /* ---- springs and render loop ---- */
  class Spring { constructor(v, k, d) { this.v = { ...v }; this.last = { ...v }; this.target = { ...v }; this.stiffness = k; this.damping = d; } set(t) { Object.assign(this.target, t); } tick(dt) { for (const k in this.v) { const delta = this.target[k] - this.v[k]; const vel = (this.v[k] - this.last[k]) / (dt || 1); const d = (vel + (this.stiffness * delta - this.damping * vel)) * dt; this.last[k] = this.v[k]; if (Math.abs(d) < 0.0005 && Math.abs(delta) < 0.0005) { this.v[k] = this.target[k]; } else this.v[k] += d; } } settled() { for (const k in this.v) if (this.v[k] !== this.target[k]) return false; return true; } }
  const sRotate = new Spring({ x: 0, y: 0 }, 0.066, 0.25), sPointer = new Spring({ x: 30, y: 22, o: 1 }, 0.066, 0.25);
  const setSprings = (k, d) => { for (const s of [sRotate, sPointer]) { s.stiffness = k; s.damping = d; } };
  let interacting = false, idle = true, idleTimer = null, lastT = performance.now(), showcaseR = 0;
  function interact(e, tilt, amount = 1) {
    interacting = true; idle = false; clearTimeout(idleTimer); const rect = card.getBoundingClientRect();
    const px = clamp(round((100 / rect.width) * (e.clientX - rect.left)), -40, 140), py = clamp(round((100 / rect.height) * (e.clientY - rect.top)), -40, 140);
    setSprings(0.066, 0.25); if (lightDef().kind === "follow") sPointer.set({ x: clamp(px), y: clamp(py), o: 1 });
    if (tilt) sRotate.set({ x: round(((clamp(px) - 50) / 50) * ui.tilt * amount), y: round(-((clamp(py) - 50) / 50) * ui.tilt * amount) });
  }
  function interactEnd(hard) { interacting = false; setSprings(hard ? 0.09 : 0.045, hard ? 0.35 : 0.32); const a = ui.imgMove ? [0, 0, 0] : ANGLES[ui.angle]; sRotate.set({ x: a[1], y: a[2] }); const L = lightDef(); if (L.kind === "fixed") sPointer.set({ x: L.x, y: L.y, o: 1 }); else if (L.kind === "follow") sPointer.set({ x: 30, y: 22, o: 1 }); /* at rest the lamp is parked up left: the finish stays fully visible */ clearTimeout(idleTimer); idleTimer = setTimeout(() => { idle = true; }, 2500); }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function showcase() { const L = lightDef(); if (L.kind !== "anim" || reduceMotion) return; showcaseR += ui.light === "candle" ? 0.05 : 0.012; sPointer.stiffness = 0.04; sPointer.damping = 0.5; const [x, y] = L.fn(showcaseR); sPointer.set({ x, y, o: 0.95 }); }
  for (const b of $$("[data-view]")) b.addEventListener("click", () => { ui.view = +b.dataset.view; for (const o of $$("[data-view]")) o.setAttribute("aria-pressed", String(o === b)); { const m = b.closest("#viewsPop"); $("#viewsBtnT").textContent = m ? b.firstChild.textContent.trim() : "Autres vues"; $("#viewsBtn").setAttribute("aria-pressed", String(!!m)); if (m) m.hidden = true; } for (const z of $$("[data-zview]")) z.setAttribute("aria-pressed", String(+z.dataset.zview === ui.view)); maskBarSync(); ui.dirty = true; });
  for (const z of $$("[data-zview]")) z.addEventListener("click", () => { const b = document.querySelector('[data-view="' + z.dataset.zview + '"]'); if (b) b.click(); });
  /* one short tilt back and forth, to show how a finish reacts to the light */
  function shimmer() { if (reduceMotion || ui.imgMove || (ui.page !== "atelier" && ui.page !== "creation")) return; setSprings(0.1, 0.42); ui.shim = performance.now(); }
  /* preview of a finish while its tile is hovered: nothing is saved until the click */
  function previewFx(id) { const L = sel(); if (!L || !L.src || ui.pv || L.presetId === id) return; ui.pv = { layer: L, fx: L.fx, presetId: L.presetId, analysis: L.analysis, baseScale: ui.baseScale, tag: $("#fxname").textContent }; applyPreset(L, id); const p = PRESET_BY_ID[id]; $("#fxname").textContent = "Aperçu : " + (p ? p.label : ""); ui.dirty = true; }
  function endPreview() { const s = ui.pv; if (!s) return; ui.pv = null; s.layer.fx = s.fx; s.layer.presetId = s.presetId; if (s.layer.analysis !== s.analysis) { s.layer.analysis = s.analysis; s.layer.version++; } ui.baseScale = s.baseScale; $("#fxname").textContent = s.tag; ui.dirty = true; }
  function mlSync() {
    const on = ui.light === "manual"; $("#lightPanel").hidden = !on || $("#lightBar").hidden || ui.lbTab !== "lamp"; const hd = $("#lightHandle"); if (hd) { hd.hidden = !on; hd.style.left = ML.x + "%"; hd.style.top = ML.y + "%"; }
    const ls = $("#lightSel"); if (!ls.options.length) { const names = { follow: "Suit le curseur", fixed: "Fixe", anim: "Animée", env: "Spéciale" }; let grp = null, last = ""; for (const [id, label, , def] of LIGHTS) { const k = def.env ? "env" : def.kind; if (k !== last) { grp = document.createElement("optgroup"); grp.label = names[k] || k; ls.append(grp); last = k; } const op = document.createElement("option"); op.value = id; const t = label.replace("Fixe · ", "").replace("Animée · ", ""); op.textContent = t.charAt(0).toUpperCase() + t.slice(1); grp.append(op); } }
    ls.value = ui.light; const set = (id, v, t) => { $("#" + id).value = v; $("#o-" + id).value = t; };
    set("mlX", ML.x, Math.round(ML.x) + " %"); set("mlY", ML.y, Math.round(ML.y) + " %"); set("mlS", Math.round(ML.soft * 100), Math.round(ML.soft * 100) + " %"); set("mlZ", Math.round(ML.z * 100), Math.round(ML.z * 100) + " %"); set("mlP", Math.round(ML.power * 100), Math.round(ML.power * 100) + " %"); set("mlW", Math.round(ML.warm * 100), (ML.warm > 0 ? "+" : "") + Math.round(ML.warm * 100));
  }
  function mlApply() { try { localStorage.setItem("layrys-lamp", JSON.stringify(ML)); } catch (e) {} mlSync(); if (ui.light === "manual") { setSprings(0.12, 0.45); sPointer.set({ x: ML.x, y: ML.y, o: 1 }); } ui.dirty = true; }
  /* the time between two pictures of a card that moves goes to the regulator */
  const pace = { last: 0, on: false };
  function paceCheck(now, moved) { let dt = now - pace.last, on = pace.on; pace.last = now; pace.on = moved; if (CORE.soft && CORE.fence) { dt = CORE.took; CORE.took = 0; if (!dt) return; } /* drawn by the processor: what counts is the time of a picture, not of a frame of the page */ if (moved && on) perfFeed(dt); }
  function frame(now) {
    if (ui.shim) { const t = (now - ui.shim) / 1900, a = ANGLES[ui.angle]; if (t >= 1 || interacting) { ui.shim = 0; if (!interacting) sRotate.set({ x: a[1], y: a[2] }); } else { const k = Math.sin(Math.PI * t); sRotate.set({ x: a[1] + 18 * Math.sin(t * Math.PI * 2) * k, y: a[2] + 7 * Math.sin(t * Math.PI * 4) * k }); } }
    /* automatic rotation: the card sways on a slow loop and the lamp goes with it, until the pointer takes over */
    if (ui.autoRot && !ui.imgMove && !interacting && !ui.shim && !ui.drag && !reduceMotion && ui.page === "atelier" && !ui.brush && !ui.picking && !document.hidden) { const t = now / 1000 * 2 * Math.PI * 0.3, ax = 50 - 42 * Math.sin(t), ay = 50 + 19 * Math.cos(t); setSprings(0.066, 0.25); if (lightDef().kind === "follow") sPointer.set({ x: ax, y: ay, o: 1 }); sRotate.set({ x: (ax - 50) / 50 * ui.tilt * 0.8, y: -(ay - 50) / 50 * ui.tilt * 0.8 }); }
    const dt = Math.min(3, (now - lastT) * 60 / 1000); lastT = now; showcase(); sRotate.tick(dt); sPointer.tick(dt);
    const r = sRotate.v, p = sPointer.v; { const tx = r.x.toFixed(3), ty = r.y.toFixed(3); if (tx !== frame.tx || ty !== frame.ty) { frame.tx = tx; frame.ty = ty; tiltEl.style.setProperty("--rotate-x", tx + "deg"); tiltEl.style.setProperty("--rotate-y", ty + "deg"); } }
    clipFollow(curDoc()); /* finish layers stay on their illustration */
    const L = lightDef(); const o = { pointer: [p.x / 100, 1 - p.y / 100], tilt: [r.x * Math.PI / 180, -r.y * Math.PI / 180], aspect: aspect(), intensity: ui.intensity * (0.35 + 0.65 * p.o) * (L.power || 1), seed: ui.seed, selectedId: ui.selId, view: ui.view, light: { warm: L.warm, z: L.z, soft: L.soft || 0 }, proof: ui.proof, env: L.env || 0, glare: glareO(!ui.imgMove), only: ((ui.view === 9 || ui.view === 7 || ui.view === 4 || ui.view === 3) && ui.selId) ? [ui.selId] : undefined };
    const moving = interacting || (L.kind === "anim" && !reduceMotion) || now < ui.flipping || ui.dirty || !sRotate.settled() || !sPointer.settled();
    if (R && ui.opened && (ui.page === "atelier" || ui.page === "image" || ui.page === "creation") && !ui.busy && moving) {
      ui.dirty = false; const still = !interacting && !(L.kind === "anim" && !reduceMotion) && now >= ui.flipping && sRotate.settled() && sPointer.settled(); paceCheck(now, !still); ui.resScale = still ? 1 : paceScale(cardPx[0] * cardDpr(), cardPx[1] * cardDpr()); ui.lowDrawn = ui.resScale < 1 || (ui.low && !still); if (ui.low && !still) o.grain = 0; const back = ui.face === "back"; const both = now < ui.flipping; if (both) ensureBack(); if (!sizeCanvas()) resize();
      o.async = true; if (CORE.soft) o.lazy = "stage"; let wait = false; /* a finish whose program is still being prepared: the card keeps its last picture for a few frames */
      if (!back || both) wait = R.renderDoc(project.front, { ...o, selectedId: ui.selDoc === "front" ? ui.selId : null }) === false;
      if (back || both) { const g = ensureBack(); if (g && g.renderDoc(project.back, { ...o, lazy: o.lazy && "back", tilt: [-o.tilt[0], o.tilt[1]], pointer: [1 - o.pointer[0], o.pointer[1]], selectedId: ui.selDoc === "back" ? ui.selId : null }) === false) wait = true; }
      if (wait) ui.dirty = true;
    }
    if (!moving) pace.on = false; if (!moving && ui.lowDrawn) ui.dirty = true; /* the card has come to rest at a reduced resolution: one more frame, at full resolution */
    requestAnimationFrame(frame);
  }

  /* ---- export, project, autosave ---- */
  /* a message sits over the picture, under its toolbar: it never covers a button. Pages without a picture keep it at the foot of the window */
  function toastPlace(t) { const s = $$("#bench, #mkStage, #stView").find(e => e.getClientRects().length); t.style.left = t.style.top = t.style.bottom = t.style.maxWidth = ""; if (!s || innerWidth <= 760) return; const r = s.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight - 160 || r.width < 260) return; t.style.left = Math.round(r.left + r.width / 2) + "px"; t.style.top = Math.round(r.top + 58) + "px"; t.style.bottom = "auto"; t.style.maxWidth = Math.round(r.width - 32) + "px"; }
  let toastTimer = null; function toast(msg) { const t = $("#toast"); t.textContent = msg; toastPlace(t); t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2800); }
  function toastUndo(msg, back) { const t = $("#toast"); t.textContent = msg + " "; const b = document.createElement("button"); b.type = "button"; b.className = "toast__act"; b.textContent = "Annuler"; b.addEventListener("click", () => { t.hidden = true; back(); }); t.append(b); toastPlace(t); t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 8000); }
  document.addEventListener("change", e => { const el = e.target; if (!el || el.tagName !== "INPUT" || el.type !== "number") return; const mn = el.min !== "" ? +el.min : -Infinity, mx = el.max !== "" ? +el.max : Infinity; let v = el.value.trim() === "" ? NaN : +el.value; if (!isFinite(v)) v = el.defaultValue !== "" && isFinite(+el.defaultValue) ? +el.defaultValue : (isFinite(mn) ? mn : 0); v = Math.min(mx, Math.max(mn, v)); if (String(v) !== el.value) el.value = String(v); }, true);
  async function saveFile(name, data) { 
    if (window.claude && typeof window.claude.use === "function") { const dl = await window.claude.use("downloads").catch(() => null); if (dl) { try { await dl.save({ filename: name, data }); toast("Enregistré : " + name); } catch (e) { if (!e || e.code !== "declined") toast("Enregistrement indisponible ici"); } return; } }
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); try { a.click(); } catch (e) {} a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  function ensureZipUnused() { if (typeof JSZip !== "undefined") return Promise.resolve(true); const urls = ["https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", "https://unpkg.com/jszip@3.10.1/dist/jszip.min.js"]; return urls.reduce((pr, u) => pr.then(ok => ok || new Promise(res => { const sc = document.createElement("script"); sc.src = u; sc.onload = () => res(typeof JSZip !== "undefined"); sc.onerror = () => res(false); document.head.append(sc); })), Promise.resolve(false)); }
  async function capturePng() { if (ui.page === "maquettes") return mockCapture(); if (!R) return; await anReady([curDoc()]); await restFrame(); const src = ui.face === "back" ? canvasBack : canvas; $("#captureImg").src = src.toDataURL("image/png"); $("#captureBox").hidden = false; const blob = await toBlob(src); if (blob) saveFile("layris-" + slugify(curCard().name) + "-" + (ui.face === "back" ? "verso" : "recto") + ".png", blob); }
  /* the card as it is drawn once everything it needs is there and it has stopped moving */
  async function restFrame() { for (let i = 0; i < 90; i++) { ui.dirty = true; await new Promise(r => requestAnimationFrame(r)); if (!ui.dirty && !ui.lowDrawn) return; } }
  $("#captureClose").addEventListener("click", () => { $("#captureBox").hidden = true; });
  const failed = label => err => { ui.busy = false; if (!err || !err.said) console.error(err); toast(label + " impossible : " + (err && err.message || err)); };
  for (const b of $$("[data-export]")) b.addEventListener("click", () => { closeMenus(); const k = b.dataset.export; if (k === "png") capturePng(); else if (k === "svg") exportSvg(); else if (k === "flat") exportFlat().catch(failed("Visuel à plat")); else if (k === "pdf") exportPdf().catch(failed("Export PDF")); else if (k === "save") saveProject().catch(failed("Enregistrement")); else if (k === "video") exportVideo().catch(failed("Vidéo")); else if (k === "impose") exportImposition().catch(failed("Planche")); else if (k === "print") exportPrintFiles().catch(failed("Export")); });
  const encCache = new WeakMap();
  function encodeSrc(l, maxPx, q) { const key = maxPx + ":" + q; let m = encCache.get(l.src); if (!m) { m = {}; encCache.set(l.src, m); } if (!m[key]) { const w = Math.min(maxPx, l.w); const [c, x] = cv(w, Math.max(1, Math.round(w * l.h / l.w))); x.drawImage(l.src, 0, 0, c.width, c.height); const alpha = l.analysis && l.analysis.hasAlpha; m[key] = (q < 1 && !alpha) ? c.toDataURL("image/jpeg", q) : c.toDataURL("image/png"); } return m[key]; }
  /* what has to be encoded before a save (painted zones, pictures without a file of their own), by the asynchronous encoder of the browser: the page is not held */
  const sheetUrl = (im, w, h, type, q) => new Promise(res => { const [c, x] = cv(w, h); x.drawImage(im, 0, 0, w, h); try { c.toBlob(b => { if (b) blobUrl(b).then(res, () => res("")); else res(""); }, type || "image/png", q); } catch (e) { res(""); } });
  async function encodeWarm(maxPx, q) {
    const key = maxPx + ":" + q, seen = new Set();
    for (const d of allDocs()) for (const l of d.layers) { if (!l.src) continue; const zh = Math.max(1, Math.round(1024 * l.h / l.w));
      if (l.maskImg && (!l._mk || l._mk.v !== l.maskVersion)) { const v = l.maskVersion, url = await sheetUrl(l.maskImg, 1024, zh); if (url && v === l.maskVersion) l._mk = { v, url }; }
      if (l.reliefImg && (!l._rk || l._rk.v !== l.reliefVersion)) { const v = l.reliefVersion, url = await sheetUrl(l.reliefImg, 1024, zh); if (url && v === l.reliefVersion) l._rk = { v, url }; }
      if (l.kind !== "image" || seen.has(l.src)) continue; seen.add(l.src); const sb = subjBySrc.get(l.src); if (sb && !sb._url) sb._url = await sheetUrl(sb, 1024, zh);
      if (l.assetId || blobOf(l.src)) continue; let m = encCache.get(l.src); if (!m) { m = {}; encCache.set(l.src, m); } if (m[key]) continue; const w = Math.min(maxPx, l.w), jpg = q < 1 && !(l.analysis && l.analysis.hasAlpha), url = await sheetUrl(l.src, w, Math.max(1, Math.round(w * l.h / l.w)), jpg ? "image/jpeg" : "image/png", jpg ? q : undefined); if (url) m[key] = url; }
  }
  function serializeLayer(l, ref) {
    const o = { id: l.id, kind: l.kind, name: l.name, keep: l.keep ? 1 : undefined, x: l.x, y: l.y, scale: l.scale, rot: l.rot, opacity: l.opacity, blend: l.blend, visible: l.visible, adj: l.adj, fx: l.fx, picks: l.picks, pickTol: l.pickTol, win: l.win, presetId: l.presetId, text: l.text, frame: l.frame, bg: l.bg, badge: l.badge };
    if (l.kind === "image" && l.src) o.src = ref(l);
    { const sb = l.kind === "image" && l.src && subjBySrc.get(l.src); if (sb) { if (!sb._url) { const [c, x] = cv(1024, Math.max(1, Math.round(1024 * l.h / l.w))); x.drawImage(sb, 0, 0, c.width, c.height); sb._url = c.toDataURL("image/png"); } o.subj = sb._url; } }
    if (l.maskImg) { if (!l._mk || l._mk.v !== l.maskVersion) { const [c, x] = cv(1024, Math.max(1, Math.round(1024 * l.h / l.w))); x.drawImage(l.maskImg, 0, 0, c.width, c.height); l._mk = { v: l.maskVersion, url: c.toDataURL("image/png") }; } o.mask = l._mk.url; }
    if (l.reliefImg) { if (!l._rk || l._rk.v !== l.reliefVersion) { const [c, x] = cv(1024, Math.max(1, Math.round(1024 * l.h / l.w))); x.drawImage(l.reliefImg, 0, 0, c.width, c.height); l._rk = { v: l.reliefVersion, url: c.toDataURL("image/png") }; } o.relief = l._rk.url; }
    return o;
  }
  /* version 4: a series of cards; every distinct image is stored once and referenced by the layers that use it.
     file(src), when given, says what to write for a picture: its key in the storage of the browser, or the address of its file. Otherwise the picture is encoded again */
  function projectData(maxPx = 2400, q = 1, file = null, light = false) {
    const images = {}; const keys = new Map(); let n = 0;
    const ref = l => { if (l.assetId) return "lib:" + l.assetId; let k = keys.get(l.src); if (!k) { k = "i" + (++n); keys.set(l.src, k); images[k] = (file && file(l.src)) || encodeSrc(l, maxPx, q); } return "img:" + k; };
    const D = doc => ({ stock: doc.stock, fill: doc.fill || "", layers: doc.layers.map(l => serializeLayer(l, ref)) });
    return { version: 4, app: "layrys", title: project.title, formatId: project.formatId, custom: project.custom, edge: project.edge, coatKind: project.coatKind, coat: project.coat, grain: project.grain, grainV: project.grainV, grainT: project.grainT, grainTV: project.grainTV, grainFront: project.grainFront !== false, grainBack: project.grainBack !== false, glare: project.glare, print: project.print, protect: project.protect, pack: project.pack, dieline: project.dieline, backStyle: project.backStyle, support: project.support, impose: project.impose, mock: project.mock, hiddenArts: project.hiddenArts, cardIndex: project.cardIndex, images, cards: project.cards.map(c => ({ id: c.id, name: c.name, rarity: c.rarity || "", qty: c.qty == null ? 1 : c.qty, notes: c.notes || "", front: D(c.front), back: D(c.back) })) };
  }
  /* the project as one file: the pictures go in as they were imported */
  async function saveProject() { toast("Préparation du projet…"); await encodeWarm(2400, 1); const urls = new Map(); for (const d of allDocs()) for (const l of d.layers) if (l.kind === "image" && l.src && !l.assetId && !urls.has(l.src)) { const b = blobOf(l.src); if (b && b.size < 24e6) urls.set(l.src, await blobUrl(b)); } await saveFile(`layris-${slugify(project.title)}.json`, new Blob([JSON.stringify(projectData(2400, 1, s => urls.get(s)))], { type: "application/json" })); }
  const NOT_PROJECT = "Ce fichier n'est pas un projet LAYRIS. Ton travail n'a pas changé.";
  $("#loadProject").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const rd = new FileReader(); rd.onerror = () => toast("Ce fichier n'a pas pu être lu."); rd.onload = () => {
    let d = null; try { d = projectCheck(JSON.parse(rd.result)); } catch (err) { d = null; } if (!d) { toast(NOT_PROJECT); return; }
    const held = holdProject(); try { loadProjectData(d); } catch (err) { console.error(err); putBackProject(held); toast("Ce projet n'a pas pu être ouvert. Ton travail n'a pas changé."); return; }
    toastUndo(`Projet « ${project.title} » ouvert.`, () => { putBackProject(held); toast("Projet précédent rétabli"); }); }; rd.readAsText(f); });
  /* local persistence: IndexedDB (large projects), localStorage as fallback */
  function idb() { return new Promise((res, rej) => { if (!window.indexedDB) return rej(new Error("no idb")); const req = indexedDB.open("prisme-studio", 1); req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("projects")) req.result.createObjectStore("projects"); }; req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); }); }
  const idbDo = (mode, fn) => idb().then(db => new Promise((res, rej) => { const tx = db.transaction("projects", mode), r = fn(tx.objectStore("projects")); tx.oncomplete = () => { db.close(); res(r ? r.result : undefined); }; tx.onerror = tx.onabort = () => { db.close(); rej(tx.error || new Error("stockage")); }; }));
  const idbGet = key => idbDo("readonly", s => s.get(key));
  /* On this device each picture is kept once, as the file it came from; the project is a short text that names them. Before, every save encoded and wrote all the pictures of the series again */
  const picKeyOf = new WeakMap(); const picStore = src => { let k = picKeyOf.get(src); if (!k) { k = "pic:" + uid() + uid(); picKeyOf.set(src, k); } return k; };
  async function saveHere() {
    await encodeWarm(2400, 0.95); const used = new Map(), data = projectData(2400, 0.95, src => { const b = blobOf(src); if (!b) return null; const k = picStore(src); used.set(k, b); return { pic: k }; }, true);
    const have = new Set((await idbDo("readonly", s => s.getAllKeys())).filter(k => typeof k === "string" && k.startsWith("pic:")));
    for (const [k, b] of used) if (!have.has(k)) await idbDo("readwrite", s => { s.put(b, k); });
    await idbDo("readwrite", s => { s.put(data, "atelier"); for (const k of have) if (!used.has(k)) s.delete(k); });
  }
  let saveTimer = null, saving = false, saveAgain = false, lightTimer = 0;
  function autosaveLight() { clearTimeout(lightTimer); lightTimer = setTimeout(() => autosave(), 1500); } /* a new thumbnail: kept for the next opening */
  function autosave() {
    clearTimeout(saveTimer); { const s0 = $("#saveState"); if (s0 && s0.dataset.st === "ok") s0.dataset.st = "busy"; } let tries = 0;
    const run = async () => { /* the save waits for a pause of the pointer */ if ((interacting || performance.now() - AN.gest < 400) && tries++ < 10) { saveTimer = setTimeout(run, 400); return; } if (saving) { saveAgain = true; return; } saving = true;
      const n = project.cards.length, sv = $("#saveState"), stamp = () => { sv.dataset.st = "ok"; sv.textContent = "Enregistré"; sv.title = `Enregistré sur cet appareil · ${n} carte${n > 1 ? "s" : ""} · ` + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
      try { try { await saveHere(); stamp(); } catch (e) { console.warn("Layris : enregistrement", e); try { localStorage.setItem("prisme-project", JSON.stringify(projectData(1000, 0.82))); stamp(); } catch (e2) { sv.dataset.st = "err"; sv.textContent = "Non enregistré"; sv.title = "La sauvegarde automatique a échoué (stockage du navigateur plein ou refusé) : utilise Exporter → Enregistrer le projet pour garder ton travail"; } } }
      finally { saving = false; if (saveAgain) { saveAgain = false; autosave(); } } }; saveTimer = setTimeout(run, 800);
  }
  /* a picture of a saved project: a key of the storage of this browser, or the address written in a project file */
  function savedPicture(v) { if (v && v.pic) return idbGet(v.pic).then(b => { if (!b) throw new Error("image absente"); return pictureOf(b); }).then(im => { picKeyOf.set(im, v.pic); return im; }); return new Promise(res => setTimeout(res, 0)).then(() => pictureOf(dataBlob(v))); }
  /* a project file is read whole before anything changes. null: it is not one. A value that is missing or absurd is left out, and takes its default */
  function projectCheck(d) {
    const obj = v => !!v && typeof v === "object" && !Array.isArray(v), arr = v => Array.isArray(v) ? v : [], KINDS = new Set(["image", "text", "frame", "bg", "badge", "back"]);
    const like = (def, v) => { const o = {}; if (obj(v)) for (const k of Object.keys(v)) { const x = v[k], t = typeof def[k]; if (x === null || x === undefined || (typeof x === "number" && !isFinite(x))) continue; if (t === "number" && typeof x !== "number") { if (x === "" || typeof x === "object" || !isFinite(+x)) continue; o[k] = +x; } else if (t === "boolean") o[k] = !!x; else if ((t === "string" || t === "object") && typeof x !== t) continue; else o[k] = x; } return o; };
    const num = (v, def) => typeof v === "number" && isFinite(v) ? v : def, face = f => obj(f) ? { stock: typeof f.stock === "string" ? f.stock : "", fill: typeof f.fill === "string" ? f.fill : "", layers: arr(f.layers).filter(l => obj(l) && KINDS.has(l.kind)).map(l => { const n = newLayer(l.kind, typeof l.name === "string" ? l.name : ""); return { ...l, name: n.name || "Calque", x: num(l.x, 0.5), y: num(l.y, 0.5), scale: Math.max(0.01, num(l.scale, 1)), rot: num(l.rot, 0), opacity: num(l.opacity, 1), blend: typeof l.blend === "string" ? l.blend : "normal", visible: l.visible !== false, adj: like(n.adj, l.adj), fx: like(n.fx, l.fx), text: like(n.text, l.text), frame: like(n.frame, l.frame), bg: like(n.bg, l.bg), badge: like(n.badge, l.badge), picks: arr(l.picks).filter(p => Array.isArray(p) && p.length >= 3 && p.every(isFinite)).slice(0, 4), win: Array.isArray(l.win) && l.win.length === 4 && l.win.every(isFinite) ? l.win : undefined, src: typeof l.src === "string" || obj(l.src) ? l.src : undefined }; }) } : { stock: "", fill: "", layers: [] };
    if (!obj(d)) return null; const isCard = c => obj(c) && [c.front, c.back].some(f => obj(f) && Array.isArray(f.layers)); const cards = arr(d.cards).filter(isCard); if (!cards.length) { if (!isCard(d)) return null; cards.push({ name: "Carte 1", front: d.front, back: d.back }); }
    const custom = like(project.custom, d.custom); for (const k of ["w", "h"]) if (!(custom[k] >= 10)) delete custom[k];
    return { ...d, title: typeof d.title === "string" ? d.title : "", images: obj(d.images) ? d.images : {}, custom, print: like(project.print, d.print), protect: like(project.protect, d.protect), pack: like(project.pack, d.pack), dieline: like(project.dieline, d.dieline), backStyle: obj(d.backStyle) ? like(project.backStyle, d.backStyle) : null, impose: like(project.impose, d.impose), mock: obj(d.mock) ? { ...d.mock, opts: obj(d.mock.opts) ? d.mock.opts : {}, assign: obj(d.mock.assign) ? d.mock.assign : {}, light: obj(d.mock.light) ? d.mock.light : {} } : null, cardIndex: Math.max(0, Math.round(num(d.cardIndex, 0))),
      cards: cards.map((c, i) => ({ id: typeof c.id === "string" ? c.id : "", name: typeof c.name === "string" && c.name ? c.name : "Carte " + (i + 1), rarity: typeof c.rarity === "string" ? c.rarity : "", qty: num(c.qty, 1), notes: typeof c.notes === "string" ? c.notes : "", thumb: c.thumb, front: face(c.front), back: face(c.back) })) };
  }
  /* the project of before, kept while another one opens: its cards as they are, its settings as copies */
  const HELD = ["custom", "print", "protect", "pack", "dieline", "backStyle", "impose", "mock", "glare"];
  function holdProject() { const o = {}; for (const k of Object.keys(project)) o[k] = HELD.includes(k) ? JSON.parse(JSON.stringify(project[k])) : project[k]; return o; }
  function putBackProject(held) { loadRun++; for (const k of Object.keys(held)) { if (HELD.includes(k)) { for (const q of Object.keys(project[k])) delete project[k][q]; Object.assign(project[k], JSON.parse(JSON.stringify(held[k]))); } else project[k] = held[k]; } projectShown(true); projectReady(); }
  let loadRun = 0;
  /* everything on screen that shows the project as a whole */
  function projectShown(keepPage) {
    packSync(); $("#impSheet").value = project.impose.sheet; $("#impWhat").value = project.impose.what; $("#impCopies").value = project.impose.copies; $("#impBack").checked = !!project.impose.back;
    syncGlobalsToUI(); ui.selDoc = "front"; ui.selId = project.front.layers[project.front.layers.length - 1]?.id || null; ui.face = "front"; flipEl.style.setProperty("--flip", "0deg"); for (const b of $$("[data-face]")) b.setAttribute("aria-pressed", String(b.dataset.face === "front")); applyFormat(); renderFormats(); renderDielineOpts(); if (!keepPage && ui.page !== "atelier") setPage("atelier"); if (ui.page === "accueil") renderHome();
  }
  /* its pictures are there: a new history starts */
  function projectReady() { history.muted = false; history.stack = []; history.idx = -1; for (const h of Object.values(UNDO)) { h.stack = []; h.idx = -1; } refreshLayers(); syncInspector(); invalidateThumbs(); renderSeries(true); if (ui.page === "accueil") renderHome(); if (ui.page === "plans") { renderDieline(); renderPreflight(); renderPrintPanel(); } mockInvalidate(true); emptySync(); ui.dirty = true; commit(); undoOpen(ui.page, ui.page); }
  function loadProjectData(d, keepPage) {
    d = projectCheck(d); if (!d) throw new Error("projet illisible"); const run = ++loadRun;
    history.muted = true;
    project.formatId = FORMATS.some(f => f.id === d.formatId) ? d.formatId : (FORMAT_OLD[d.formatId] || "tcg"); Object.assign(project.custom, d.custom || {}); project.edge = d.edge || ""; project.coatKind = d.coatKind || "gloss"; project.coat = d.coat ?? 60; project.grain = d.grain ?? 50; grainSet(d); project.grainFront = d.grainFront !== false; project.grainBack = d.grainBack !== false; /* a save from before the switches had the texture on both faces */ glareSet(d.glare || glareLast()); Object.assign(project.print, d.print || {}); Object.assign(project.protect, d.protect || {}); Object.assign(project.pack, d.pack || {}, { cards: PACK_CARDS }); Object.assign(project.dieline, d.dieline || {}); Object.assign(project.backStyle, BACK_OPT, d.backStyle || {}); ui.backMigrate = !(d.backStyle && d.backStyle.v >= 2); if (ui.backMigrate) project.backStyle.style = "official"; project.backStyle.v = 2; Object.assign(project.impose, d.impose || {}); project.support = d.support || "booster"; project.title = d.title || "Ma série"; if (d.mock) { Object.assign(project.mock, d.mock); project.mock.opts = project.mock.opts || {}; project.mock.assign = project.mock.assign || {}; project.mock.light = project.mock.light || {}; } boxRenew(); project.hiddenArts = Array.isArray(d.hiddenArts) ? d.hiddenArts.filter(x => typeof x === "string") : [];
    for (const doc of allDocs()) for (const l of doc.layers) for (const g of [R, RB, T, PK]) if (g) g.drop(l.id);
    const cardsData = d.cards && d.cards.length ? d.cards : [{ name: "Carte 1", front: d.front, back: d.back }];
    const imgCache = new Map(); const getImg = url => { if (!imgCache.has(url)) imgCache.set(url, savedPicture(url)); return imgCache.get(url); };
    let pending = 0, finished = false; const toRegen = [];
    const finish = () => { if (finished || run !== loadRun) return; finished = true; projectReady(); };
    const done = () => { if (--pending <= 0) finish(); };
    project.cards = cardsData.map((cd, ci) => {
      const card = { id: cd.id || uid(), name: cd.name || "Carte " + (ci + 1), rarity: cd.rarity || "", qty: cd.qty == null ? 1 : Math.max(0, cd.qty | 0), notes: cd.notes || "", thumb: typeof cd.thumb === "string" && cd.thumb.startsWith("data:image/") ? cd.thumb : "", stale: !cd.thumb, pre: null, front: { id: "front", layers: [], stock: cd.front.stock || "#f6f3ec", fill: (cd.front && cd.front.fill) || "", coat: 0.6 }, back: { id: "back", layers: [], stock: cd.back.stock || "#f6f3ec", fill: (cd.back && cd.back.fill) || "", coat: 0.6 } };
      for (const id of ["front", "back"]) for (const sl of (cd[id] && cd[id].layers) || []) {
        const l = newLayer(sl.kind, sl.name); Object.assign(l, { x: sl.x, y: sl.y, scale: sl.scale, rot: sl.rot, opacity: sl.opacity, blend: sl.blend, visible: sl.visible, adj: { ...l.adj, ...sl.adj }, fx: { ...base, ...sl.fx }, picks: sl.picks || [], pickTol: sl.pickTol ?? 0.22, win: sl.win || l.win, keep: !!sl.keep, presetId: PRESET_BY_ID[sl.presetId] ? sl.presetId : "i-none", text: { ...l.text, ...sl.text }, frame: { ...l.frame, ...sl.frame }, bg: { ...l.bg, ...sl.bg }, badge: { ...l.badge, ...sl.badge } }); if (ui.backMigrate && l.kind === "back" && l.presetId === "h-rainbow") applyPreset(l, "i-none"); card[id].layers.push(l);
        /* projects saved before finishes had a natural zone: a holographic film left on the contours by the old default goes back on the whole card */
        if (sl.kind === "image" && sl.fx && sl.fx.zoneUser === undefined) { const pp = PRESET_BY_ID[l.presetId]; if (pp && pp.cat === "holo" && l.fx.mask === 10 && !l.fx.clip) l.fx.mask = 0; l.fx.zoneUser = 0; }
        if (sl.kind === "image" && sl.src) {
          let pr = null; if (sl.src.startsWith("lib:")) { const art = ART_LIBRARY.find(a => a.id === sl.src.slice(4)); if (art) { l.assetId = art.id; pr = loadArt(art); } } else if (sl.src.startsWith("img:")) { const url = (d.images || {})[sl.src.slice(4)]; if (url) pr = getImg(url); } else pr = getImg(sl.src);
          if (pr) { pending++; pr.then(im => sl.subj && !subjBySrc.get(im) ? getImg(sl.subj).then(si => { si._sid = ++subjSeq; subjBySrc.set(im, si); return im; }, () => im) : im).then(im => { setSrc(l, im); done(); }).catch(done); }
        } else if (sl.kind !== "image") toRegen.push(l);
        if (sl.mask) { const mi = new Image(); mi.onload = () => { l.maskImg = mi; l.maskVersion++; ui.dirty = true; }; mi.src = sl.mask; }
        if (sl.relief) { const ri = new Image(); ri.onload = () => { l.reliefImg = ri; l.reliefVersion = (l.reliefVersion || 0) + 1; ui.dirty = true; }; ri.src = sl.relief; }
      }
      return card;
    });
    project.cardIndex = Math.min(Math.max(0, d.cardIndex || 0), project.cards.length - 1); project.front = project.cards[project.cardIndex].front; project.back = project.cards[project.cardIndex].back;
    for (const l of toRegen) regen(l);
    projectShown(keepPage); if (pending === 0) finish();
  }

  /* ---- boot ---- */
  const patSel = $("#pattern"); for (const [k, v] of Object.entries(P)) { const o = document.createElement("option"); o.value = v; o.textContent = PATTERN_LABELS[k]; patSel.append(o); }
  const palSel = $("#palette"); PALETTES.forEach((n, i) => { const o = document.createElement("option"); o.value = i; o.textContent = n; palSel.append(o); });
  const tintSel = $("#tint"); for (const [k, lab] of Object.entries(TINT_LABELS)) { const o = document.createElement("option"); o.value = k; o.textContent = lab; tintSel.append(o); }
  const accSel = $("#accentType"); for (const a of ACCENTS) { const o = document.createElement("option"); o.value = a.type; o.textContent = a.label; accSel.append(o); }
  renderFormats(); renderCatTabs(); renderDielineOpts(); renderRef();
  $("#fmtFilter").addEventListener("input", renderFormats);
  /* a new project is an empty card: its illustration is chosen at the Illustration step */
  function defaultProject() { ensureBackLayer(); ui.selDoc = "front"; ui.selId = null; syncGlobalsToUI(); applyFormat(); refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit(); }
  (async () => {
    await null; let restored = false;
    if (!params.get("fresh")) { try { let d = await idbGet("atelier").catch(() => null); if (!d) { const saved = localStorage.getItem("prisme-project"); if (saved) d = JSON.parse(saved); } if (d && projectCheck(d)) { loadProjectData(d, true); restored = true; } } catch (e) { console.warn(e); loadRun++; history.muted = false; } }
    if (!restored) defaultProject();
  })();
  applyZoom(); updateUndo(); requestAnimationFrame(frame);
  if (document.fonts && document.fonts.load) Promise.all(["700 40px Unbounded", "800 40px Cinzel", "700 40px Manrope"].map(f => document.fonts.load(f).catch(() => null))).then(() => { genEpoch++; for (const doc of allDocs()) for (const l of doc.layers) if (l.kind === "text" || l.kind === "badge" || l.kind === "back") regen(l); for (const c of project.cards) if (c.srev && c.front.layers.some(l => l.kind === "text" || l.kind === "badge")) stale(c); renderBacks(); ui.dirty = true; });
  $("#shimBtn").addEventListener("click", () => shimmer());
  { /* the lamp can be dragged over the card, or set with the sliders */
    const hd = document.createElement("button"); hd.type = "button"; hd.id = "lightHandle"; hd.className = "lighthandle"; hd.hidden = true; hd.setAttribute("aria-label", "Lampe : glisser pour la déplacer, flèches pour ajuster"); hd.title = "Glisser pour déplacer la lampe"; $("#protect").append(hd); let drag = false;
    const at = e => { const r = card.getBoundingClientRect(); ML.x = clamp(Math.round(100 / r.width * (e.clientX - r.left)), -40, 140); ML.y = clamp(Math.round(100 / r.height * (e.clientY - r.top)), -40, 140); mlApply(); };
    hd.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); drag = true; hd.setPointerCapture(e.pointerId); hd.classList.add("grabbing"); });
    hd.addEventListener("pointermove", e => { e.stopPropagation(); if (drag) at(e); });
    const end = e => { e.stopPropagation(); drag = false; hd.classList.remove("grabbing"); }; hd.addEventListener("pointerup", end); hd.addEventListener("pointercancel", end);
    hd.addEventListener("keydown", e => { const k = e.key, st = e.shiftKey ? 10 : 2; if (k === "ArrowLeft") ML.x = clamp(ML.x - st, -40, 140); else if (k === "ArrowRight") ML.x = clamp(ML.x + st, -40, 140); else if (k === "ArrowUp") ML.y = clamp(ML.y - st, -40, 140); else if (k === "ArrowDown") ML.y = clamp(ML.y + st, -40, 140); else return; e.preventDefault(); e.stopPropagation(); mlApply(); });
    for (const [id, fn] of [["mlX", v => { ML.x = v; }], ["mlY", v => { ML.y = v; }], ["mlS", v => { ML.soft = v / 100; }], ["mlZ", v => { ML.z = v / 100; }], ["mlP", v => { ML.power = v / 100; }], ["mlW", v => { ML.warm = v / 100; }]]) $("#" + id).addEventListener("input", e => { fn(+e.target.value); mlApply(); });
    $("#lightSel").addEventListener("change", e => { setLight(e.target.value); if (e.target.value === "manual") { lbTab("lamp"); lightFold(true); } });
    /* the lamp settings stay folded: the card keeps the room */
    const lightFold = v => { $("#lightBar").hidden = !v; $("#lightMore").setAttribute("aria-expanded", String(v)); try { localStorage.setItem("layrys-lightbar", v ? "1" : ""); } catch (e) {} mlSync(); };
    { let v = false; try { v = localStorage.getItem("layrys-lightbar") === "1"; } catch (e) {} $("#lightMore").addEventListener("click", () => lightFold($("#lightBar").hidden)); lightFold(v); }
    $("#reliefZone").addEventListener("change", e => { const l = sel(); if (!l) return; const v = +e.target.value; if (v === 3 && !l.reliefImg) { openMaskEditor("relief"); return; } l.fx.reliefZone = v; ui.dirty = true; invalidateThumbs(); commit(); });
    $("#reliefDetect").addEventListener("click", () => openMaskEditor("relief", "detect"));
    $("#reliefPaint").addEventListener("click", () => openMaskEditor("relief"));
    mlSync();
  }
  window.Layrys = window.Prisme = { RECIPES, applyRecipe, setPerf, perfFeed, perf, perfReport, paceScale, anBusy, anFlush, shimmer, setCard, declineRarities, newCard, openMaskEditor, toggleCompare, toggleProof, exportVideo, exportImposition, exportPdf, preflightItems, renderSeries, setLight, LIGHTS, project, ui, PRESETS, FORMATS, sel, applyPreset, setPage, setFace, addImageLayer, snapshotDoc, exportPrintFiles, currentDieline, selectFormat, commit };
