
  /* ---- v32: size and framing of the illustration, help bubbles on the options ---- */
  function imgTarget() { const doc = curDoc(), l = sel(); if (l && l.kind === "image" && l.src && doc.layers.includes(l)) return l; const imgs = doc.layers.filter(q => q.kind === "image" && q.src); return [...imgs].reverse().find(q => q.visible) || imgs[0] || null; }
  /* framing geometry, in units where the card is ca wide and 1 high. A, B: half the card with its bleed; c, s: the rotation of the picture */
  function imgGeo(l, G) { const d = G || fmtDims(), ca = d.w / d.h, b = G ? G.b : project.print.bleed, t = (l.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t)), A = (d.w + 2 * b) / d.w * ca / 2, B = (d.h + 2 * b) / d.h / 2; return { ca, la: l.w / l.h, needW: A * c + B * s, needH: A * s + B * c }; }
  /* scale at which the picture, turned as it is, just fills the card and its bleed */
  function imgCover(l) { const g = imgGeo(l); return Math.max(2 * g.needW / g.ca, 2 * g.needH * g.la / g.ca); }
  function imgCovers(l, G) { const g = imgGeo(l, G), hw = l.scale * g.ca / 2, hh = hw / g.la, r = -(l.rot || 0) * Math.PI / 180, dx = (l.x - 0.5) * g.ca, dy = l.y - 0.5, rx = dx * Math.cos(r) - dy * Math.sin(r), ry = dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(rx) <= hw - g.needW + 0.002 && Math.abs(ry) <= hh - g.needH + 0.002; }
  /* keeps the picture where it may be: over the whole card when "Carte toujours couverte" is on, otherwise anywhere as long as it still touches the card */
  function imgClamp(l) {
    const g = imgGeo(l);
    if (!ui.imgLock) { l.scale = Math.min(8, Math.max(0.1, l.scale)); const hw = l.scale / 2, hh = l.scale * g.ca / g.la / 2, rt = Math.abs(l.rot || 0) % 180, mn = Math.min(hw, hh, hh / g.ca, hw * g.ca), q = rt === 0 ? [hw, hh] : rt === 90 ? [hh / g.ca, hw * g.ca] : [mn, mn], k = 0.25; l.x = Math.min(1 - k + q[0], Math.max(k - q[0], l.x)); l.y = Math.min(1 - k + q[1], Math.max(k - q[1], l.y)); return; }
    l.scale = Math.min(Math.max(8, imgCover(l)), Math.max(imgCover(l), l.scale)); const hw = l.scale * g.ca / 2, hh = hw / g.la, ex = Math.max(0, hw - g.needW), ey = Math.max(0, hh - g.needH), r = -(l.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    const dx = (l.x - 0.5) * g.ca, dy = l.y - 0.5, rx = Math.min(ex, Math.max(-ex, dx * c - dy * s)), ry = Math.min(ey, Math.max(-ey, dx * s + dy * c)); l.x = 0.5 + (rx * c + ry * s) / g.ca; l.y = 0.5 + (-rx * s + ry * c);
  }
  /* resizes the picture by k around the point (u, v) of the card: what is under the pointer stays under it */
  function imgScaleAt(l, k, u, v) { const s0 = l.scale, s1 = Math.min(8, Math.max(ui.imgLock ? imgCover(l) : 0.1, s0 * k)), kk = s1 / s0; l.x = u + (l.x - u) * kk; l.y = v + (l.y - v) * kk; l.scale = s1; imgClamp(l); }
  /* the outline of the whole picture around the card, with a handle on each corner */
  function imgBoxSync(l) {
    const bx = ui.imgBox; if (!bx) return; if (!l || ui.page !== "image") { bx.hidden = true; return; } const ca = aspect(), w = l.scale, hgt = l.scale * ca / (l.w / l.h);
    bx.hidden = false; bx.style.left = (l.x - w / 2) * 100 + "%"; bx.style.top = (l.y - hgt / 2) * 100 + "%"; bx.style.width = w * 100 + "%"; bx.style.height = hgt * 100 + "%"; bx.style.transform = "translateZ(3px) rotate(" + (l.rot || 0) + "deg)";
  }
  function imgSync() {
    const box = $("#crImg"); if (!box) return; const l = imgTarget(), doc = curDoc();
    { const d = fmtDims(), b = project.print.bleed, n = v => String(+(+v).toFixed(1)).replace(".", ","), px = v => Math.round(v / 25.4 * 300); $("#crFormat").textContent = `Carte de ${n(d.w)} × ${n(d.h)} mm : prépare l'image en ${n(d.w + 2 * b)} × ${n(d.h + 2 * b)} mm (fond perdu de ${n(b)} mm compris), soit ${px(d.w + 2 * b)} × ${px(d.h + 2 * b)} px à 300 dpi.`; } box.hidden = !l; $("#crAdj").hidden = !l; $("#crNoArt").hidden = !!l; $("#crFormat").hidden = !!l; $("#imgGrid").classList.toggle("is-strip", !!l); $("#imgImport").classList.toggle("primary", !l); $("#imgPickT").textContent = l ? "Image" : "Choisir l'image";
    for (const b of $$("[data-imgmove], .stack__mv")) b.setAttribute("aria-pressed", String(!!ui.imgMove)); $("#stageMode").hidden = ui.page !== "image" || !l;
    if (!ui.picking && !ui.brush) $("#hint").textContent = ui.imgMove ? noWheel(ui.page === "image" ? (l ? (ui.split ? "Glisser : déplacer · Molette : taille" : "Glisser : déplacer · Molette : taille · Molette à côté : zoom") : "Choisis une illustration dans le panneau de droite") : "Glisser pour déplacer l'image · Molette pour sa taille") : HINT; $("#footHint").textContent = ui.page === "image" ? $("#hint").textContent : "";
    imgBoxSync(l); if (!l) return; const A = l.adj || (l.adj = { bri: 0, con: 0, sat: 0, temp: 0, sharp: 0.7, fx: 1, fy: 1 });
    const set = (id, v, txt) => { const el = $("#" + id); if (document.activeElement !== el) el.value = v; $("#o-" + id).value = txt; }, sg = v => (v > 0 ? "+" : "") + v + " %", sn = v => (v > 0 ? "+" : "") + v;
    const p = Math.round(l.scale / imgCover(l) * 100), ox = Math.round((l.x - 0.5) * 100), oy = Math.round((l.y - 0.5) * 100); set("crImgS", p, p + " %"); set("crImgX", ox, sg(ox)); set("crImgY", oy, sg(oy));
    { const q = Math.round((l.rot || 0) / 90) * 90, fine = Math.round(((l.rot || 0) - q) * 2) / 2; const fs = (fine > 0 ? "+" : "") + String(fine).replace(".", ",") + "°"; set("crImgR", fine, q ? ((q % 360 + 360) % 360) + "°" + (fine ? " " + fs : "") : fs); }
    $("#crImgFH").setAttribute("aria-pressed", String(A.fx === -1)); $("#crImgFV").setAttribute("aria-pressed", String(A.fy === -1)); $("#crImgLock").checked = !!ui.imgLock;
    const pc = v => Math.round(v * 100); set("crAdjB", pc(A.bri), sn(pc(A.bri))); set("crAdjC", pc(A.con), sn(pc(A.con))); set("crAdjS", pc(A.sat), sn(pc(A.sat))); set("crAdjT", pc(A.temp), A.temp > 0.04 ? "plus chaude" : A.temp < -0.04 ? "plus froide" : "neutre"); set("crAdjN", pc(A.sharp == null ? 0.7 : A.sharp), pc(A.sharp == null ? 0.7 : A.sharp) + " %");
    { const f = doc.fill || "", fi = $("#crFill"); if (document.activeElement !== fi) fi.value = f || "#ffffff"; $("#crFillNone").setAttribute("aria-pressed", String(!f)); }
    $("#crImgWarn").hidden = imgCovers(l);
  }
  /* automatic centring: the picture fills the card, then slides as far as the bleed allows so that the detected subject sits in the middle */
  function imgAutoCenter(l) {
    const ca = aspect(), la = l.w / l.h, d = fmtDims(), b = project.print.bleed, sw = (d.w + 2 * b) / d.w, sh = (d.h + 2 * b) / d.h; let onSubject = false;
    l.rot = 0; l.scale = Math.max(l.scale, imgCover(l)); let u = 0.5, v = 0.5;
    try { const a = l.analysis && l.analysis.canvas2; if (a) { const W = Math.min(256, a.width), H = Math.max(8, Math.round(W * a.height / a.width)), [, gx] = cv(W, H); gx.drawImage(a, 0, 0, W, H); const px = gx.getImageData(0, 0, W, H).data; let n = 0, sx = 0, sy = 0; for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (px[(y * W + x) * 4] > 127) { n++; sx += x; sy += y; } if (n > W * H / 16 * 0.02 && n < W * H / 16 * 0.97) { u = sx / n / W; v = sy / n / H; if (l.adj && l.adj.fx === -1) u = 1 - u; if (l.adj && l.adj.fy === -1) v = 1 - v; onSubject = true; } } } catch (e) {}
    const hx = Math.max(0, (l.scale - sw) / 2), hy = Math.max(0, (l.scale * ca / la - sh) / 2);
    l.x = 0.5 + Math.max(-hx, Math.min(hx, -(u - 0.5) * l.scale)); l.y = 0.5 + Math.max(-hy, Math.min(hy, -(v - 0.5) * l.scale * ca / la));
    return onSubject && (Math.abs(l.x - 0.5) > 0.004 || Math.abs(l.y - 0.5) > 0.004);
  }
  const HELP = {
    stKyaw: "Tourne la carte autour de son axe vertical. Au-delà de 90°, on voit le dos.", stKpitch: "Penche la carte vers l'avant ou vers l'arrière.", stKroll: "Fait pivoter la carte dans son plan, comme une aiguille.", stKz: "Approche ou éloigne la carte de la caméra.",
    stRotate: "Pour un mouvement à une seule carte : chaque boucle, ou chaque mouvement d'un enchaînement, montre la carte suivante de ta sélection.",
    stCount: "Nombre de cartes sur scène : jusqu'à 24 pour un deck, moins pour l'éventail, le défilé et la cascade. Si ta sélection en compte moins, elles sont reprises en boucle.",
    stDur: "Durée totale de l'animation. Plus elle est longue, plus le mouvement est lent.", stZoom: "Rapproche ou éloigne la caméra. Au-delà de 100 %, la carte remplit davantage le cadre.", stCam: "Angle de la caméra : positif, elle regarde la carte d'en haut et le sol se découvre ; négatif, elle la regarde d'en bas.",
    stCad: "Moins d'images par seconde donne l'allure d'une animation photographiée image par image.", stRep: "Le mouvement est joué plusieurs fois dans la même durée : plus il se répète, plus il va vite.", stOpen: "Jusqu'où l'éventail se déploie.", stLag: "Le temps entre le départ d'une carte et celui de la suivante.", stTurns: "Des tours complets ajoutés au mouvement choisi.", stLift: "Fait flotter la carte plus haut au-dessus du sol.", stSway: "Un léger va-et-vient ajouté au mouvement.", stPunch: "Un bref rapprochement de la caméra quand la carte se dévoile ou touche la table.", stFade: "Visible pendant la lecture et dans la vidéo. À l'arrêt, l'image reste entière.",
    stHold: "Le temps pendant lequel la carte reste immobile à la fin du mouvement.", stMess: "Une pile posée à la main n'est jamais parfaite. À 0 %, les cartes sont alignées au millimètre.", stFlex: "Combien la carte plie quand elle bouge vite ou touche la table. À 0 %, elle reste rigide.", stCurl: "Une vraie carte n'est jamais tout à fait plate : elle est légèrement bombée au repos.", stGap: "L'espace entre les cartes, pour les mouvements à plusieurs cartes.",
    stFocal: "Courte : la perspective est marquée, la carte paraît proche. Longue : l'image est plus plate, comme au téléobjectif.", stRoll: "Penche toute l'image, pour un cadrage plus vif.", stLAz: "D'où vient la lumière : devant, de côté ou derrière. L'ombre se déplace avec elle.", stLRim: "La lumière qui dessine le contour depuis l'arrière.", stLSwing: "La lumière se déplace pendant le mouvement et fait vivre les reflets. À 0 %, elle ne bouge pas.",
    mkMoAmp: "La taille des mouvements de va-et-vient. Les rotations complètes n'en dépendent pas.",
    stFxAmt: "Force commune du projecteur, du halo, des rayons, de l'aura, des étincelles, des poussières et du grain.", stSeqOn: "Compose une vidéo plus longue : chaque mouvement part de l'endroit où le précédent s'est arrêté.", stFlip: "Joue le mouvement en miroir : ce qui venait de la gauche vient de la droite.",
    crImgS: "100 % : l'image remplit la carte, fond perdu compris. En dessous, le carton apparaît sur les bords. Au-dessus, tu zoomes dans l'image.",
    crImgR: "Penche l'image de quelques degrés. Les deux boutons font un quart de tour. La taille se rattrape toute seule pour que la carte reste couverte.", crAdjB: "Éclaircit ou assombrit l'image, sans toucher au noir ni au blanc.", crAdjC: "Écarte ou rapproche les tons clairs et sombres.", crAdjS: "Rend les couleurs plus vives ou plus ternes. Tout à gauche : noir et blanc.", crAdjT: "Réchauffe (vers l'orangé) ou refroidit (vers le bleu) les couleurs.", crAdjN: "Renforce le détail de l'image, à l'écran comme dans les fichiers d'impression. À 0 %, l'image est telle qu'importée. Ton fichier d'origine n'est jamais modifié.",
    crImgX: "Décale l'image vers la gauche ou la droite.", crImgY: "Décale l'image vers le haut ou le bas.",
    "cr-border": "Aucune : l'illustration va jusqu'au bord. Simple : un trait plein. Double filet : un trait épais et un fin. Ornée : filets et losanges dans les coins.",
    "cr-bw": "Largeur du trait, mesurée sur la carte imprimée. Au bord de la carte, compte au moins 2,5 mm pour que la coupe paraisse régulière.",
    "cr-pos": "Au bord : la bordure touche la découpe, comme sur une carte classique. À l'intérieur : elle flotte en retrait et l'illustration reste visible autour.",
    "cr-gap": "Distance entre le bord de la carte et la bordure. Garde au moins 3 mm : c'est la zone de sécurité de la coupe.",
    "cr-finish": "Encre : imprimée dans la couleur choisie. Dorure : film métallique pressé à chaud, qui brille quand la carte bouge. Holo : reflets arc-en-ciel. Gaufrage : dorure en relief.",
    "cr-accent": "Couleur du trait quand la finition est une encre, et couleur du sous-titre.",
    "cr-panel": "Assombrit l'image sous les textes pour qu'ils restent lisibles. Bandeau : dégradé en bas de carte. Cartouches : deux cadres, un pour le nom, un pour le texte.",
    "cr-name": "Le nom en haut de la carte. Il renomme aussi la carte dans la série.", "cr-type": "Une ligne courte sous l'illustration : classe, famille, élément.",
    "cr-effect": "Le texte de règle ou d'ambiance. Il passe à la ligne tout seul, sur 7 lignes au plus.",
    "cr-rarity": "Niveau de rareté de la carte dans la série. Il sert aussi aux taux de tirage de la page Série.", "cr-artist": "Crédit de l'illustrateur, en bas à gauche, précédé de « Illus. ».",
    "cr-showRar": "Ajoute le code de rareté (C, R, SR…) en bas à droite de la carte.", "cr-showNum": "Ajoute le numéro de la carte sur le total de la série, par exemple 004/024.",
    foil: "Force de la finition. À 0 % elle disparaît ; au-delà de 100 % elle est exagérée pour mieux la juger.",
    maskThr: "Déplace la limite de la zone : plus bas, la zone s'agrandit ; plus haut, elle se resserre.", maskSoft: "Faible : bord net. Élevé : fondu progressif entre la zone et le reste.",
    maskGrow: "Élargit ou resserre la zone autour du sujet, comme un débord ou un retrait de quelques dixièmes de millimètre.", pickTol: "Écart de couleur accepté autour de la couleur choisie.",
    wt: "Distance entre le haut de la carte et la zone.", wb: "Distance entre le bas de la carte et la zone.", wl: "Distance entre le bord gauche et la zone.", wr: "Distance entre le bord droit et la zone.",
    reliefZone: "Limite le relief à une partie de la finition : le sujet, les contours ou une zone peinte.", reliefSrc: "D'où vient le relief : du motif de la finition, de la luminosité de l'image, de ses contours, ou d'un mélange.",
    imgRelief: "Hauteur du relief tiré de l'illustration : les zones claires montent, les sombres descendent. En négatif, c'est l'inverse (débossage).",
    bump: "Profondeur du grain ou du motif gravé dans la finition.", scale: "Taille du motif. Petit : grain fin. Grand : motif large et lisible.", angle: "Fait tourner le motif : lignes, hachures, rayons.",
    glare: "Force du reflet de la lampe. Élevée, la surface paraît vernie.", sat: "Vivacité de l'arc-en-ciel du film holographique.", relief: "Accentue les ombres du relief pour le rendre plus lisible.",
    sparkle: "Quantité de points brillants qui s'allument quand la carte bouge.", bands: "Peu de bandes : larges aplats de couleur. Beaucoup : arc-en-ciel serré.",
    ink: "Laisse le film métallique apparaître sous les zones sombres de l'image. À 0 %, les encres sombres le cachent.", cavity: "Assombrit les creux fins de l'image pour donner du volume.",
    detail: "Ajoute au relief les petits détails de l'image : traits, hachures.", blur: "Lisse le relief tiré de l'image. Faible : relief nerveux. Élevé : formes douces et bombées.",
    depth: "Décale légèrement l'image quand la carte s'incline, pour un effet de profondeur.", edgeFoil: "Ajoute du métal le long des traits de l'illustration.",
    specPow: "Faible : reflet large et doux, satiné. Élevé : reflet petit et net, miroir.", lightZ: "Petite : lumière rasante qui creuse le relief. Grande : lumière large et uniforme.",
    warm: "Teinte de la lumière : chaude (dorée) ou froide (bleutée).", intensity: "Force de l'éclairage sur toute la carte.", tilt: "Angle maximal de la carte quand tu la fais pivoter à la souris.",
    pattern: "Dessin du film ou du gaufrage : lignes, mosaïque, étoiles, grain…", blend: "Comportement de la matière : film holographique, métal, vernis ou encre.", palette: "Couleurs de l'iridescence.", tint: "Couleur du métal.",
    grainV: "La même chose pour le dos. Il n'est pas imprimé : il ne part pas dans tes fichiers.", backScale: "Petit : motif serré. Grand : motif large, lisible de loin.",
    grain: "Le relief des fibres du papier. Il se voit de près, surtout sur un carton mat ou sans laminage. Il n'est pas imprimé : il ne part pas dans tes fichiers.",
    depthSrc: "Ce qui crée la profondeur quand la carte s'incline : la luminosité de l'image ou le sujet détecté.", grainFront: "Le grain du carton sur le recto. Décoche pour un recto parfaitement lisse.", grainBack: "Le grain du carton au verso. Décoche pour un dos parfaitement lisse.",
    flatOnly: "N'applique le motif que dans les zones unies de l'image, pas sur les détails.", marks: "Affiche le fond perdu, le trait de coupe et la zone de sécurité.",
    accentType: "Procédé ajouté par-dessus la finition du calque : dorure, vernis, encre…", accentAmt: "Force du second procédé.", accentRelief: "Relief du second procédé.", accentWithin: "Le second procédé ne sort pas de la zone de la finition principale.",
    glK: "Force des reflets. À 100 %, ils cachent presque l'illustration, comme sous une lampe franche.", glW: "Taille du reflet : plus fin ou plus large.", glS: "Élevée : bords nets, carte bien brillante. Basse : reflet fondu, comme sur un film satiné.",
    glA: "Penche le reflet. 0° : droit.", glX: "Déplace le reflet vers la gauche ou la droite.", glY: "Déplace le reflet vers le haut ou le bas.", glM: "Chemin que parcourt le reflet quand la carte s'incline. À 0 %, il reste en place.",
    glZone: "Toute la carte : le reflet passe par-dessus tout. Derrière le personnage : le sujet détecté reste dégagé. Sur la finition seulement : le reflet ne se voit que là où la finition est posée.",
    glH: "Le point lumineux de la lampe sur la carte, à l'endroit que tu survoles. À 0 %, il disparaît.", mlS: "Taille et douceur du reflet de la lampe.", mlZ: "Basse : lumière rasante qui creuse les reliefs. Haute : lumière large et uniforme.",
    lightSel: "Type d'éclairage qui révèle la finition. « Lampe réglable » se place à la main sur la carte.", mlP: "Force de la lampe.", mlW: "Lumière chaude (dorée) ou froide (bleutée).",
    layerX: "Position horizontale du calque. 50 % : centré.", layerY: "Position verticale du calque. 50 % : centré.", layerScale: "Taille du calque. 100 % : largeur de la carte.", layerRot: "Fait pivoter le calque.", layerOpacity: "Transparence du calque.",
    layerBlend: "Façon dont le calque se mélange à ceux du dessous.", frWidth: "Épaisseur du cadre, en pourcentage de la largeur de la carte.", frPanelA: "Opacité du fond placé derrière les textes.", txtStrokeW: "Épaisseur du contour des lettres. Un contour sombre garde le texte lisible partout.", txtSpacing: "Espace entre les lettres.",
  };
  /* the words written beside a setting, without its value nor its "?" */
  function fieldName(box) { const s = box.classList.contains("slider") ? box.querySelector(":scope > span") : box, out = []; if (s) for (const n of s.childNodes) { if (n.nodeType === 3) out.push(n.textContent); else if (n.nodeType === 1 && !n.matches("button, input, select, textarea, output, option, svg")) out.push([...n.childNodes].filter(q => q.nodeType === 3 || !q.matches("button, svg, output")).map(q => q.textContent).join(" ")); } return out.join(" ").replace(/\s+/g, " ").trim(); }
  /* every setting carries its name, and a click on this name goes to the setting, not to its help. Called again on the panels that are drawn on the fly */
  let fieldN = 0;
  function nameFields(root = document) {
    for (const lab of root.querySelectorAll("label.field, label.check")) { const c = lab.querySelector("input, select, textarea"); if (!c || lab.htmlFor) continue; if (!c.id) c.id = "f-" + (++fieldN); lab.htmlFor = c.id; if (lab.classList.contains("field") && !c.getAttribute("aria-label")) c.setAttribute("aria-label", fieldName(lab)); }
    for (const box of root.querySelectorAll(".slider")) { const n = fieldName(box), c = box.querySelector("input"), o = box.querySelector("output"); if (!n) continue; if (c && !c.getAttribute("aria-label")) c.setAttribute("aria-label", n); if (o && o.tabIndex === 0 && !o.getAttribute("role")) { o.setAttribute("role", "button"); o.setAttribute("aria-label", n + " : taper une valeur"); } }
  }
  function addHint(input, text) {
    const box = input.closest(".slider, .field, .check"); if (!box || box.querySelector(".hint")) return;
    const h = document.createElement("button"); h.type = "button"; h.className = "hint"; h.tabIndex = -1; h.textContent = "?"; h.dataset.hint = text; h.setAttribute("aria-label", "Aide : " + fieldName(box)); input.setAttribute("aria-description", text);
    if (box.classList.contains("slider")) { const s = box.querySelector(":scope > span"); if (s) s.append(h); }
    else if (box.classList.contains("check")) box.append(h);
    else { const t = [...box.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (!t) return; const w = document.createElement("span"); w.className = "flabel"; box.insertBefore(w, t); w.append(t, h); }
  }
  { for (const id of Object.keys(HELP)) { const el = document.getElementById(id); if (el) addHint(el, HELP[id]); }
    /* options that only had a native tooltip get the same bubble */
    for (const box of $$(".slider[title], label.field[title]")) { const el = box.querySelector("input, select, textarea"); if (el && !box.querySelector(".hint")) { addHint(el, box.title); box.removeAttribute("title"); } }
    nameFields();
    const pop = document.createElement("div"); pop.className = "hintpop"; pop.setAttribute("role", "tooltip"); pop.hidden = true; document.body.append(pop); let cur = null;
    const open = h => { if (cur && cur !== h) cur.removeAttribute("aria-expanded"); cur = h; pop.textContent = h.dataset.hint; pop.hidden = false; const r = h.getBoundingClientRect(), w = pop.offsetWidth, ph = pop.offsetHeight; let y = r.bottom + 8; if (y + ph > innerHeight - 8) y = r.top - ph - 8; pop.style.left = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)) + "px"; pop.style.top = Math.max(8, y) + "px"; h.setAttribute("aria-expanded", "true"); };
    const close = () => { if (cur) cur.removeAttribute("aria-expanded"); cur = null; pop.hidden = true; };
    const hintOf = e => e.target && e.target.closest ? e.target.closest(".hint") : null;
    document.addEventListener("pointerover", e => { const h = hintOf(e); if (h) open(h); else if (cur && e.pointerType === "mouse") close(); });
    document.addEventListener("click", e => { const h = hintOf(e); if (h) { e.preventDefault(); e.stopPropagation(); open(h); } else close(); }, true);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); }); window.addEventListener("scroll", close, true);
    $("#pageNext").addEventListener("click", () => { const to = $("#pageNext").dataset.to; if (to) { setPage(to); const m = $(".main .page:not([hidden])"); if (m) m.scrollTop = 0; } });
    $("#crLib").addEventListener("click", () => $("#libOpen").click());
    /* size, place, turn and look of the illustration. live() redraws while a control moves, done() records the step for undo */
    const live = fn => { const l = imgTarget(); if (!l) return; if (!l.adj) l.adj = { bri: 0, con: 0, sat: 0, temp: 0, sharp: 0.7, fx: 1, fy: 1 }; fn(l); ui.dirty = true; imgSync(); }, done = () => { invalidateThumbs(); syncInspector(); commit(); };
    try { ui.imgLock = localStorage.getItem("layrys-imglock") !== "0"; } catch (e) { ui.imgLock = true; }
    $("#crImgS").addEventListener("input", e => live(l => { l.scale = imgCover(l) * e.target.value / 100; imgClamp(l); })); $("#crImgX").addEventListener("input", e => live(l => { l.x = 0.5 + e.target.value / 100; imgClamp(l); })); $("#crImgY").addEventListener("input", e => live(l => { l.y = 0.5 + e.target.value / 100; imgClamp(l); }));
    /* turning keeps the picture at the same share of its cover size, so the card stays filled while the slider moves */
    const turn = (l, rot) => { const k = l.scale / imgCover(l); l.rot = rot; l.scale = imgCover(l) * k; imgClamp(l); };
    $("#crImgR").addEventListener("input", e => live(l => turn(l, Math.round((l.rot || 0) / 90) * 90 + (+e.target.value))));
    for (const [id, q] of [["crImgRL", -90], ["crImgRR", 90]]) $("#" + id).addEventListener("click", () => { live(l => turn(l, (((l.rot || 0) + q) % 360 + 540) % 360 - 180)); done(); });
    for (const [id, k] of [["crImgFH", "fx"], ["crImgFV", "fy"]]) $("#" + id).addEventListener("click", () => { live(l => { l.adj[k] = l.adj[k] === -1 ? 1 : -1; }); done(); });
    for (const [id, k] of [["crAdjB", "bri"], ["crAdjC", "con"], ["crAdjS", "sat"], ["crAdjT", "temp"], ["crAdjN", "sharp"]]) $("#" + id).addEventListener("input", e => live(l => { l.adj[k] = e.target.value / 100; }));
    for (const id of ["crImgS", "crImgX", "crImgY", "crImgR", "crAdjB", "crAdjC", "crAdjS", "crAdjT", "crAdjN"]) { $("#" + id).addEventListener("change", done); $("#" + id).addEventListener("dblclick", () => { const k = { crAdjB: "bri", crAdjC: "con", crAdjS: "sat", crAdjT: "temp" }[id]; if (!k) return; live(l => { l.adj[k] = 0; }); done(); }); }
    $("#crAdjReset").addEventListener("click", () => { live(l => { Object.assign(l.adj, { bri: 0, con: 0, sat: 0, temp: 0, sharp: 0.7 }); }); done(); toast("Réglages de l'image remis à zéro"); });
    $("#crImgReset").addEventListener("click", () => { live(l => { l.adj.fx = 1; l.adj.fy = 1; fitLayer(l, "cover"); imgClamp(l); }); done(); toast("Image droite, centrée, à la taille de la carte"); });
    $("#crImgLock").addEventListener("change", e => { ui.imgLock = e.target.checked; try { localStorage.setItem("layrys-imglock", ui.imgLock ? "1" : "0"); } catch (err) {} if (ui.imgLock) { live(l => imgClamp(l)); done(); toast("L'image couvre de nouveau toute la carte"); } else { imgSync(); toast("Placement libre : l'image peut laisser du carton visible"); } });
    $("#crImgAuto").addEventListener("click", () => { let on = false; live(l => { on = imgAutoCenter(l); }); done(); toast(on ? "Image centrée sur le sujet, carte entièrement couverte" : "Image centrée, carte entièrement couverte"); });
    $("#crImgCover").addEventListener("click", () => { live(l => { const r = Math.round((l.rot || 0) / 90) * 90; fitLayer(l, "cover"); l.rot = r; l.scale = imgCover(l); }); done(); });
    $("#crImgContain").addEventListener("click", () => { if (ui.imgLock) { ui.imgLock = false; try { localStorage.setItem("layrys-imglock", "0"); } catch (err) {} toast("Image entière : « Carte toujours couverte » est décochée, des marges apparaissent"); } live(l => { const r = Math.round((l.rot || 0) / 90) * 90, q = Math.abs(r % 180) === 90, la = l.w / l.h, ca = aspect(); fitLayer(l, "contain"); l.rot = r; if (q) l.scale = Math.min(la / ca * ca, la); }); done(); });
    /* background colour of the face, where the picture does not reach */
    { const setFill = (v, rec) => { const doc = curDoc(); doc.fill = v; ui.dirty = true; imgSync(); if (rec) { invalidateThumbs(); commit(); } };
      $("#crFill").addEventListener("input", e => setFill(e.target.value, false)); $("#crFill").addEventListener("change", e => setFill(e.target.value, true)); $("#crFillNone").addEventListener("click", () => setFill("", true)); }
    /* the outline of the picture and its corner handles: dragging a corner sizes the picture around its centre */
    { const bx = document.createElement("div"); ui.imgBox = bx; bx.className = "imgbox"; bx.hidden = true; for (const k of ["tl", "tr", "bl", "br"]) { const hd = document.createElement("span"); hd.className = "imgbox__h imgbox__h--" + k; bx.append(hd); } $("#protect").append(bx); let rs = null;
      bx.addEventListener("pointerdown", e => { const hd = e.target.closest(".imgbox__h"), l = imgTarget(); if (!hd || !l || e.button !== 0) return; e.stopPropagation(); e.preventDefault(); const r = card.getBoundingClientRect(), cx = r.left + l.x * r.width, cy = r.top + l.y * r.height; rs = { l, cx, cy, d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, s0: l.scale }; hd.setPointerCapture(e.pointerId); });
      bx.addEventListener("pointermove", e => { if (!rs) return; e.stopPropagation(); const k = Math.hypot(e.clientX - rs.cx, e.clientY - rs.cy) / rs.d0; rs.l.scale = Math.min(8, Math.max(ui.imgLock ? imgCover(rs.l) : 0.1, rs.s0 * k)); imgClamp(rs.l); ui.dirty = true; imgSync(); });
      const end = e => { if (!rs) return; e.stopPropagation(); rs = null; done(); }; bx.addEventListener("pointerup", end); bx.addEventListener("pointercancel", end); }
    /* arrow keys nudge the picture by half a millimetre (2 mm with Shift) */
    document.addEventListener("keydown", e => { if (ui.page !== "image" || !/^Arrow/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || "")) return; const l = imgTarget(); if (!l) return; e.preventDefault(); const d = fmtDims(), mm = e.shiftKey ? 2 : 0.5; if (e.key === "ArrowLeft") l.x -= mm / d.w; else if (e.key === "ArrowRight") l.x += mm / d.w; else if (e.key === "ArrowUp") l.y -= mm / d.h; else l.y += mm / d.h; imgClamp(l); ui.dirty = true; imgSync(); clearTimeout(ui.imgT); ui.imgT = setTimeout(done, 500); });
    const mv = document.createElement("button"); mv.type = "button"; mv.className = "chip"; mv.dataset.imgmove = ""; mv.setAttribute("aria-pressed", "false"); mv.title = "Glisse l'image sur la carte pour la déplacer, molette pour changer sa taille"; mv.innerHTML = ICO("hand", true) + " Déplacer à la souris"; const fr = $("#fitRow .row"); if (fr) fr.append(mv);
    for (const b of $$("[data-imgmove]")) b.addEventListener("click", () => { ui.imgMove = !ui.imgMove; imgSync(); interactEnd(true); toast(ui.imgMove ? "Glisse l'image sur la carte, molette pour la taille. Reclique pour revenir à l'inclinaison" : "Déplacement de l'image désactivé"); });
  }
