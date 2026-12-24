
  /* ---- v67: the tutorial. Seven chapters, from an empty card to the exported files, then the presentation. A small panel stays in a corner, points at the real
     control of each step and notices when the user has done what it asks. Nothing is blocked: the app stays usable under it, and the panel can be paused,
     closed, resumed after a reload, restarted, or opened at any chapter. Progress is kept on the device (key layrys-tuto). ---- */
  const tourMain = () => { const imgs = project.front.layers.filter(l => l.kind === "image" && l.src); return [...imgs].reverse().find(l => l.visible) || imgs[0] || null; };
  /* the smallest box that holds two controls: a step can point at a group that has no id of its own */
  /* a target made of the controls from a to b inside their common panel, when no element wraps just them: it answers the three calls a target gets (its box, its parent, what it contains) */
  const tourSpan = (a, b) => () => { const x = document.querySelector(a), y = document.querySelector(b); if (!x || !y) return x || y; let n = x.parentElement; while (n && !n.contains(y)) n = n.parentElement; if (!n) return x;
    let cx = x, cy = y; while (cx.parentElement !== n) cx = cx.parentElement; while (cy.parentElement !== n) cy = cy.parentElement; if (cx === cy) return cx;
    return { parentElement: n, getBoundingClientRect() { const p = cx.getBoundingClientRect(), q = cy.getBoundingClientRect(), l = Math.min(p.left, q.left), t = Math.min(p.top, q.top), r = Math.max(p.right, q.right), m = Math.max(p.bottom, q.bottom); return { left: l, top: t, right: r, bottom: m, width: r - l, height: m - t }; },
      contains(e) { let c = e; while (c && c.parentElement !== n) c = c.parentElement; return !!c && !(cx.compareDocumentPosition(c) & 2) && !(cy.compareDocumentPosition(c) & 4); } }; };
  const tourBox = (a, b) => () => { const x = document.querySelector(a), y = document.querySelector(b); if (!x || !y) return x || y; let n = x; while (n && !n.contains(y)) n = n.parentElement; return n; };
  const tourFx = () => selDoc().layers.map(l => l.id + ":" + l.presetId).join(), tourZones = () => selDoc().layers.map(l => l.id + ":" + l.fx.mask + ":" + l.fx.maskInvert).join();
  const TUTO = [
    { id: "format", name: "Format", page: "format", steps: [
      { page: "accueil", title: "Bienvenue dans LAYRIS", text: "Tu vas fabriquer une carte pour de vrai : son format, son illustration, ses finitions, puis les fichiers pour l'imprimeur et sa présentation. Je te montre le bon bouton à chaque fois. Tu peux t'arrêter et reprendre quand tu veux." },
      { target: "#formats", title: "Choisis le format de ta carte", text: "Tout part de la taille de la carte : le cadrage, les repères d'impression et les maquettes s'y adaptent. TCG / Poker, 63 × 88 mm, est le format de la plupart des jeux.", todo: "Clique sur un format", act: "click", auto: true },
      { target: tourSpan("#core", "#grain"), title: "Choisis le carton et le laminage", text: "Le carton, le laminage brillant ou mat et la texture cartonnée, réglable pour chaque face, changent les reflets de la carte. Ces choix sont reportés dans la fiche pour l'imprimeur.", todo: "Change un réglage, ou garde ceux proposés", act: "input" },
    ] },
    { id: "image", name: "Illustration", page: "image", steps: [
      { target: tourSpan("#crLib", "#imgGrid"), title: "Choisis ton illustration", text: "Une carte neuve est vide. Clique sur un exemple, ou importe ta propre image avec « Importer mon image ».", todo: "Choisis une image", done: () => cardHasArt(), auto: true },
      { target: "#card", need: "art", title: "Cadre l'image", text: "Glisse l'image sur la carte pour la placer. La molette change sa taille. Elle doit couvrir toute la carte, fond perdu compris.", todo: "Déplace ou redimensionne l'image",
        start: s => { const l = tourMain(); s.v = l ? [l.x, l.y, l.scale].join() : ""; }, done: s => { const l = tourMain(); return !!l && [l.x, l.y, l.scale].join() !== s.v; } },
      { target: "#crImg", need: "art", title: "Tourne, retourne, remplis", text: "Dans « Cadrer », tu peux tourner l'image, la retourner en miroir, lui faire remplir la carte ou la centrer sur le sujet.", todo: "Essaie un bouton ou un curseur", act: "input" },
      { target: "#crAdj", need: "art", title: "Ajuste les couleurs", text: "Luminosité, contraste, saturation, température et netteté se voient à l'écran et partent dans les fichiers d'impression. « Réinitialiser » revient à l'image d'origine.", todo: "Bouge un curseur", act: "input" },
    ] },
    { id: "atelier", name: "Finitions", page: "atelier", steps: [
      { tab: "fx", target: "#effects", need: "art", title: "Pose une finition", text: "Une finition est un effet d'impression : film holo, dorure, vernis, relief. Survole une vignette pour l'essayer sur la carte, clique pour la poser.", todo: "Clique sur une finition",
        start: s => { endPreview(); s.v = tourFx(); }, done: s => !ui.pv && tourFx() !== s.v && selDoc().layers.some(l => l.presetId && l.presetId !== "i-none"), auto: true },
      { tab: "zone", target: "#zones", need: "art", title: "Choisis où elle va", text: "Une finition ne couvre pas forcément toute la carte : partout, le sujet, les contours, une couleur. Cette zone devient le masque envoyé à l'imprimeur.", todo: "Clique sur une zone",
        start: s => { endPreview(); s.v = tourZones(); }, done: s => !ui.pv && tourZones() !== s.v, auto: true },
      { tab: "zone", target: "#zoneViews", actIn: '#insp [data-pane="zone"]', need: "art", title: "Vérifie et affine le masque", text: "« Zone teintée » montre la zone sur la carte, « Masque » montre le fichier noir et blanc de l'imprimeur. Les curseurs en dessous adoucissent le bord ou le déplacent.", todo: "Change de vue ou bouge un curseur", act: "input" },
      { target: "#card", need: "art", title: "Incline la carte", text: "Fais glisser la carte : la finition réagit à la lumière comme sur une vraie carte. « Lumière et reflets », sous la carte, règle la lampe et, si tu en veux, ajoute des reflets blancs.", todo: "Incline la carte",
        pre: () => { const b = document.querySelector('#zoneViews [data-zview="0"]'); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); },
        start: s => { s.v = false; }, done: s => { if (!s.v) { const cs = getComputedStyle(tiltEl), a = parseFloat(cs.getPropertyValue("--rotate-x")) || 0, b = parseFloat(cs.getPropertyValue("--rotate-y")) || 0; if (Math.abs(a) + Math.abs(b) > 2) s.v = true; } return s.v; } },
      { tab: "layers", target: "#stackAdd", need: "art", title: "Ajoute une deuxième finition", text: "Chaque finition est un calque, avec sa propre zone. Le bouton « Finition » en ajoute une par-dessus, par exemple un vernis brillant sur le sujet.", todo: "Clique sur « Finition »",
        start: s => { s.v = project.front.layers.length + project.back.layers.length; }, done: s => project.front.layers.length + project.back.layers.length > s.v, auto: true },
      { tab: "layers", target: "#stackList", need: "art", title: "Lis la liste des calques", text: "Chaque ligne donne le type du calque, sa finition, sa zone et le fichier que recevra l'imprimeur. L'œil masque un calque, les flèches changent l'ordre." },
    ] },
    { id: "serie", name: "Série", page: "serie", steps: [
      { target: "#serieNew", title: "Ajoute une carte", text: "Une série est la liste des cartes de ton set. Ajoute-en une : elle arrive vide, tu choisiras son illustration dans la page Illustration.", todo: "Clique sur « Ajouter une carte »",
        start: s => { s.v = project.cards.length; }, done: s => project.cards.length > s.v, auto: true },
      { target: "#contact", title: "Nom, rareté, exemplaires", text: "Sur chaque ligne, donne un nom à la carte, une rareté et le nombre d'exemplaires à imprimer. Un clic sur la vignette en fait la carte en cours.", todo: "Change un nom, une rareté ou une quantité", act: "input" },
      { target: "#serieSum", title: "Lis le résumé", text: "Le résumé compte les cartes, les exemplaires et les feuilles à imprimer. Le calcul du tirage et la planche d'imposition sont plus bas, repliés : ouvre-les si tu en as besoin." },
    ] },
    { id: "plans", name: "Impression", page: "plans", steps: [
      { target: "#dielineView", title: "Lis la planche", text: "Voici ce que reçoit l'imprimeur. Trait rose : le fond perdu, l'image doit aller jusque-là. Trait noir : la coupe. Tirets verts : la zone de sécurité, aucun texte en dehors. Les petits traits aux coins sont les repères de coupe." },
      { target: "#plLayers", title: "Choisis les fichiers pour l'imprimeur", text: "Une ligne par fichier : le visuel, puis un masque par finition. Clique sur une ligne pour la voir sur la planche, décoche celles que tu n'envoies pas.", todo: "Clique sur une ligne ou une case", act: "click" },
      { target: "#preflight", pre: () => { const d = document.querySelector("#preAcc"); if (d && d.tagName === "DETAILS") d.open = true; }, title: "Contrôle avant d'envoyer", text: "LAYRIS vérifie la résolution de l'image, le fond perdu et les zones des finitions. Corrige ce qui est signalé avant d'exporter." },
      { target: "#plZip", title: "Exporte le dossier", text: "Le dossier ZIP réunit les visuels, les masques cochés, les plans et la fiche technique. C'est lui que tu envoies à l'imprimeur.", todo: "Clique pour exporter, ou passe", act: "click" },
    ] },
    { id: "maquettes", name: "Maquettes", page: "maquettes", steps: [
      { target: "#mkProducts", pre: () => { const t = document.querySelector("#mkSideToggle"); if (t && t.getAttribute("aria-pressed") === "false") t.click(); mkMode("prod"); }, title: "Choisis un produit", text: "Booster, slab gradé, cadre, classeur : clique sur une vignette pour voir ta carte dedans. Les flèches au-dessus de la vue passent au produit suivant.", todo: "Clique sur un produit", act: "click", auto: true },
      { target: "#mkStage", title: "Fais-le tourner", text: "Glisse pour tourner le produit, utilise la molette pour zoomer, double-clique pour recentrer.", todo: "Fais tourner le produit", act: "drag" },
      { target: "#mkMode", pre: () => { const t = document.querySelector("#mkSideToggle"); if (t && t.getAttribute("aria-pressed") === "false") t.click(); }, title: "Règle ses options", text: "Passe sur « Réglages » : matière (plexiglas, verre, givré, fumé, irisé…), étiquette, note, vue éclatée, cartes montrées, lumière. « Réinitialiser » revient aux valeurs de départ.", todo: "Clique sur « Réglages »", done: () => ui.mkMode === "set" },
      { target: "#mkShot", title: "Garde une image", text: "Ce bouton enregistre la vue en PNG, pour montrer ta carte avant même de l'imprimer.", todo: "Clique pour enregistrer, ou passe", act: "click" },
    ] },
    { id: "studio", name: "Studio", page: "studio", steps: [
      { target: "#stAnims", pre: () => stTab("move"), title: "Choisis un mouvement", text: "Une carte, plusieurs cartes ou un deck entier : clique sur un mouvement pour le voir joué avec tes cartes.", todo: "Clique sur un mouvement", act: "click", auto: true },
      { target: "#stFx", pre: () => stTab("fx"), title: "Ajoute un effet", text: "Coche un effet pour le voir tout de suite. Le petit bouton de réglage à côté de son nom ouvre ses options : quantité, taille, vitesse, couleurs.", todo: "Coche un effet", act: "input" },
      { target: tourBox("#stPlay", "#stSeek"), title: "Lance, mets en pause", text: "Le bouton lance ou arrête l'animation, la barre permet d'aller à un instant précis.", todo: "Clique sur lecture ou pause", act: "input" },
      { target: "#stFull", title: "Passe en plein écran", text: "L'animation prend tout l'écran. Pour revenir : le bouton « Quitter le plein écran », la touche Échap ou la touche F.", todo: "Clique, regarde, puis reviens", act: "click" },
      { target: tourBox("#stRec", "#stShot"), title: "Exporte la vidéo ou une image", text: "« Créer la vidéo » calcule l'animation image par image, « Image PNG » garde l'instant affiché.", todo: "Clique pour exporter, ou passe", act: "click" },
      { page: "accueil", title: "Tu as fait le tour", text: "Ton travail est enregistré sur cet appareil. Si ton illustration n'a ni cadre ni nom, « Cadre et texte » en ajoute. Tu peux rejouer un chapitre quand tu veux depuis la page Tutoriel." },
    ] },
  ];
  const TOUR = []; TUTO.forEach((c, ci) => { c.first = TOUR.length; c.steps.forEach((s, si) => TOUR.push(Object.assign({ page: c.page, ch: ci, n: si }, s))); });
  const tour = { i: -1, st: {}, timer: 0, auto: 0, el: null, ok: null, was: false, acted: false, dn: null, vis: null, save: { i: 0, ok: {}, st: "new" } };
  { try { const d = JSON.parse(localStorage.getItem("layrys-tuto") || "null"); if (d && typeof d.i === "number") tour.save = { i: Math.max(0, Math.min(TOUR.length - 1, d.i | 0)), ok: d.ok && typeof d.ok === "object" ? d.ok : {}, st: ["run", "pause", "off", "done"].includes(d.st) ? d.st : "new" }; } catch (e) {}
    if (tour.save.st === "run") tour.save.st = "pause"; /* after a reload the tutorial waits in its corner: it never takes over the opening */ }
  const tourChDone = ci => TUTO[ci].steps.filter((s, si) => tour.save.ok[TUTO[ci].first + si]).length;
  const tourWhere = () => { const s = TOUR[tour.save.i]; return TUTO[s.ch].name + ", " + (s.n + 1) + " sur " + TUTO[s.ch].steps.length; };
  function tourStore() { try { localStorage.setItem("layrys-tuto", JSON.stringify(tour.save)); } catch (e) {} tourSync(); }
  function tourTarget(s) { if (s.need === "art" && !cardHasArt()) { const n = document.querySelector("#emptyNote"); if (n && !n.hidden && n.getClientRects().length) return n; if (s.page === "image") return tourSpan("#crLib", "#imgGrid")(); } return typeof s.target === "function" ? s.target() : s.target ? document.querySelector(s.target) : null; }
  function tourClip(t) {
    const r = t.getBoundingClientRect(); let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let n = t.parentElement; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.overflowX === "visible" && cs.overflowY === "visible") continue; const q = n.getBoundingClientRect(); if (cs.overflowX !== "visible") { x0 = Math.max(x0, q.left); x1 = Math.min(x1, q.right); } if (cs.overflowY !== "visible") { y0 = Math.max(y0, q.top); y1 = Math.min(y1, q.bottom); } }
    x0 = Math.max(x0, 0); y0 = Math.max(y0, 0); x1 = Math.min(x1, innerWidth); y1 = Math.min(y1, innerHeight); return { left: x0, top: y0, right: x1, bottom: y1, width: x1 - x0, height: y1 - y0 };
  }
  /* brings a target into its scrolling panels without ever scrolling the app shell itself (scrollIntoView would also shift the whole page) */
  function tourSee(t) {
    for (let n = t.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) { if (n.scrollHeight <= n.clientHeight + 4) continue; const oy = getComputedStyle(n).overflowY; if (oy !== "auto" && oy !== "scroll") continue;
      const q = n.getBoundingClientRect(), r = t.getBoundingClientRect(); if (r.top >= q.top + 8 && r.bottom <= q.bottom - 8) continue; n.scrollTop += (r.top - q.top) - (r.height < n.clientHeight - 24 ? (n.clientHeight - r.height) / 2 : 12); }
    const root = document.scrollingElement || document.documentElement; if (document.body.scrollTop) document.body.scrollTop = 0;
    if (root.scrollHeight <= root.clientHeight + 4) { if (root.scrollTop) root.scrollTop = 0; return; }
    const r = t.getBoundingClientRect(), top = 76, room = innerHeight - top - 16; if (r.top >= top && r.bottom <= innerHeight - 16) return; root.scrollTop += r.top - top - (r.height < room ? (room - r.height) / 2 : 0);
  }
  function tourBuild() {
    if (tour.el) return; const el = document.createElement("div"); el.className = "tour"; el.hidden = true;
    el.innerHTML = '<div class="tour__ring" hidden></div><section class="tour__card" role="dialog" aria-label="Tutoriel" hidden><header class="tour__head"><span class="tour__av"></span><div><span class="tour__count"></span><b class="tour__title"></b></div>'
      + '<span class="tour__tools"><button type="button" class="tour__menu" aria-expanded="false" title="Voir les chapitres" aria-label="Voir les chapitres">' + ICO("book", 1) + '</button><button type="button" class="tour__min" title="Mettre en pause" aria-label="Mettre le tutoriel en pause">' + ICO("minus", 1) + '</button><button type="button" class="tour__x" title="Quitter le tutoriel (Échap)" aria-label="Quitter le tutoriel">' + ICO("close", 1) + '</button></span></header>'
      + '<div class="tour__chaps" hidden><ol></ol><button type="button" class="link-btn tour__redo">' + ICO("undo", 1) + ' Recommencer depuis le début</button></div>'
      + '<div class="tour__body" aria-live="polite"><p class="tour__text"></p><p class="tour__todo" hidden></p></div><div class="tour__segs" aria-hidden="true"></div>'
      + '<footer class="tour__foot"><button type="button" class="link-btn tour__prev">Précédent</button><span class="tour__n"></span><button type="button" class="btn primary small tour__next">Suivant</button></footer></section>'
      + '<div class="tour__pill" hidden><button type="button" class="tour__resume">' + ICO("play", 1) + '<span></span></button><button type="button" class="tour__pillx" title="Fermer le tutoriel" aria-label="Fermer le tutoriel">' + ICO("close", 1) + '</button></div>';
    document.body.append(el); tour.el = el; const q = c => el.querySelector(c);
    const logo = document.querySelector(".brand .brand__mark"); if (logo) { const av = q(".tour__av"); av.classList.add("guideav"); av.append(logo.cloneNode(true)); }
    q(".tour__segs").innerHTML = TUTO.map(() => "<span><i></i></span>").join("");
    q(".tour__x").addEventListener("click", () => tourEnd(false)); q(".tour__min").addEventListener("click", tourPause); q(".tour__prev").addEventListener("click", () => tourGo(tour.i - 1));
    q(".tour__next").addEventListener("click", () => { if (tour.i < 0) return; const now = performance.now(); if (now - (tour.nextAt || 0) < 450) return; tour.nextAt = now; /* a double click moves one step, not two */ tour.save.ok[tour.i] = 1; if (tour.i >= TOUR.length - 1) tourEnd(true); else tourGo(tour.i + 1); });
    q(".tour__menu").addEventListener("click", () => tourChaps(q(".tour__chaps").hidden)); q(".tour__redo").addEventListener("click", tourRestart);
    q(".tour__resume").addEventListener("click", tourStart); q(".tour__pillx").addEventListener("click", () => tourEnd(false));
    q(".tour__chaps ol").addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if (b) tourChapter(+b.dataset.ch); });
  }
  function tourChaps(open) { const el = tour.el; if (!el) return; el.querySelector(".tour__chaps").hidden = !open; el.querySelector(".tour__body").hidden = open; el.querySelector(".tour__menu").setAttribute("aria-expanded", String(open)); if (open) clearTimeout(tour.auto); }
  /* everything that shows the progress outside the panel: the home offer, the Guide page, the paused pill, the list of chapters */
  function tourSync() {
    const sv = tour.save, started = sv.st !== "new" && sv.st !== "done" && (sv.i > 0 || Object.keys(sv.ok).length > 0), row = (ci, cur) => { const c = TUTO[ci], d = tourChDone(ci), all = d >= c.steps.length; return '<li><button type="button" data-ch="' + ci + '"' + (cur ? ' aria-current="step"' : "") + (all ? ' class="is-done"' : "") + '><i>' + (all ? ICO("check", 1) : ci + 1) + '</i><b>' + c.name + '</b><span>' + (all ? "fait" : d + " sur " + c.steps.length) + '</span></button></li>'; };
    const cur = tour.i >= 0 ? TOUR[tour.i].ch : started ? TOUR[sv.i].ch : -1, html = TUTO.map((c, ci) => row(ci, ci === cur)).join("");
    if (tour.el) { tour.el.querySelector(".tour__chaps ol").innerHTML = html; const pill = tour.el.querySelector(".tour__pill"); pill.hidden = !(sv.st === "pause" && tour.i < 0); if (!pill.hidden) { tour.el.hidden = false; pill.querySelector("span").textContent = "Reprendre le tutoriel · " + tourWhere(); }
      tour.el.querySelectorAll(".tour__segs span").forEach((sp, ci) => { sp.firstChild.style.width = (tourChDone(ci) / TUTO[ci].steps.length * 100) + "%"; sp.classList.toggle("is-cur", ci === cur); }); }
    const gl = document.querySelector("#tutoChaps"); if (gl) gl.innerHTML = html;
    for (const b of $$("[data-tour]")) { const t = b.querySelector("[data-tour-t]"); if (t) t.textContent = started ? "Reprendre le tutoriel" : sv.st === "done" ? "Refaire le tutoriel" : "Commencer le tutoriel"; }
    for (const b of $$("[data-tour-redo]")) b.hidden = !started;
    const gs = document.querySelector("#tutoState"); if (gs) gs.textContent = sv.st === "done" ? "Tutoriel terminé. Tu peux rejouer un chapitre." : started ? "En cours : " + tourWhere() + "." : "7 chapitres, " + TOUR.length + " gestes à faire toi-même. Compte une dizaine de minutes.";
  }
  /* the panel goes to the corner where it hides the least of what the step points at */
  function tourPlace(r) {
    const card = tour.el.querySelector(".tour__card"), w = card.offsetWidth || 350, h = card.offsetHeight || 230, rail = document.querySelector(".rail"), lx = (rail && innerWidth > 980 ? rail.getBoundingClientRect().right : 0) + 20, m = 20, top = 72;
    const spots = [["", lx, innerHeight - m - h], ["is-right", innerWidth - m - w, innerHeight - m - h], ["is-right is-top", innerWidth - m - w, top], ["is-top", lx, top]]; let best = spots[0], bo = Infinity;
    if (r) for (const sp of spots) { const ox = Math.max(0, Math.min(sp[1] + w, r.right) - Math.max(sp[1], r.left)), oy = Math.max(0, Math.min(sp[2] + h, r.bottom) - Math.max(sp[2], r.top)), o = ox * oy; if (o < bo - 400) { bo = o; best = sp; } }
    if (tour.spot !== best[0]) { tour.spot = best[0]; tour.el.classList.toggle("is-right", best[0].includes("is-right")); tour.el.classList.toggle("is-top", best[0].includes("is-top")); }
  }
  function tourTick() {
    if (tour.i < 0) return; const s = TOUR[tour.i], el = tour.el, ring = el.querySelector(".tour__ring"); const t = tourTarget(s); const r = t && ui.page === s.page ? tourClip(t) : null;
    const shown = !!r && r.width > 4 && r.height > 4; tour.vis = s.target ? shown : null; tour.at = tour.i;
    if (shown) { const p = 7, x0 = Math.max(2, r.left - p), y0 = Math.max(2, r.top - p), x1 = Math.min(innerWidth - 2, r.right + p), y1 = Math.min(innerHeight - 2, r.bottom + p); ring.hidden = false; ring.style.left = x0 + "px"; ring.style.top = y0 + "px"; ring.style.width = (x1 - x0) + "px"; ring.style.height = (y1 - y0) + "px"; } else ring.hidden = true;
    tourPlace(shown ? r : null);
    const blocked = s.need === "art" && !cardHasArt(), active = !!(s.done || s.act); let ok = false; if (!blocked && active) { try { ok = s.done ? !!s.done(tour.st) : tour.acted; } catch (e) {} }
    const key = (blocked ? "b" : "") + (ok ? "1" : "0"); if (key === tour.ok) return; const first = tour.ok === null; tour.ok = key;
    const td = el.querySelector(".tour__todo"), nx = el.querySelector(".tour__next"); td.hidden = !active && !blocked; td.classList.toggle("is-done", ok); td.classList.toggle("is-warn", blocked);
    td.innerHTML = ICO(ok ? "check" : blocked ? "image" : "right", 1) + "<span></span>"; nx.textContent = tour.i >= TOUR.length - 1 ? "Terminer" : tour.i === 0 ? "C'est parti" : ok || !active ? "Suivant" : "Passer"; nx.classList.toggle("is-ready", ok || !active);
    if (blocked) td.lastChild.textContent = "Il faut d'abord une illustration : choisis-en une, ou passe.";
    else if (ok) { tour.save.ok[tour.i] = 1; const go = s.auto && !first && tour.i < TOUR.length - 1; td.lastChild.textContent = first ? "Déjà fait. Tu peux passer à la suite." : go ? "C'est fait. On passe à la suite…" : "C'est fait. Continue quand tu veux."; tourStore(); clearTimeout(tour.auto); if (go) { const i = tour.i; tour.auto = setTimeout(() => { if (tour.i === i) tourGo(i + 1); }, 1500); } }
    else td.lastChild.textContent = "À toi : " + (s.todo || "");
  }
  function tourGo(i) {
    tourBuild(); clearTimeout(tour.auto); i = Math.max(0, Math.min(TOUR.length - 1, i)); tour.i = i; tour.st = {}; tour.ok = null; tour.acted = false; tour.dn = null; const s = TOUR[i], el = tour.el, c = TUTO[s.ch]; el.hidden = false;
    el.querySelector(".tour__card").hidden = false; el.querySelector(".tour__ring").hidden = true; tour.vis = null; tour.at = -1; tourChaps(false); tour.save.i = i; tour.save.st = "run";
    if (ui.page !== s.page) { setPage(s.page); const m = $(".main .page:not([hidden])"); if (m) m.scrollTop = 0; } if (s.pre) { try { s.pre(); } catch (e) {} } if (s.tab) { try { setTab(s.tab); } catch (e) {} } if (s.start) { try { s.start(tour.st); } catch (e) {} }
    el.querySelector(".tour__count").textContent = "Chapitre " + (s.ch + 1) + " sur " + TUTO.length + " · " + c.name; el.querySelector(".tour__title").textContent = s.title; el.querySelector(".tour__text").textContent = s.text;
    el.querySelector(".tour__n").textContent = (s.n + 1) + " / " + c.steps.length; el.querySelector(".tour__todo").hidden = true; el.querySelector(".tour__prev").hidden = i === 0;
    const see = () => { if (tour.i !== i) return; const t = tourTarget(s); if (t) tourSee(t); tourTick(); };
    clearInterval(tour.timer); tour.timer = setInterval(tourTick, 220); setTimeout(see, 60); setTimeout(see, 420); setTimeout(() => { if (tour.i === i && tour.vis === false) see(); }, 1100); document.documentElement.classList.add("touring"); tourStore();
  }
  function tourHide() { clearInterval(tour.timer); clearTimeout(tour.auto); tour.i = -1; tour.vis = null; if (tour.el) { tour.el.querySelector(".tour__card").hidden = true; tour.el.querySelector(".tour__ring").hidden = true; } document.documentElement.classList.remove("touring"); }
  function tourStart() { closeMenus(); const sv = tour.save; tourGo(sv.st === "done" || sv.st === "new" ? 0 : sv.i); }
  function tourRestart() { closeMenus(); tour.save = { i: 0, ok: {}, st: "run" }; tourGo(0); }
  function tourChapter(ci) { closeMenus(); const c = TUTO[Math.max(0, Math.min(TUTO.length - 1, ci))]; let i = c.first; for (let k = 0; k < c.steps.length; k++) if (!tour.save.ok[c.first + k]) { i = c.first + k; break; } tourGo(i); }
  function tourPause() { if (tour.i < 0) return; tourBuild(); tourHide(); tour.save.st = "pause"; tourStore(); }
  function tourEnd(finished) {
    tourBuild(); tourHide(); if (finished) { tour.save.st = "done"; tour.save.i = 0; TOUR.forEach((s, i) => { tour.save.ok[i] = 1; }); } else if (tour.save.st !== "done" && tour.save.st !== "new") tour.save.st = "off";
    tour.el.hidden = true; tourStore(); toast(finished ? "Tutoriel terminé. À toi de jouer." : "Tutoriel fermé. Tu le retrouves dans la page Tutoriel, là où tu t'es arrêté.");
  }
  { document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-tour], [data-tour-redo], [data-ch]"); if (!b || (tour.el && tour.el.contains(b))) return; if (b.hasAttribute("data-tour-redo")) tourRestart(); else if (b.hasAttribute("data-tour")) tourStart(); else if (b.closest("#tutoChaps")) tourChapter(+b.dataset.ch); });
    /* what the user does inside the highlighted control counts as the step being done, for the steps that have no finer test */
    const area = e => { if (tour.i < 0 || (tour.el && tour.el.contains(e.target))) return null; const s = TOUR[tour.i]; if (!s.act) return null; const a = s.actIn ? document.querySelector(s.actIn) : tourTarget(s); return a && a.contains(e.target) ? s : null; };
    document.addEventListener("click", e => { const s = area(e); if (s && (s.act === "click" || (s.act === "input" && e.target.closest("button, [role=button], label, summary")))) tour.acted = true; }, true);
    for (const ev of ["input", "change"]) document.addEventListener(ev, e => { const s = area(e); if (s && s.act !== "drag") tour.acted = true; }, true);
    document.addEventListener("pointerdown", e => { const s = area(e); tour.dn = s && s.act === "drag" ? [e.clientX, e.clientY] : null; }, true);
    document.addEventListener("pointermove", e => { if (tour.dn && tour.i >= 0 && Math.hypot(e.clientX - tour.dn[0], e.clientY - tour.dn[1]) > 8) { tour.acted = true; tour.dn = null; } }, true);
    document.addEventListener("pointerup", () => { tour.dn = null; }, true);
    document.addEventListener("wheel", e => { const s = area(e); if (s && s.act === "drag") tour.acted = true; }, { capture: true, passive: true });
    document.addEventListener("keydown", e => { if (e.key !== "Escape" || tour.i < 0 || FS.el || performance.now() - (FS.left || -1e9) < 700 || !$("#maskEditor").hidden || /input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || "")) return; if (!tour.el.querySelector(".tour__chaps").hidden) tourChaps(false); else tourEnd(false); });
    window.addEventListener("resize", () => tourTick());
    document.addEventListener("scroll", () => { if (tour.i >= 0 && !tour.raf) tour.raf = requestAnimationFrame(() => { tour.raf = 0; tourTick(); }); }, { capture: true, passive: true });
    if (window.Layrys) { window.Layrys.tourStart = tourStart; window.Layrys.tourGo = tourGo; window.Layrys.tourChapter = tourChapter; window.Layrys.tourRestart = tourRestart; window.Layrys.tourState = () => ({ i: tour.i, at: tour.at, ok: tour.ok, vis: tour.vis, n: TOUR.length, chapters: TUTO.map(c => c.steps.length), st: tour.save.st, saved: tour.save.i, done: Object.keys(tour.save.ok).length }); }
    /* the help menu offers the tutorial and the reference page */
    const hp = $("#helpPop"); if (hp) { const row = document.createElement("div"); row.className = "row"; const a = document.createElement("button"); a.type = "button"; a.className = "btn small"; a.setAttribute("data-tour", ""); a.innerHTML = ICO("book", 1) + ' <span data-tour-t>Commencer le tutoriel</span>'; const b = document.createElement("button"); b.type = "button"; b.className = "link-btn"; b.textContent = "Ouvrir le tutoriel"; a.addEventListener("click", () => { closeMenus(); tourStart(); }); b.addEventListener("click", () => { closeMenus(); setPage("guide"); }); row.append(a, b); hp.prepend(row); }
    if (tour.save.st === "pause") tourBuild(); tourSync();
  }
