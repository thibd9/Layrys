
  /* ---- Studio (v70): the cards filmed on the 3D stage the mock-ups use. The movements are described in moves.js, in millimetres, and checked for collisions by tools/collide.js;
     here are the choices of the user, the camera, the light, the effects, the timeline, the recording. ---- */
  const ST_CATS = [["all", "Tous"], ["in", "Entrées et sorties"], ["rot", "Rotations"], ["light", "Lumière et détails"], ["loop", "Boucles"], ["trio", "Trois cartes"], ["multi", "Plusieurs cartes"], ["deck", "Deck"], ["custom", "Personnalisé"]];
  const ST_ANIMS = [
    ["hero", "Entrée en scène", "La carte s'avance, se pose et capte la lumière", 8, "in"],
    ["drop", "Chute sur la table", "Elle tombe à plat, plie sous le choc et rebondit", 7, "in"],
    ["slide", "Glissé latéral", "Elle entre par le côté et se redresse", 7, "in"],
    ["whirl", "Tourbillon", "Trois tours rapides qui ralentissent", 7, "in"],
    ["reveal", "Révélation", "Le dos d'abord, puis la face dans un éclat", 7, "in"],
    ["top", "Toupie", "Elle tourne sur un coin, vacille, puis se dresse", 8, "in"],
    ["exit", "Sortie de scène", "Elle prend son élan et s'envole", 5, "in"],
    ["descend", "Descente légère", "Elle descend d'en haut et se stabilise", 7, "in"],
    ["stand", "Redressée", "Posée à plat, elle se relève sur sa tranche et décolle", 8, "in"],
    ["leaf", "Feuille morte", "Elle plane d'un côté à l'autre et se pose", 8, "in"],
    ["frisbee", "Lancer tournant", "Elle arrive à plat en tournoyant, puis se dresse", 7, "in"],
    ["edge", "Par la tranche", "Un trait de lumière, puis la carte s'ouvre", 7, "in"],
    ["vanish", "Disparition", "Elle tourne de plus en plus vite et s'éloigne", 5, "in"],
    ["leave", "Départ sur le côté", "Un léger recul, puis elle file hors du cadre", 4, "in"],
    ["spin", "Rotation complète", "Un tour entier, recto puis verso", 8, "rot"],
    ["flip", "Recto verso", "Demi-tour net, une pause sur chaque face", 8, "rot"],
    ["table", "Retournée sur la table", "Soulevée par un bord, puis reposée", 8, "rot"],
    ["spiral", "Spirale", "Deux tours en descendant vers la caméra", 7, "rot"],
    ["salto", "Salto", "Deux culbutes avant, avec une impulsion", 7, "rot"],
    ["diag", "Tour en diagonale", "Elle pivote autour de ses deux coins", 8, "rot"],
    ["boomerang", "Boomerang", "Un grand cercle vers le fond, et retour", 7, "rot"],
    ["wheel", "Roulée sur ses coins", "Elle roule sur la table comme une roue carrée", 8, "rot"],
    ["coin", "Pièce qui tourne", "Elle tourne sur sa tranche, vacille et se couche", 9, "rot"],
    ["sweep", "Balayage de lumière", "La lumière parcourt la finition", 7, "light"],
    ["detail", "Zoom sur les détails", "La carte s'approche et défile de près", 10, "light"],
    ["pulse", "Battement", "Quatre pulsations, avec éclat du halo", 6, "light"],
    ["corners", "Tour des coins", "De très près, d'un coin à l'autre", 10, "light"],
    ["torch", "Lampe torche", "Dans le noir, une lampe passe sur la carte", 8, "light"],
    ["gleam", "Jeu de reflets", "De petits basculements qui réveillent la finition", 6, "light"],
    ["flick", "Pichenette", "Un coup sur la tranche : la carte vibre", 5, "light"],
    ["orbit", "Tour de caméra", "La carte reste immobile, la caméra en fait le tour", 10, "light"],
    ["dolly", "Travelling avant", "La caméra part de loin et s'approche", 8, "light"],
    ["float", "Flottement", "Lévitation douce, parfaite en boucle", 8, "loop"],
    ["tilt", "Inclinaison lente", "Va-et-vient régulier", 6, "loop"],
    ["hand", "Tenue en main", "Légèrement courbée, comme entre les doigts", 8, "loop"],
    ["pendulum", "Pendule", "Balancement suspendu à un point haut", 6, "loop"],
    ["eight", "Grand huit", "Elle dessine un huit dans l'espace", 8, "loop"],
    ["breeze", "Brise", "Elle ondule comme sous un souffle d'air", 6, "loop"],
    ["hover", "Lévitation à plat", "Couchée au-dessus de la table, elle tourne", 9, "loop"],
    ["rock", "Équilibre", "Posée sur sa tranche, elle oscille et se stabilise", 7, "loop"],
    ["custom", "Mouvement personnalisé", "Tes propres poses, enchaînées en douceur", 8, "custom"],
    ["split3", "D'une à trois", "Une carte, puis deux autres sortent de derrière", 7, "trio"],
    ["triptych", "Triptyque", "Les cartes des côtés s'ouvrent comme un paravent", 8, "trio"],
    ["turns3", "Tour à tour", "Chacune passe devant et s'arrête dans la lumière", 10, "trio"],
    ["reveal3", "Triple révélation", "Trois dos se retournent, celui du milieu en dernier", 9, "trio"],
    ["podium3", "Podium", "Troisième, deuxième et première sur leur socle", 9, "trio"],
    ["travel3", "Gros plans", "La caméra va d'une carte à l'autre, puis recule", 10, "trio"],
    ["evo3", "Évolution", "La première donne la deuxième, puis la troisième", 9, "trio"],
    ["prism3", "Prisme", "Il tourne, ralentit et se déplie face à nous", 8, "trio"],
    ["pick3", "Carte choisie", "Une main de trois, celle du milieu s'avance", 8, "trio"],
    ["throw3", "Lancées sur la table", "Elles glissent en tournant et s'arrêtent côte à côte", 7, "trio"],
    ["lift3", "L'une après l'autre", "Posées à plat, chacune se lève vers la lumière", 10, "trio"],
    ["rail3", "Réglette", "Elles glissent dans la rainure d'un présentoir", 8, "trio"],
    ["pyramid3", "Pyramide", "Deux en bas, la dernière tombe au sommet", 7, "trio"],
    ["stairs3", "Diagonale", "Le paquet s'ouvre en escalier, puis se referme", 8, "trio"],
    ["twirl3", "Pirouettes", "Chacune fait un tour, un temps après sa voisine", 7, "trio"],
    ["float3", "Trio flottant", "Trois profondeurs, un flottement sans fin", 10, "trio"],
    ["fan", "Éventail", "La main de cartes s'ouvre et ondule", 8, "multi"],
    ["parade", "Carrousel", "Les cartes tournent autour d'un axe", 10, "multi"],
    ["cascade", "Cascade", "Elles tombent une à une et s'alignent", 8, "multi"],
    ["wall", "Mur de cartes", "Une vague traverse le mur et le retourne", 9, "multi"],
    ["duo", "Recto et verso", "La même carte, face et dos côte à côte", 8, "multi"],
    ["evolve", "Métamorphose", "Elle devient une autre carte à chaque tour", 9, "multi"],
    ["flow", "Vitrine coulissante", "Les cartes défilent, celle du centre fait face", 10, "multi"],
    ["helix", "Escalier en spirale", "Une colonne de cartes qui tourne", 10, "multi"],
    ["bloom", "Rosace", "Le paquet s'ouvre comme une fleur", 9, "multi"],
    ["wheelhouse", "Grande roue", "Une carte devant, les autres tournent derrière", 10, "multi"],
    ["duel", "Face-à-face", "Deux cartes s'élancent et s'arrêtent net", 7, "multi"],
    ["blast", "Éclatement", "Les cartes jaillissent, flottent, puis reviennent", 8, "multi"],
    ["wave", "Vague", "Une ondulation traverse la rangée", 8, "multi"],
    ["bellows", "Accordéon", "La rangée s'étire et se referme", 8, "multi"],
    ["drum", "Rouleau", "Les cartes défilent sur un tambour", 9, "multi"],
    ["rain", "Pluie de cartes", "Elles tombent en tournoyant et se posent", 9, "multi"],
    ["shuffle", "Mélange américain", "Deux paquets s'imbriquent, forment un pont et retombent", 10, "deck"],
    ["ribbon", "Ruban", "Le deck s'étale, puis se retourne comme des dominos", 10, "deck"],
    ["deck", "Tourbillon du deck", "Éparpillées, les cartes s'élèvent et retombent en pile", 9, "deck"],
    ["deal", "Distribution", "Trois cartes glissent sur la table, puis se retournent", 10, "deck"],
    ["arch", "Arche", "Les cartes passent d'une pile à l'autre en arc", 9, "deck"],
    ["overhand", "Mélange à la main", "Des petits paquets passent de l'arrière à l'avant", 10, "deck"],
    ["cut", "Coupe en trois", "Le deck est coupé, puis rassemblé autrement", 9, "deck"],
    ["waterfall", "Chute en cascade", "Le deck lâche ses cartes une à une", 8, "deck"],
    ["grid", "Mise en grille", "Le deck se range en tableau, puis se retourne", 10, "deck"],
    ["house", "Château de cartes", "Il se construit étage par étage", 11, "deck"],
    ["monte", "Bonneteau", "Trois cartes s'échangent : où est la bonne ?", 11, "deck"],
  ];
  const ST_BACKS = [["dark", "Studio sombre", "#2b2b32", "#09090b"], ["black", "Noir profond", "#121214", "#000000"], ["steel", "Gris acier", "#5a626e", "#15181d"], ["warm", "Nuit ambrée", "#5c2609", "#1a0a03"], ["red", "Rouge théâtre", "#6b0f16", "#170305"], ["blue", "Nuit bleue", "#1c2c50", "#060a15"], ["ocean", "Océan", "#0d5566", "#031318"], ["violet", "Velours violet", "#3d1d58", "#0d0616"], ["pink", "Rose néon", "#8a1c5c", "#1c0413"], ["green", "Vert profond", "#12402f", "#04120c"], ["dusk", "Crépuscule", "#9a4a3a", "#1d1230"], ["light", "Cyclo clair", "#f5f2ec", "#cdc7b9"], ["white", "Blanc pur", "#ffffff", "#e6e6e8"], ["sand", "Sable", "#ecdcc0", "#c2a77e"], ["sky", "Ciel pâle", "#e2eefa", "#a3bfdb"], ["blush", "Rose poudré", "#f9e3e2", "#d9aeb0"], ["mint", "Menthe", "#def3e8", "#9fcbb6"], ["auto", "Couleur de la carte", "", ""], ["custom", "Personnalisé", "", ""]];
  const ST_FLOORS = [["none", "Aucun"], ["gloss", "Brillant"], ["matte", "Mat"], ["mat", "Tapis de jeu"], ["wood", "Bois"], ["felt", "Feutrine"], ["slate", "Ardoise"], ["marble", "Marbre"], ["stone", "Béton"]];
  /* the floors made of something: [their own colour, pattern of the shader, how much they reflect, what they are] */
  const ST_FLOOR_M = { mat: [null, -1, 0, "Tapis de jeu : surface tissée, avec le cercle de lumière sous les cartes."], wood: [[0.56, 0.4, 0.26], 1, 0.07, "Table en bois : veinage et léger reflet."], felt: [[0.1, 0.34, 0.24], 2, 0, "Feutrine : douce, sans reflet."], slate: [[0.25, 0.27, 0.3], 3, 0.14, "Ardoise : sombre, un peu satinée."], marble: [[0.86, 0.85, 0.83], 4, 0.2, "Marbre poli : veines et reflet net."], stone: [[0.5, 0.49, 0.47], 5, 0.03, "Béton : mat, avec ses petites bulles."] };
  const ST_FX = [["shadow", "Ombre portée"], ["spot", "Projecteur"], ["halo", "Halo derrière la carte"], ["rim", "Aura de rareté"], ["sweep", "Reflet qui balaie la carte"], ["glint", "Étincelles sur la finition"], ["trail", "Traînée de mouvement"], ["dust", "Poussières lumineuses"], ["rays", "Rayons de lumière"], ["bokeh", "Lumières floues au fond"], ["confetti", "Confettis"], ["mist", "Brume au sol"], ["leak", "Fuite de lumière"], ["title", "Titre"], ["frame", "Filet d'encadrement"], ["bars", "Bandes cinéma"], ["grain", "Grain de film"], ["vignette", "Vignettage"]];
  /* the settings with a value: [at the start, lowest, highest, unit]. ST.o holds them all, each saved, each put back by the reset link of its group */
  const ST_OPT = { hold: [0, 0, 4, " s"], amp: [100, 20, 180, " %"], flex: [100, 0, 220, " %"], curl: [18, 0, 100, " %"], mess: [30, 0, 100, " %"], gap: [100, 100, 160, " %"],
    focal: [48, 24, 110, " mm"], side: [0, -70, 70, "°"], roll: [0, -20, 20, "°"], cmA: [100, 20, 200, " %"], offx: [0, -30, 30, " %"], offy: [0, -30, 30, " %"],
    pool: [100, 40, 200, " %"], mir: [100, 0, 250, " %"], shS: [100, 30, 250, " %"],
    lAz: [0, -180, 180, "°"], lEl: [0, -35, 30, "°"], lPow: [100, 40, 180, " %"], lWarm: [0, -100, 100, ""], lFill: [100, 0, 220, " %"], lRim: [100, 0, 300, " %"], lSwing: [100, 0, 250, " %"] };
  const ST_SEL = { rhythm: [["even", "Régulier"], ["soft", "Doux au début et à la fin"], ["slow", "Ralenti au milieu"], ["quick", "Départ vif, arrivée posée"], ["late", "Départ lent, arrivée vive"], ["pulse", "Par à-coups"]], dir: [["fwd", "À l'endroit"], ["rev", "À l'envers"], ["pp", "Aller et retour"]],
    cm: [["fixed", "Fixe"], ["arc", "Va-et-vient autour de la scène"], ["orbit", "Tour complet"], ["push", "Approche lente"], ["pull", "Recul lent"], ["crane", "Descente de grue"], ["breath", "Respiration"], ["hand", "Caméra à l'épaule"]], tiPos: [["bottom", "En bas"], ["top", "En haut"], ["center", "Au centre"]], tiFont: [["sora", "Moderne"], ["wide", "Large"], ["serif", "Classique"], ["mono", "Machine"]] };
  const ST_COL = { fc: "#7a4a2a", lc1: "#ff3d9a", lc2: "#23c8ff", tiCol: "#ffffff" }, ST_BOOL = { fcOn: false, lcOn: false, tiOwn: false }, ST_TXT = { tiText: "", tiSub: "" };
  const stDefaults = () => { const o = {}; for (const k in ST_OPT) o[k] = ST_OPT[k][0]; for (const k in ST_SEL) o[k] = ST_SEL[k][0][0]; return Object.assign(o, ST_COL, ST_BOOL, ST_TXT); };
  /* anything read back from the browser is checked: a value out of bounds, a word unknown to the lists, and the setting stays as it was */
  function stSetO(o, v) { if (!v || typeof v !== "object") return; for (const k in ST_OPT) if (v[k] !== undefined && isFinite(+v[k])) o[k] = Math.max(ST_OPT[k][1], Math.min(ST_OPT[k][2], +v[k])); for (const k in ST_SEL) if (ST_SEL[k].some(x => x[0] === v[k])) o[k] = v[k]; for (const k in ST_COL) if (/^#[0-9a-f]{6}$/i.test(v[k] || "")) o[k] = v[k]; for (const k in ST_BOOL) if (typeof v[k] === "boolean") o[k] = v[k]; for (const k in ST_TXT) if (typeof v[k] === "string") o[k] = v[k].slice(0, 60); }
  /* which settings mean something for which movement */
  const ST_AMP = new Set(["hero", "sweep", "pulse", "float", "tilt", "hand", "pendulum", "gleam", "eight", "breeze", "torch", "corners", "detail", "flick", "boomerang"]), ST_MESS = new Set(["waterfall", "cut", "grid"]);
  const ST_LIGHTS = [["studio", "Studio", {}], ["soft", "Douce", { lEl: 14, lFill: 170, lRim: 60, shS: 220 }], ["hard", "Franche", { lPow: 130, lFill: 45, lRim: 120, shS: 35 }], ["graze", "Rasante", { lAz: -30, lEl: -32, lPow: 125, lFill: 60, shS: 70 }], ["back", "Contre-jour", { lAz: 160, lEl: -8, lFill: 70, lRim: 260 }], ["gold", "Or du soir", { lAz: -28, lEl: -20, lWarm: 75, lPow: 115, lFill: 70 }], ["moon", "Clair de lune", { lWarm: -80, lPow: 80, lFill: 70, lRim: 190 }], ["neon", "Néon", { lcOn: true, lc1: "#ff3d9a", lc2: "#23c8ff", lPow: 75, lFill: 200, lRim: 280 }]];
  /* ready-made looks: backdrop, floor, light, effects and camera together. The movement and the cards stay the ones chosen */
  const ST_LOOKS = [
    ["Studio noir", { back: "dark", floor: "gloss" }, {}, ["halo", "sweep", "vignette"]],
    ["Vitrine claire", { back: "white", floor: "gloss" }, { lFill: 150, shS: 190, mir: 80 }, ["sweep"]],
    ["Table de jeu", { back: "green", floor: "felt", cam: 12 }, { lEl: 6 }, ["vignette", "spot"]],
    ["Atelier", { back: "sand", floor: "wood", cam: 10 }, { lWarm: 35, lEl: -10, shS: 120 }, ["vignette"]],
    ["Néon", { back: "pink", floor: "gloss" }, { lcOn: true, lc1: "#ff3d9a", lc2: "#23c8ff", lPow: 75, lFill: 200, lRim: 280, mir: 170 }, ["halo", "bokeh", "mist", "vignette"]],
    ["Or du soir", { back: "dusk", floor: "matte" }, { lAz: -28, lEl: -20, lWarm: 75, lPow: 115, focal: 70 }, ["leak", "dust", "sweep", "vignette"]],
    ["Cinéma", { back: "steel", floor: "stone", zoom: 0.92 }, { focal: 85, cm: "push", lRim: 180, lFill: 60 }, ["bars", "grain", "sweep", "vignette"]],
    ["Musée", { back: "light", floor: "marble" }, { focal: 70, lEl: 12, shS: 150 }, ["spot", "frame"]],
    ["Fête", { back: "violet", floor: "gloss" }, { lPow: 115 }, ["confetti", "halo", "rays", "sweep", "vignette"]],
    ["Épuré", { back: "blush", floor: "matte" }, { lFill: 160, shS: 230 }, []],
  ];
  const ST_FMT = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920], "16:9": [1920, 1080] };
  const ST_RARE = { "Commune": [0.8, 0.82, 0.86], "Peu commune": [0.42, 0.9, 0.58], "Rare": [0.4, 0.66, 1], "Super rare": [0.72, 0.5, 1], "Ultra rare": [1, 0.8, 0.34], "Secrète": null, "Hyper rare": null };
  const ST = { g: null, t: 0, clock: 0, last: 0, raf: 0, playing: true, rec: null, anim: "hero", cat: "all", seqOn: false, seq: [], back: "dark", floor: "gloss", fmt: "4:5", dur: 8, loop: true, zoom: 1, cam: 4, flip: false, fxAmt: 1, count: 5, cards: [], fps: 30, rotate: false, lap: 0, kSel: 0, kLoop: true,
    keys: [{ yaw: -38, pitch: 6, roll: -3, x: -0.05, y: 0, z: -0.1 }, { yaw: 24, pitch: -5, roll: 2, x: 0.04, y: 0.02, z: 0.3 }, { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0 }],
    fx: { shadow: true, spot: false, halo: true, rim: false, sweep: true, glint: false, trail: false, dust: false, rays: false, title: false, grain: false, vignette: true, bokeh: false, confetti: false, mist: false, leak: false, frame: false, bars: false }, fxv: {}, o: stDefaults(), looks: [], c1: "#3b1d4a", c2: "#0c0612", fh: 0 };
  const ST_TABLE = new Set(["throw3", "lift3", "podium3", "rail3"]); /* cards lying on the table, or blocks standing on it: they need a floor */
  const stAnim = id => ST_ANIMS.find(a => a[0] === id) || ST_ANIMS[0], stMulti = id => { const c = stAnim(id)[4]; return c === "trio" || c === "multi" || c === "deck"; };
  try { const s = JSON.parse(localStorage.getItem("layrys-studio") || "null"); if (s) { if (s.fps === 60 || s.fps === 24) ST.fps = s.fps; stSetO(ST.o, s.o); if (s.fxv) for (const [k] of ST_FX) if (isFinite(+s.fxv[k]) && s.fxv[k] !== null) ST.fxv[k] = Math.max(20, Math.min(200, +s.fxv[k])); for (const k of ["anim", "back", "floor", "fmt", "dur", "loop", "c1", "c2", "zoom", "cam", "flip", "fxAmt", "seqOn", "count", "rotate", "kLoop"]) if (s[k] !== undefined) ST[k] = s[k]; if (Array.isArray(s.keys) && s.keys.length) ST.keys = s.keys.slice(0, 8).map(k => ({ yaw: +k.yaw || 0, pitch: +k.pitch || 0, roll: +k.roll || 0, x: +k.x || 0, y: +k.y || 0, z: +k.z || 0 })); if (Array.isArray(s.cards)) ST.cards = s.cards.filter(x => typeof x === "string").slice(0, 40); for (const [k] of ST_FX) if (s.fx && typeof s.fx[k] === "boolean") ST.fx[k] = s.fx[k]; if (s.fx && s.fx.floor === false && s.floor === undefined) ST.floor = "matte"; if (Array.isArray(s.seq)) ST.seq = s.seq.filter(id => ST_ANIMS.some(a => a[0] === id) && !stMulti(id)).slice(0, 6); if (!ST_FMT[ST.fmt]) ST.fmt = "4:5"; if (!ST_ANIMS.some(a => a[0] === ST.anim)) ST.anim = "hero"; if (!ST_BACKS.some(a => a[0] === ST.back)) ST.back = "dark"; if (!ST_FLOORS.some(a => a[0] === ST.floor)) ST.floor = "gloss"; ST.count = Math.max(2, Math.min(24, Math.round(+ST.count) || 5)); } } catch (e) {}
  const stSave = () => { try { localStorage.setItem("layrys-studio", JSON.stringify({ anim: ST.anim, back: ST.back, floor: ST.floor, fmt: ST.fmt, dur: ST.dur, fps: ST.fps, loop: ST.loop, c1: ST.c1, c2: ST.c2, zoom: ST.zoom, cam: ST.cam, flip: ST.flip, fxAmt: ST.fxAmt, seqOn: ST.seqOn, seq: ST.seq, count: ST.count, cards: ST.cards, rotate: ST.rotate, keys: ST.keys, kLoop: ST.kLoop, fx: ST.fx, fxv: ST.fxv, o: ST.o })); } catch (e) {} };
  try { const l = JSON.parse(localStorage.getItem("layrys-studio-looks") || "null"); if (Array.isArray(l)) ST.looks = l.filter(x => x && typeof x.name === "string" && x.v).slice(0, 12); } catch (e) {}
  /* a look, taken from the present settings or put back: everything that is seen, not the movement nor the cards */
  const ST_LOOKO = ["focal", "side", "roll", "cm", "cmA", "offx", "offy", "pool", "mir", "shS", "lAz", "lEl", "lPow", "lWarm", "lFill", "lRim", "lSwing", "lcOn", "lc1", "lc2", "fcOn", "fc"];
  const stLookNow = () => { const o = {}; for (const k of ST_LOOKO) o[k] = ST.o[k]; return { back: ST.back, floor: ST.floor, c1: ST.c1, c2: ST.c2, zoom: ST.zoom, cam: ST.cam, fxAmt: ST.fxAmt, fx: { ...ST.fx }, fxv: { ...ST.fxv }, o }; };
  function stLookPut(v) { const d = stDefaults(), o = {}; for (const k of ST_LOOKO) o[k] = d[k]; Object.assign(ST.o, o); stSetO(ST.o, v.o || {}); if (ST_BACKS.some(b => b[0] === v.back)) ST.back = v.back; if (ST_FLOORS.some(f => f[0] === v.floor)) ST.floor = v.floor; for (const k of ["c1", "c2"]) if (/^#[0-9a-f]{6}$/i.test(v[k] || "")) ST[k] = v[k]; ST.zoom = Math.max(0.65, Math.min(1.5, +v.zoom || 1)); ST.cam = Math.max(-12, Math.min(60, v.cam === undefined ? 4 : +v.cam || 0)); ST.fxAmt = Math.max(0.4, Math.min(1.7, +v.fxAmt || 1)); for (const [k] of ST_FX) ST.fx[k] = !!(v.fx && v.fx[k]); ST.fxv = {}; if (v.fxv) for (const [k] of ST_FX) if (+v.fxv[k]) ST.fxv[k] = Math.max(20, Math.min(200, +v.fxv[k])); stSave(); stUi(); stWake(600); }
  const stSeg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), TAU = Math.PI * 2;
  /* pose of the card on stage at time t. A sequence plays several movements back to back; each one starts from where the previous one ended, over a short blend */
  const stPose = (id, u) => { const p = Moves.pose(id, u, ST.keys, ST.kLoop), a = ST.o.amp / 100; if (a !== 1 && ST_AMP.has(id)) for (const f of ["yaw", "pitch", "roll", "x", "y", "z", "k"]) p[f] *= a; return p; };
  /* the rhythm: which moment of the movement is shown at which moment of the film. Each curve goes from 0 to 1; those meant for a loop leave as fast as they arrive */
  const ST_BEND = { even: t => t, soft: t => t + (Moves.sm(t) - t) * 0.75, slow: t => t + 0.13 * Math.sin(t * TAU), quick: t => 1 - Math.pow(1 - t, 1.7), late: t => Math.pow(t, 1.7), pulse: t => t - 0.035 * Math.sin(t * TAU * 4) };
  function stWarp(t) { const o = ST.o, h = Math.min(o.hold, ST.dur * 0.6), u = Math.min(1, t * ST.dur / (ST.dur - h)), v = Math.max(0, Math.min(1, ST_BEND[o.rhythm](o.dir === "pp" ? 1 - Math.abs(1 - 2 * u) : u))); return o.dir === "rev" ? 1 - v : v; }
  const stWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function stSeqSteps() { const ids = ST.seq.length ? ST.seq : [ST.anim]; const tot = ids.reduce((s, id) => s + stAnim(id)[3], 0); let a = 0; return ids.map(id => { const w = stAnim(id)[3] / tot, o = { id, a, b: a + w }; a += w; return o; }); }
  function stPoseAt(t) {
    let p; if (ST.seqOn && ST.seq.length) { const steps = stSeqSteps(); let i = steps.findIndex(s => t < s.b); if (i < 0) i = steps.length - 1; const s = steps[i], u = stSeg(t, s.a, s.b); p = stPose(s.id, u);
      if (i > 0 && u < 0.2) { const q = stPose(steps[i - 1].id, 1), k = Moves.sm(u / 0.2); for (const f of ["x", "y", "z", "roll", "cp", "cd", "cy"]) p[f] = q[f] + (p[f] - q[f]) * k; p.k *= k; p.yaw = p.yaw + stWrap(q.yaw - p.yaw) * (1 - k); p.pitch = p.pitch + stWrap(q.pitch - p.pitch) * (1 - k); } }
    else p = stPose(ST.anim, t);
    if (ST.anim === "slide" || ST.seqOn) { const [w, h] = ST_FMT[ST.fmt]; if (Math.abs(p.x) > 0.1 && ST.anim !== "custom") p.x *= Math.min(1, 0.36 + 0.46 * w / h); } /* it comes in from the edge of the picture, whatever its width: something is visible from the first frame */
    if (ST.flip) { p.yaw = -p.yaw; p.roll = -p.roll; p.x = -p.x; p.lx = -p.lx; p.cy = -p.cy; p.ka = 180 - p.ka; } return p;
  }
  /* the cards on stage, as indexes in the series: the ones the user picked, in the order picked; without a choice, the whole series from the displayed card on */
  function stChosen() { const n = project.cards.length, cur = project.cardIndex, idx = ST.cards.map(id => project.cards.findIndex(c => c.id === id)).filter(i => i >= 0); if (idx.length) return idx; const all = []; for (let k = 0; k < n; k++) all.push((cur + k) % n); return all; }
  function stStep(t) { if (!(ST.seqOn && ST.seq.length)) return 0; const steps = stSeqSteps(); const i = steps.findIndex(s => t < s.b); return i < 0 ? steps.length - 1 : i; }
  const stRgb = h => { const n = parseInt(String(h).replace("#", ""), 16) || 0; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  /* the Studio shares the 3D engine of the mock-ups; its canvas receives the finished picture, and the title is written on it */
  function stInit() {
    if (ST.g) return ST.g; const cvs = $("#stCanvas"), k = Mock3T.create(cvs); ST.g = { cvs, k, x: cvs.getContext("2d"), faces: new Map(), title: { c: null, key: "" }, tick: 0 };
    k.core.onback.push(() => { ST.g.faces.clear(); stWake(800); }); return ST.g;
  }
  function stColors() {
    const b = ST_BACKS.find(x => x[0] === ST.back) || ST_BACKS[0]; if (ST.back === "custom") return [stRgb(ST.c1), stRgb(ST.c2)];
    if (ST.back === "auto") { const l = tourMain(); const key = l ? l.src : null; if (ST.autoKey !== key || !ST.autoCol) { let r = 0.2, g = 0.17, bl = 0.14; try { const d = l.analysis.data; if (!d) { anWhen(l.analysis, () => { ST.autoCol = null; stWake(400); }); throw 0; } let n = 0, sr = 0, sg = 0, sb = 0; for (let i = 0; i < d.length; i += 4 * 97) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); const w = (mx - mn) / 255 + 0.05; sr += d[i] * w; sg += d[i + 1] * w; sb += d[i + 2] * w; n += w; } r = sr / n / 255; g = sg / n / 255; bl = sb / n / 255; } catch (e) {} ST.autoKey = key; ST.autoCol = [[r * 0.5 + 0.03, g * 0.5 + 0.03, bl * 0.5 + 0.03], [r * 0.1, g * 0.1, bl * 0.1]]; } return ST.autoCol; }
    return [stRgb(b[2]), stRgb(b[3])];
  }
  function stResize() {
    const g = ST.g; if (!g) return; const [ew, eh] = ST_FMT[ST.fmt]; const view = $("#stView"), bw = Math.max(120, view.clientWidth - 24), bh = Math.max(120, view.clientHeight - 24); const k = Math.min(bw / ew, bh / eh), cw = Math.round(ew * k), ch = Math.round(eh * k);
    if (g.cw !== cw || g.ch !== ch) { g.cw = cw; g.ch = ch; g.cvs.style.width = cw + "px"; g.cvs.style.height = ch + "px"; } let W, H; if (ST.rec || ST.still) { W = ew; H = eh; } else { const dp = Math.min(2, window.devicePixelRatio || 1), dpr = dp * (ST.playing && !ST.prep ? paceScale(cw * dp, ch * dp, true) : 1), m = Math.min(1, 1350 / (ch * dpr)); W = Math.max(2, Math.round(cw * dpr * m)); H = Math.max(2, Math.round(ch * dpr * m)); }
    if (g.cvs.width !== W || g.cvs.height !== H) { g.cvs.width = W; g.cvs.height = H; }
  }
  /* What is on stage at time t: the cards (place, bend, which card of the series), the camera and the direction of the light. The geometry comes from moves.js */
  const ST_T = 0.42, stFov = () => ST.o.focal === 48 ? 28 : 2 * Math.atan(12 / ST.o.focal) * 180 / Math.PI;
  /* what the camera does during the film, on top of the framing: turns in degrees, distance as a factor, shifts as a share of the picture */
  function stCamMove(t) { const m = ST.o.cm, a = ST.o.cmA / 100, r = { yaw: 0, pitch: 0, dist: 1, x: 0, y: 0, roll: 0 }, e = Moves.sm(t) * 0.7 + t * 0.3; if (m === "arc") r.yaw = 24 * a * Math.sin(t * TAU); else if (m === "orbit") r.yaw = 360 * t; else if (m === "push") r.dist = 1 + 0.26 * a * (1 - 2 * e) + 0.04 * a; else if (m === "pull") r.dist = 1 - 0.26 * a * (1 - 2 * e) + 0.04 * a; else if (m === "crane") { r.pitch = 30 * a * (1 - Moves.sm(t)); r.dist = 1 + 0.12 * a * (1 - Moves.sm(t)); } else if (m === "breath") { r.dist = 1 + 0.045 * a * Math.sin(t * TAU); r.y = 0.006 * a * Math.sin(t * TAU * 2); }
    else if (m === "hand") { const c = t * ST.dur, n = (f, p) => Math.sin(c * f + p) * 0.6 + Math.sin(c * f * 2.13 + p * 1.7) * 0.4; r.yaw = 1.1 * a * n(0.9, 0.3); r.pitch = 0.7 * a * n(1.1, 2); r.roll = 0.55 * a * n(0.7, 4); r.x = 0.007 * a * n(1.3, 1); r.y = 0.006 * a * n(1.6, 5); r.dist = 1 + 0.008 * a * n(0.6, 3); } return r; }
  /* the dimensions the movements are worked out with. "Espacement" works them out for larger cards: the real ones, smaller, have more room and still cannot meet */
  function stDims(id, tall) { const d = fmtDims(); return { ...Moves.room({ W: d.w, H: d.h }, id, ST.o.gap / 100), R: d.r, T: ST_T, N: ST.count, flip: ST.flip, tall, mess: ST.o.mess / 100 }; }
  function stScene(t) {
    const d = fmtDims(), id = ST.seqOn && ST.seq.length ? "" : ST.anim, ch = stChosen(), lead = ST.cards.length ? ch[0] : project.cardIndex, u = stWarp(t);
    if (id && stMulti(id)) { const s = Moves.group(id, u, stDims(id, ST_FMT[ST.fmt][0] < ST_FMT[ST.fmt][1])); for (const c of s.cards) c.ci = id === "duo" ? lead : ch[c.i % ch.length]; return { cards: s.cards, solids: s.solids, cam: s.cam, single: false, n: s.n, lx: 0.5 * Math.sin(u * TAU), dk: 0 }; }
    /* a card is supple: it gives way when it speeds up, and it never is perfectly flat */
    const p = stPoseAt(u), at = v => stPoseAt(stWarp(Math.max(0, Math.min(1, v)))), fx = ST.o.flex / 100, cap = k => Math.max(-0.0078, Math.min(0.0078, k)); let auto = Moves.flexOf(at, t, ST.dur); if (auto && fx !== 1) auto = { ...auto, k: cap(auto.k * fx) }; if (p.k) p.k = cap(p.k * (0.35 + 0.65 * fx));
    const s = Moves.single(p, { W: d.w, H: d.h, R: d.r, curl: ST.o.curl / 100 * 0.0016 }, auto);
    return { cards: [{ i: 0, ci: ST.rotate && ch.length > 1 ? ch[(ST.lap + stStep(u)) % ch.length] : lead, f: s.f, bend: s.bend, sw: p.sw, burst: p.burst }], cam: { yaw: p.cy, pitch: p.cp, dist: p.cd }, single: true, n: 1, lx: p.lx, dk: p.dk || 0 };
  }
  /* The camera. One card: a fixed frame, so that arrivals and exits read as such. Several cards: the view that holds them all, worked out along the whole movement beforehand, then smoothed */
  function stView(sc, t, asp) {
    const d = fmtDims(), FOV = stFov(), th = Math.tan(FOV * Math.PI / 360), extra = ST.cam - 4, o = ST.o, m = stCamMove(t), titled = ST.fx.title && o.tiPos !== "center", roomT = titled ? 1.13 : 1, sgT = o.tiPos === "top" ? -1 : 1, floorOn = ST.floor !== "none";
    /* last touches, whatever the scene: distance, shift of the frame, tilted horizon, and the camera always stays above the floor */
    const done = (v, c, r) => { v.dist *= m.dist; const y = v.yaw * Math.PI / 180, sx = (o.offx / 100 + m.x) * 2 * v.dist * th * asp, sy = (o.offy / 100 + m.y) * 2 * v.dist * th; v.tx -= Math.cos(y) * sx; v.tz += Math.sin(y) * sx; v.ty -= sy; v.roll = o.roll + m.roll; v.fov = FOV; if (floorOn) { const lo = Math.asin(Math.max(-1, Math.min(1, (5 - v.ty) / v.dist))) * 180 / Math.PI; if (v.pitch < lo) v.pitch = lo; } return { v, c, r }; };
    if (sc.single) { const frac = (asp > 1.2 ? 0.7 : asp < 0.7 ? 0.5 : asp < 0.9 ? 0.6 : 0.64) / roomT, k = Math.max(0, Math.min(1, sc.cam.pitch / 40)), pitch = Math.min(86, Math.max(floorOn ? -2 : -30, sc.cam.pitch + ST.cam + m.pitch)), dist = d.h / (2 * frac * th) * sc.cam.dist * (1 - 0.1 * k) / ST.zoom, up = Math.max(0, sc.cards[0].f.o[1] - 3) * 0.72;
      return done({ yaw: sc.cam.yaw + o.side + m.yaw, pitch, dist, tx: 0, ty: d.h * (Moves.LIFT * (1 - k) + 0.03 * k - sgT * (roomT - 1) * 0.5) + up * k, tz: 0 }, [0, d.h * 0.45 * (1 - k), 0], d.h * (1.45 - 0.2 * k)); }
    const E = stDims(ST.anim, asp < 1), sig = [ST.anim, sc.n, asp.toFixed(3), JSON.stringify(E), d.w, d.h, ST.cam, roomT, FOV, o.side, o.cm, o.cmA, o.rhythm, o.dir, o.hold, ST.dur, floorOn].join(); let trk = ST.trk;
    if (!trk || trk.sig !== sig) { const n = 24, raw = []; let whole = null; /* a movement can ask for one frame throughout: around where everything ends, or around every place it goes through */
      for (let i = 0; i <= n; i++) { const g = Moves.group(ST.anim, stWarp(i / n), E); if (g.cam.frame && !whole) { whole = []; for (const u of g.cam.frame === "end" ? [1] : Array.from({ length: 41 }, (_, k) => k / 40)) whole.push(...Moves.group(ST.anim, u, E).cards); if (whole.length > 200) { const far = k => whole.slice().sort((a, b) => a.f.o[k] - b.f.o[k]), ends = l => [...l.slice(0, 12), ...l.slice(-12)]; whole = [...new Set([0, 1, 2].flatMap(k => ends(far(k))))]; } } const mi = stCamMove(i / n), yaw = g.cam.yaw + o.side + (o.cm === "hand" ? 0 : mi.yaw), pitch = Math.max(floorOn ? 0 : -30, Math.min(82, g.cam.pitch + extra + (o.cm === "hand" ? 0 : mi.pitch))), f = Mock3T.fit({ items: g.cam.look ? [{ leaf: true, ...g.cam.look }] : (whole || g.cards.filter(c => !c.free)).map(c => ({ leaf: true, W: d.w, H: d.h, f: c.f, bend: c.bend })).concat((g.solids || []).map(b => ({ leaf: true, W: b.w, H: b.h, f: MockScenes.kit.frame(MockScenes.kit.ROOT, b.x, b.y, b.z + b.d / 2) }))) }, yaw, pitch, FOV, asp, null, 1.13 * roomT); raw.push(f ? [yaw, pitch, f.dist, f.t[0], f.t[1], f.t[2], f.r] : null); }
      const last = raw.filter(Boolean).pop(); for (let i = n; i >= 0; i--) if (!raw[i]) raw[i] = [...(raw[i + 1] || last)]; const c = [3, 4, 5].map(k => raw.reduce((s, r) => s + r[k], 0) / raw.length), r = Math.max(...raw.map(q => q[6] + Math.hypot(q[3] - c[0], q[4] - c[1], q[5] - c[2]))); trk = ST.trk = { sig, pts: trackSmooth(raw), c, r: r * 1.12 }; }
    const v = trackRead(trk.pts, t), hd = o.cm === "hand"; return done({ yaw: v[0] + (hd ? m.yaw : 0), pitch: v[1] + (hd ? m.pitch : 0), dist: v[2] / ST.zoom, tx: v[3], ty: v[4] - sgT * (roomT - 1) * v[2] * th * 0.5, tz: v[5] }, trk.c, trk.r);
  }
  /* lower third: the name of the card and of the series, drawn once and laid over the picture */
  const ST_FONTS = { sora: ['600 ', '"Sora", "Figtree", "Segoe UI", sans-serif', 1], wide: ['800 ', '"Unbounded", "Sora", "Arial Black", sans-serif', 0.86], serif: ['600 ', 'Georgia, "Times New Roman", serif', 1.04], mono: ['600 ', 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace', 0.88] };
  function stTitle(g, light, ci, many) {
    const o = ST.o, c = project.cards[ci] || curCard(), own = o.tiText.trim(), name = own || (many ? (project.title || "Ma série") : (c && c.name) || "Carte " + (ci + 1)), sub = o.tiSub.trim() || (own ? "" : many ? many + " cartes" : project.title || ""), ink = o.tiOwn ? o.tiCol : light ? "#17140f" : "#ffffff", key = [name, sub, light, ink, o.tiFont].join("|"); if (g.title.key === key) return g.title.c; g.title.key = key;
    const [cvs2, x] = cv(1024, 220), [wt, fam, kf] = ST_FONTS[o.tiFont]; x.textAlign = "center"; x.textBaseline = "middle"; if (!light) { x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 18; x.shadowOffsetY = 3; }
    let size = Math.round(78 * kf); x.font = `${wt}${size}px ${fam}`; while (size > 30 && x.measureText(name).width > 960) { size -= 4; x.font = `${wt}${size}px ${fam}`; } x.fillStyle = ink; x.fillText(name, 512, 84);
    if (sub) { x.font = '500 34px "Figtree", "Segoe UI", sans-serif'; x.globalAlpha = 0.72; if ("letterSpacing" in x) x.letterSpacing = "3px"; x.fillText(sub.toUpperCase(), 512, 164); x.globalAlpha = 1; } g.title.c = cvs2; return cvs2;
  }
  /* colour of the aura: the rarity of the card when it has one (the two rarest shimmer through the rainbow), the colour of the backdrop otherwise */
  function stAura(ci, fallback) { const c = project.cards[ci], r = c && c.rarity; if (!r || !(r in ST_RARE)) return fallback; const v = ST_RARE[r]; if (v) return v; const h = Math.round((ST.clock * 0.35 + ci) * 12) / 12; return [0.6 + 0.4 * Math.sin(h), 0.6 + 0.4 * Math.sin(h + 2.1), 0.6 + 0.4 * Math.sin(h + 4.2)]; }
  /* one picture. Everything is an object of the 3D scene: cards that bend, floor, shadows, reflections, halo, cone of light, sparkles. The drawings of the cards come from the card engine, under the same light */
  /* before a movement plays, everything it shows is prepared in small steps: the sides of the cards it will turn over, then the surfaces of the scene */
  function stPrep(on) { ST.prep = on; ST.pre = null; $("#stView").classList.toggle("is-prep", on); if (on) ST.need = 14; }
  function stSides() { const out = new Map(), asp = ST.g.cvs.width / ST.g.cvs.height, V = Mock3D.V; for (let i = 0; i < 12; i++) { const t = i / 12, sc = stScene(t), eye = ST.g.k.camera(stView(sc, t, asp).v).eye; for (const c of sc.cards) { const fr = V.dot(V.sub(eye, c.f.o), c.f.z) >= 0; out.set("st" + c.ci + (fr ? "f" : "b"), { k: "st" + c.ci + (fr ? "f" : "b"), c, fr }); } } return [...out.values()].slice(0, 24); }
  function stDraw(t, steps) {
    const g = ST.g; if (!g || !CORE || CORE.lost) return; stResize(); g.tick++; const W = g.cvs.width, H = g.cvs.height, asp = W / H, d = fmtDims(), fx = ST.fx, o = ST.o, fa = k => ST.fxAmt * (ST.fxv[k] === undefined ? 100 : ST.fxv[k]) / 100, sc = stScene(t), L = lightDef(), V = Mock3D.V, kit = MockScenes.kit, items = [], q2 = (v, s = 0.04) => Math.round(v / s) * s;
    const { v: view, c: ctr, r: rad } = stView(sc, t, asp), cam = Object.assign(g.k.camera(view), { yaw0: view.yaw * Math.PI / 180 }), th = Math.tan(stFov() * Math.PI / 360), floorOn = ST.floor !== "none", burst = Math.max(0, ...sc.cards.map(c => c.burst || 0)) /* before the first card comes in there is none */;
    const [c1, c2] = stColors(), lum = c1[0] * 0.3 + c1[1] * 0.59 + c1[2] * 0.11, lightBg = lum > 0.5, haloCol = lightBg ? [0.5, 0.48, 0.42] : [Math.min(1, c1[0] * 1.5 + 0.24), Math.min(1, c1[1] * 1.5 + 0.22), Math.min(1, c1[2] * 1.5 + 0.21)];
    /* the light: up and to the left, it swings a little with the movement. The user's own light settings (warmth, strength, softness) apply here too */
    const mf = ST_FLOOR_M[ST.floor], az = (-34 + 46 * sc.lx * o.lSwing / 100 + o.lAz) * Math.PI / 180, el = Math.max(14, Math.min(86, (sc.single && !sc.cam.pitch ? 50 : 60) + o.lEl)) * Math.PI / 180, wm = Math.max(-1.2, Math.min(1.2, (L.warm || 0) + o.lWarm / 100)), pw = o.lPow / 100, tint = (c, v) => o.lcOn ? c.map(q => (0.12 + 0.88 * q) * v) : null, key = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], kc = [1, 0.985 - 0.09 * Math.max(0, wm) + 0.01 * wm, 0.96 - 0.3 * wm].map((v, i) => Math.min(1, wm < 0 && !i ? 1 + 0.22 * wm : v) * 0.6 * pw);
    const lt = { key, keyCol: kc, fillCol: (tint(stRgb(o.lc1), 0.34) || [0.25, 0.26, 0.28]).map(v => v * o.lFill / 100), ambCol: [0.24, 0.24, 0.26].map(v => v * (0.6 + 0.4 * Math.min(1.5, o.lFill / 100))), rimCol: (tint(stRgb(o.lc2), 0.6) || (lightBg ? [0.2, 0.2, 0.2] : [0.42, 0.42, 0.46])).map(v => v * o.lRim / 100), env: lightBg ? 1 : 0.85, exp: 1, dim: [1, 1, 1].map(v => v * (1 - sc.dk)), shadow: fx.shadow ? (lightBg ? 1.2 : 1.6) * Math.min(1.4, (ST.fxv.shadow === undefined ? 100 : ST.fxv.shadow) / 100) : 0, soft: (1.3 + 0.5 * (L.soft || 0)) * o.shS / 100, mirror: Math.min(0.9, (ST.floor === "gloss" ? (lightBg ? 0.2 : 0.34) : ST.floor === "matte" ? 0.05 : mf ? mf[2] : 0) * o.mir / 100), vignette: fx.vignette ? (lightBg ? 0.2 : 0.5) * fa("vignette") : 0, grain: fx.grain ? 0.1 * fa("grain") : 0, time: fx.grain ? ST.clock : 0, calm: (L.power || 1) * (0.55 + 0.45 * pw), wait: !ST.rec && !ST.still, card: { warm: wm, z: L.z, env: L.env || 0, soft: L.soft || 0 } };
    { const w = wm, g = 0.5 + 0.5 * pw, fl = Math.min(1.6, o.lFill / 100), col = (c, v) => stRgb(c).map(q => Math.pow(q, 2.2) * v); lt.mood = { k: [w < 0 ? 1 + 0.3 * w : 1, w > 0 ? 1 - 0.13 * w : 1 + 0.08 * w, w > 0 ? 1 - 0.42 * w : 1].map(v => v * g * (o.lcOn ? 0.5 : 1)), low: Math.min(0.92, 0.5 + 0.24 * fl), c: ctr, r: cam.right.map(v => v / Math.max(d.w * 1.5, rad * 1.05)), a: o.lcOn ? col(o.lc1, 0.42 * fl) : null, b: o.lcOn ? col(o.lc2, 0.24 * Math.min(3, o.lRim / 100)) : null }; }
    /* the cards: which side looks at the camera, and how large it is on screen */
    const ed = mkEdge(), side = { kind: 6, color: [...ed.rgb, 1], p: [ed.metal, 1, ed.core, 0] }, mat = k => ({ kind: 0, tex: g.k.tex(k), p: [1, 0, 0, 0] }); let near = 1e9;
    for (const c of sc.cards) { const e = V.sub(cam.eye, c.f.o), m = c.bend && Math.abs(c.bend.k) > 0.004; c.front = V.dot(e, c.f.z) >= 0; c.both = m || (lt.mirror > 0.06 && c.f.o[1] > 4 && Math.abs(c.f.z[1]) > 0.25) || Math.abs(V.dot(V.norm(e), c.f.z)) < 0.12; c.d = V.dot(e, cam.back); if (c.d > 1) near = Math.min(near, c.d); }
    if (sc.cards.length) { const want = Math.min(ST.rec || ST.still ? 1400 : ui.low ? 640 : 1100, Math.max(230, H * d.h / (2 * th * near) * (sc.n > 12 ? 0.85 : 1))), step = [256, 384, 512, 704, 960, 1232, 1400].find(s => s >= want * 0.94) || 1400; if (!(ST.fh >= want * 0.94 && ST.fh * 0.5 < want)) ST.fh = step; }
    /* faces: any face never drawn is drawn now; beyond that, the two that waited longest are refreshed, so many cards cost no more than two */
    const faces = new Map(); for (const c of sc.cards) for (const fr of c.both ? [true, false] : [c.front]) { const k = "st" + c.ci + (fr ? "f" : "b"); if (!faces.has(k)) faces.set(k, { k, c, fr }); if (fr && c.sw > 0 && c.sw < 1) faces.get(k).sw = c.sw; }
    const stamp = f => g.faces.has(f.k) ? g.faces.get(f.k) : -1, order = [...faces.values()].sort((a, b) => stamp(a) - stamp(b)); let left = ST.rec || ST.still ? 8 : ST.lowOn ? (ui.soft && ST.playing && !steps && (ST.odd = !ST.odd) ? 0 : 1) : 2; /* without a graphics card, the light on the cards is refreshed every other picture */ if (steps) { if (!ST.pre) ST.pre = stSides(); for (const f of ST.pre) if (!faces.has(f.k) && stamp(f) < 0) order.push(f); } const f0 = performance.now(); let late = false;
    for (const f of order) { if (steps) { if (stamp(f) >= 0) continue; if (performance.now() - f0 > 10) { late = true; break; } } else if (stamp(f) >= 0 && left-- <= 0) break; const card = f.c.ci === project.cardIndex ? project : project.cards[f.c.ci]; if (!card) continue; const doc = f.fr ? card.front : card.back; if (!doc) continue; const F = f.c.f; if (faceDraw(g.k, f.fr ? { c: F.o, r: F.x, u: F.y, n: F.z } : { c: F.o, r: V.mul(F.x, -1), u: F.y, n: V.mul(F.z, -1) }, doc, f.k, cam.eye, lt, aspect(), Math.round(ST.fh * aspect() / 4) * 4, ST.fh, fx.sweep && f.fr ? f.sw : 0) === false) { late = !!steps; ST.need = Math.max(ST.need || 0, 2); continue; } g.faces.set(f.k, g.tick); }
    if (late) return false; for (const c of sc.cards) items.push({ leaf: true, W: d.w, H: d.h, R: d.r, T: ST_T, nx: 14, ny: 14, f: c.f, bend: c.bend, front: mat("st" + c.ci + "f"), back: mat("st" + c.ci + "b"), side });
    /* the blocks the cards stand in: pale on a pale backdrop, dark on a dark one, with a touch of its colour */
    if (sc.solids) { const wood = lightBg ? c1.map(v => 0.84 + 0.12 * v) : c1.map(v => 0.075 + 0.2 * v); for (const b of sc.solids) { const key = "blk" + [b.w, b.h, b.d].map(v => v.toFixed(1)).join("_"); g.k.mesh(key, () => b.in ? Mock3D.slabMesh(b.w, b.h, b.d, 0.2, 0) : Mock3D.slabMesh(b.w, b.h, b.d, 1.2, 1)); for (const group of ["front", "back", "side"]) items.push({ mesh: key, group, f: kit.frame(kit.ROOT, b.x, b.y, b.z), size: [b.w, b.h], rad: 1.2, kind: 1, layer: 2, color: [...wood, 1], p: [-0.55, 0, 0, 0] /* dead matt: a satin side would flash white in the floor */ }); } }
    /* the floor: one sheet with the backdrop, or a woven playmat; right under a card that lies on it, a thin dark line of contact */
    const fr0 = kit.frame(kit.ROOT, 0, 0, 0, 0, -90, 0), Rf = Math.max(380, rad * 3), quad = (f, w, h, m) => items.push({ mesh: "quad", group: "all", f, w, h, size: [w, h], ...m });
    if (floorOn) { const mc = mf && o.fcOn ? stRgb(o.fc) : mf && mf[0] ? mf[0] : lightBg ? c1.map(v => v * 0.8) : c1.map(v => v * 0.85 + 0.045); quad(fr0, Rf * 2.4, Rf * 2.4, { kind: 5, layer: 0, clip: 0, color: [...mc, 1], p: [(lightBg ? 0.04 : ST.floor === "matte" ? 0.35 : 0.5) * o.pool / 100, 0, Rf, mf ? mf[1] : 0] });
      if (fx.shadow) { let n = 0; for (const c of sc.cards) { const y = c.f.o[1], flat = Math.abs(c.f.z[1]); if (y > 7 || flat < 0.9 || n > 14 || sc.cards.some(o => o !== c && o.f.o[1] < y - 0.1 && Math.hypot(o.f.o[0] - c.f.o[0], o.f.o[2] - c.f.o[2]) < 12)) continue; n++; const a = 0.75 * (1 - y / 7); quad(kit.frame({ o: [c.f.o[0], 0.05, c.f.o[2]], x: V.norm([c.f.x[0], 0, c.f.x[2]]), y: V.norm([c.f.y[0], 0, c.f.y[2]]), z: [0, 1, 0] }, 0, 0, 0), d.w + 7, d.h + 7, { kind: 3, layer: 1, clip: 1, rad: 5, color: [0, 0, 0, q2(a, 0.1)], p: [2.4, 0, 0, 0] }); } } }
    /* lights that are seen: aura of the rarity, cone of the spotlight, rays, sparkles on the foil */
    const lit = (f, w, h, col, a, mode, size) => { if (a > 0.02) quad(f, w, h, { kind: 15, layer: 6, cast: 0, color: [...col, q2(a)], p: mode, size: size || [w, h] }); }, soft = lightBg ? 0.35 : 1, C0 = sc.single ? sc.cards[0].f.o : [view.tx, view.ty, view.tz];
    if (fx.rim) for (const c of sc.cards.slice(0, 16)) { const m = 44, a = q2((lightBg ? 0.3 : 0.6) * fa("rim") / (sc.single ? 1 : 1.7)), M = { kind: 15, color: [...stAura(c.ci, haloCol), a], p: [d.w, d.h, d.r, 0], size: [d.w + m, d.h + m] }; items.push({ leaf: true, W: d.w + m, H: d.h + m, R: 4, T: 0.02, nx: 16, ny: 18, f: c.f, bend: c.bend, front: M, cast: 0, layer: 5, free: true }); }
    const face0 = { o: [0, 0, 0], x: cam.right, y: [0, 1, 0], z: V.norm([cam.back[0], 0, cam.back[2]]) };
    if (fx.spot) { const hh = view.dist * 1.5; lit({ ...face0, o: [C0[0] - face0.z[0] * d.h * 0.7, hh * 0.5, C0[2] - face0.z[2] * d.h * 0.7] }, Math.max(d.w * 3.2, rad * 1.7), hh, haloCol, 0.34 * fa("spot") * soft, [0, 0, 0, 2]); }
    if (fx.rays) for (const s of [1, -1]) { const w = view.dist * 1.7, a = s * ST.clock * 2.2 + (s > 0 ? 0 : 40); lit(kit.frame({ x: cam.right, y: cam.up, z: cam.back, o: [C0[0] - cam.back[0] * d.h * 0.75, C0[1] - cam.back[1] * d.h * 0.75, C0[2] - cam.back[2] * d.h * 0.75] }, 0, 0, -s * 2, 0, 0, a), w, w, haloCol, 0.4 * fa("rays") * soft + burst * 0.2, [0, 0, 0, 3], [1, 1]); }
    if (fx.glint) for (const c of sc.cards.slice(-7)) if (c.front) for (let i = 0; i < (sc.single ? 7 : 3); i++) { const h = k => Moves.hash(k + i * 7.3 + c.i * 3.1), tw = Math.pow(Math.max(0, Math.sin(ST.clock * (1 + 0.5 * h(4.1)) + i * 2.3 + c.i + c.f.z[0] * 7)), 8); if (tw < 0.06) continue; const p = Mock3T.bendAt(c.bend, (h(2.7) - 0.5) * d.w * 0.82, (h(8.3) - 0.5) * d.h * 0.84), s = tw * (9 + 8 * h(1.3)); const o = kit.pt(c.f, p[0] + p[3] * 0.5, p[1] + p[4] * 0.5, p[2] + p[5] * 0.5); quad({ o, x: V.mul(c.f.x, s), y: V.mul(c.f.y, s), z: c.f.z }, 1, 1, { kind: 15, layer: 7, cast: 0, color: [1, 0.97, 0.9, q2(0.9 * Math.min(1.2, fa("glint")), 0.1)], p: [0, 0, 0, 4], size: [1, 1] }); }
    /* out-of-focus lamps, far behind: discs that breathe, on the wall side of the scene only */
    if (fx.bokeh) { const D0 = view.dist * 0.9, hw = (view.dist + D0) * th; for (let i = 0; i < 16; i++) { const h = k => Moves.hash(i * 9.7 + k), px2 = (h(1) - 0.5) * 2 * hw * asp * 1.05 + Math.sin(ST.clock * 0.3 + i) * hw * 0.02, py = (h(2) - 0.4) * 1.7 * hw + Math.sin(ST.clock * 0.42 + i * 2) * hw * 0.03, o2 = [0, 1, 2].map(k => cam.tgt[k] - cam.back[k] * D0 + cam.right[k] * px2 + cam.up[k] * py); if (floorOn && o2[1] < 6) continue; const s2 = hw * (0.07 + 0.13 * h(3)), a2 = (0.1 + 0.12 * h(4)) * (0.8 + 0.2 * Math.sin(ST.clock * 0.8 + i * 1.7)) * fa("bokeh") * soft, hue = i % 3 === 0 ? [1, 0.82, 0.6] : i % 3 === 1 ? haloCol : (o.lcOn ? stRgb(i % 2 ? o.lc1 : o.lc2) : [0.75, 0.85, 1]); lit({ o: o2, x: cam.right, y: cam.up, z: cam.back }, s2, s2, hue, a2, [0, 0, 0, 5], [1, 1]); } }
    /* paper confetti: each falls on its own, in front of or behind the cards but never through them, and lies on the floor for a while */
    if (fx.confetti) { const n = Math.round(120 * Math.min(1.8, fa("confetti"))), top = Math.max(rad * 2.1, view.dist * th * 1.5), C5 = [[0.95, 0.35, 0.05], [0.98, 0.78, 0.2], [0.93, 0.93, 0.9], [0.25, 0.55, 0.95], [0.9, 0.2, 0.45]]; for (let i = 0; i < n; i++) { const h = k => Moves.hash(i * 5.3 + k * 1.9), P = 5 + 4 * h(1), u = (ST.clock / P + h(2)) % 1, y = Math.max(floorOn ? 0.35 : -top, top - u * top * (floorOn ? 1.5 : 2.2)), fly = y > 0.4 || !floorOn, fr = h(3) > 0.72, side2 = fr ? 1 : -1, zz = side2 * rad * (fr ? 0.62 + 0.2 * h(4) : 0.72 + 0.9 * h(4)), xx = (h(5) - 0.5) * rad * 2.7 + (fly ? Math.sin(ST.clock * (1.4 + h(6)) + i) * 5 : Math.sin(((1 / 1.5 + Math.floor(ST.clock / P + h(2)) - h(2)) * P) * (1.4 + h(6)) + i) * 5), cy2 = Math.cos(cam.yaw0), sy2 = Math.sin(cam.yaw0), s3 = Math.min(1, (1 - u) * 14, u * 30), w2 = Math.max(2.6, view.dist * 0.0115 * (0.75 + 0.6 * h(7))) * s3; if (s3 < 0.05) continue; quad(kit.frame({ o: [ctr[0] + xx * cy2 + zz * sy2, y, ctr[2] - xx * sy2 + zz * cy2], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, 0, 0, 0, fly ? ST.clock * 130 * (h(8) + 0.4) + i * 40 : i * 40, fly ? ST.clock * 210 * (h(9) + 0.3) : -90, 0), w2, w2 * 1.6, { kind: 1, layer: 3, cast: 0, color: [...C5[i % 5], 1], p: [0.6, 0, 0.55, 0] }); } }
    /* the backdrop: dark edges, a pool of the chosen colour, and the halo that follows the subject */
    const px = V.sub(C0, cam.eye), pz = -V.dot(px, cam.back), gx = V.dot(px, cam.right) / (pz * th * asp) / 2, gy = V.dot(px, cam.up) / (pz * th) / 2, ha = (fx.halo ? (lightBg ? 0.1 : 0.3) * fa("halo") : 0) + burst * (lightBg ? 0.14 : 0.42);
    const scene = { items, bg: c2, glow: { x: Math.max(-0.4, Math.min(0.4, gx)), y: Math.max(-0.35, Math.min(0.4, gy + 0.03)), k: 0, w: 2.6 * 100 / o.pool, color: [c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]], a: 1, halo: haloCol.map(v => v * ha), haloW: sc.single ? 7 : 5 }, target: ctr, center: [C0[0], 0, C0[2]], shadowR: rad * 0.95, floorY: floorOn ? 0 : -1e5 };
    if (fx.dust || burst > 0.02) scene.dust = { time: ST.clock * 2, box: [rad * 3, rad * 2.4, rad * 2], at: [ctr[0], 0, ctr[2]], amt: (fx.dust ? (lightBg ? 0.3 : 0.7) * fa("dust") : 0) + burst * 0.6, color: lightBg ? [0.6, 0.5, 0.35] : [1, 0.86, 0.62] };
    g.k.core.quality(ST.rec || ST.still ? 2 : ui.low ? 0 : 1); if (g.k.core.draw(scene, view, lt, W, H, ST.playing && !ST.still, steps) === false) return false; g.scene = scene; g.view = view;
    /* the trail: the previous pictures fade out slowly instead of vanishing */
    const x = g.x, tr = fx.trail && ST.playing && !ST.still; x.globalAlpha = tr ? Math.max(0.2, Math.min(0.7, 0.5 - 0.12 * (fa("trail") * 2 - 1))) : 1; x.globalCompositeOperation = tr ? "source-over" : "copy"; x.drawImage(g.k.core.canvas, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    /* what is laid over the picture: mist, leak of light, bands, thin frame, title. Drawn flat, under the same clock as the scene */
    if (fx.mist) { const a = Math.min(0.75, 0.36 * fa("mist")) * (lightBg ? 1.3 : 1), rgb = (lightBg ? [1, 1, 1] : haloCol).map(v => Math.round(v * 255)).join(); for (let i = 0; i < 4; i++) { const cx = W * (0.5 + 0.42 * Math.sin(ST.clock * 0.13 * (i % 2 ? 1 : -1) + i * 1.8)), cy = H * (1.02 - 0.035 * i), rx = W * (0.62 + 0.1 * i), ry = H * (0.17 + 0.03 * Math.sin(ST.clock * 0.3 + i)); x.save(); x.translate(cx, cy); x.scale(1, ry / rx); const gr = x.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); } }
    if (fx.leak) { x.save(); x.globalCompositeOperation = "screen"; const a = Math.min(0.75, 0.34 * fa("leak")) * (0.75 + 0.25 * Math.sin(ST.clock * 0.9)); for (const [px3, py3, r3, c3] of [[1.02, 0.18 + 0.12 * Math.sin(ST.clock * 0.35), 0.75, "255,120,40"], [-0.04, 0.8 + 0.1 * Math.sin(ST.clock * 0.28 + 2), 0.5, "255,60,90"], [0.86, 0.02, 0.42, "255,214,120"]]) { const R3 = Math.max(W, H) * r3, gr = x.createRadialGradient(W * px3, H * py3, 0, W * px3, H * py3, R3); gr.addColorStop(0, `rgba(${c3},${a})`); gr.addColorStop(1, `rgba(${c3},0)`); x.fillStyle = gr; x.fillRect(0, 0, W, H); } x.restore(); }
    const bar = fx.bars ? Math.round(asp > 1 ? Math.max(0, H - W / 2.39) / 2 : H * 0.075 * Math.min(1.6, fa("bars"))) : 0; if (bar) { x.fillStyle = "#000"; x.fillRect(0, 0, W, bar); x.fillRect(0, H - bar, W, bar); }
    if (fx.frame) { const m2 = Math.min(W, H) * 0.045, lw = Math.max(1, Math.min(W, H) * 0.0024 * Math.min(2, fa("frame"))); x.strokeStyle = o.tiOwn ? o.tiCol : lightBg ? "rgba(23,20,15,.7)" : "rgba(255,255,255,.75)"; x.lineWidth = lw; x.strokeRect(m2, bar + m2, W - m2 * 2, H - bar * 2 - m2 * 2); }
    if (fx.title) { const c = stTitle(g, lightBg, sc.cards.length ? sc.cards[0].ci : project.cardIndex, sc.single || ST.anim === "duo" || ST.anim === "evolve" ? 0 : sc.n), zt = (ST.fxv.title === undefined ? 100 : ST.fxv.title) / 100, w = Math.min(W * 0.96, Math.min(W * 0.875, H * 0.125 * 1024 / 220) * zt), h = w * 220 / 1024, cy = o.tiPos === "top" ? Math.max(H * 0.11, bar + h * 0.55) : o.tiPos === "center" ? H * 0.5 : Math.min(H * 0.89, H - bar - h * 0.55); x.globalAlpha = ST.rec || ST.playing ? stSeg(t, 0.03, 0.14) : 1; x.drawImage(c, (W - w) / 2, cy - h / 2, w, h); x.globalAlpha = 1; }
  }
  function stUi() {
    const multiSel = stMulti(ST.anim), seq = ST.seqOn;
    for (const b of $$("#stCats [data-cat]")) b.setAttribute("aria-pressed", String(b.dataset.cat === ST.cat));
    for (const b of $$("#stAnims [data-anim]")) { const an = stAnim(b.dataset.anim), group = stMulti(an[0]); b.hidden = ST.cat !== "all" && an[4] !== ST.cat; b.disabled = seq && group; b.setAttribute("aria-pressed", String(!seq && b.dataset.anim === ST.anim)); }
    for (const b of $$("#stBacks [data-back]")) b.setAttribute("aria-pressed", String(b.dataset.back === ST.back)); for (const b of $$("#stFormat [data-fmt]")) b.setAttribute("aria-pressed", String(b.dataset.fmt === ST.fmt)); for (const b of $$("#stFps [data-fps]")) b.setAttribute("aria-pressed", String(+b.dataset.fps === ST.fps)); for (const b of $$("#stFloor [data-floor]")) b.setAttribute("aria-pressed", String(b.dataset.floor === ST.floor));
    $("#stSeqOn").checked = seq; $("#stSeqBox").hidden = !seq; const list = $("#stSeq"); list.textContent = "";
    ST.seq.forEach((id, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip stseq"; b.title = "Retirer de l'enchaînement"; b.innerHTML = "<i></i><span></span>" + ICO("close", 1); b.children[0].textContent = i + 1; b.children[1].textContent = stAnim(id)[1]; b.addEventListener("click", () => { ST.seq.splice(i, 1); if (ST.seq.length) ST.dur = stSeqDur(); ST.t = 0; stSave(); stUi(); }); list.append(b); });
    $("#stSeqHint").textContent = !ST.seq.length ? "Clique sur des mouvements dans l'ordre voulu : ils s'ajoutent ici, six au plus." : ST.seq.length >= 6 ? "Six mouvements, c'est le maximum. Clique sur un élément de la liste pour le retirer." : "Clique sur un autre mouvement pour l'ajouter, ou sur un élément de la liste pour le retirer.";
    const cust = ST.anim === "custom" && !seq; $("#stCustom").hidden = !cust; if (cust) { ST.kSel = Math.max(0, Math.min(ST.keys.length - 1, ST.kSel)); const kl = $("#stKeys"); kl.textContent = ""; ST.keys.forEach((k, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", String(i === ST.kSel)); b.textContent = "Pose " + (i + 1); b.addEventListener("click", () => { ST.kSel = i; stKeySeek(); stUi(); }); kl.append(b); });
      const k = ST.keys[ST.kSel]; if (k) for (const [id, f, mul, unit] of ST_KF) { const el = $("#" + id); if (document.activeElement !== el) el.value = Math.round(k[f] * mul); $("#o-" + id).value = (k[f] * mul > 0 ? "+" : "") + Math.round(k[f] * mul) + unit; } $("#stKeyDel").disabled = ST.keys.length < 2; $("#stKeyAdd").disabled = ST.keys.length >= 8; $("#stKeyLoop").checked = !!ST.kLoop; }
    const counted = multiSel && !seq && !Moves.FIXED[ST.anim]; $("#stCountW").hidden = !counted; { const cap = Moves.CAPS[ST.anim] || 24, shown = Moves.count(ST.anim, ST.count); $("#stCount").min = Moves.MINS[ST.anim] || 2; $("#stCount").max = cap; $("#stCount").value = shown; $("#o-stCount").value = shown + " cartes"; }
    stUiO(multiSel, seq);
    $("#stColors").hidden = ST.back !== "custom"; $("#stC1").value = ST.c1; $("#stC2").value = ST.c2; $("#stDur").value = ST.dur; $("#o-stDur").value = crNum(ST.dur) + " s"; $("#stZoom").value = Math.round(ST.zoom * 100); $("#o-stZoom").value = Math.round(ST.zoom * 100) + " %"; $("#stCam").value = ST.cam; $("#o-stCam").value = (ST.cam > 0 ? "+" : "") + ST.cam + "°"; $("#stFxAmt").value = Math.round(ST.fxAmt * 100); $("#o-stFxAmt").value = Math.round(ST.fxAmt * 100) + " %";
    $("#stFlip").checked = !!ST.flip; $("#stLoop").checked = ST.loop; for (const [k] of ST_FX) { const el = $("#stfx-" + k); if (el) { el.checked = !!ST.fx[k]; if (k === "shadow") el.disabled = ST.floor === "none"; } }
    $("#stFloorNote").textContent = ST_FLOOR_M[ST.floor] ? ST_FLOOR_M[ST.floor][3] : { none: "Pas de sol : la carte flotte devant le décor, sans ombre ni reflet.", gloss: "Sol brillant : la carte s'y reflète.", matte: "Sol mat : une surface et une ombre, sans reflet." }[ST.floor];
    $("#stPlay").innerHTML = ICO(ST.playing ? "pause" : "play"); $("#stPlay").title = ST.playing ? "Mettre en pause (Espace)" : "Lire (Espace)"; $("#stPlay").setAttribute("aria-label", $("#stPlay").title);
    const ch = stChosen(), li = ST.cards.length ? ch[0] : project.cardIndex, c = project.cards[li] || curCard(); $("#stName").textContent = (c && c.name) || "Carte " + (li + 1); const [ew, eh] = ST_FMT[ST.fmt]; const n = ch.length;
    $("#stRotate").checked = !!ST.rotate; $("#stRotate").disabled = multiSel && !seq; stCardsUi();
    const trio = multiSel && !seq && stAnim(ST.anim)[4] === "trio"; $("#stMultiNote").hidden = !(trio || (counted && n < ST.count)); $("#stMultiNote").textContent = n < 2 ? "Une seule carte sur scène : elle est répétée. Choisis-en d'autres dans « Cartes sur scène », ou ajoute une carte." : trio ? (n < 3 ? "Deux cartes sur scène pour trois places : la première est reprise. " : "") + stPlaces() : `${n} cartes sur scène pour ${ST.count} places : elles sont reprises en boucle.`;
    $("#stRecNote").textContent = `Vidéo ${ew} × ${eh} px, ${crNum(ST.dur)} s à ${ST.fps} images par seconde, calculée image par image : elle est fluide même si l'aperçu ne l'est pas. L'image PNG reprend l'instant affiché.`;
  }
  /* every setting shown as it is. The ones that change nothing for the movement on stage are hidden, not left there to be tried in vain */
  /* who stands where when three cards are shown */
  function stPlaces() { const own = ST.cards.length > 0, [g, d] = ST.flip ? ["droite", "gauche"] : ["gauche", "droite"]; if (ST.anim === "evo3") return `Les cartes vont de la ${own ? "première choisie" : "carte affichée"} à la troisième, de ${g} à ${d}.`; return own ? `La première carte choisie est au milieu, la deuxième à ${g}, la troisième à ${d}.` : `La carte affichée est au milieu, les deux suivantes à ${g} puis à ${d}. L'onglet Cartes permet de les choisir.`; }
  const stFmt = (k, v) => { const u = ST_OPT[k][3]; return (ST_OPT[k][1] < 0 && v > 0 ? "+" : "") + crNum(v) + u; };
  function stUiO(multiSel, seq) {
    const o = ST.o, d = stDefaults(), mine = !multiSel || seq, hide = { amp: !(seq ? ST.seq.some(id => ST_AMP.has(id)) : ST_AMP.has(ST.anim)), flex: !mine, curl: !mine, mess: mine || !ST_MESS.has(ST.anim), gap: mine || !Moves.GAP[ST.anim], cmA: o.cm === "fixed" || o.cm === "orbit", mir: ST.floor === "none" || ST.floor === "felt" || ST.floor === "mat", shS: ST.floor === "none" || !ST.fx.shadow, pool: false };
    for (const el of $$("[data-sto]")) { const k = el.dataset.sto; if (document.activeElement !== el || el.type === "range") { if (el.type === "checkbox") el.checked = !!o[k]; else if (el.value !== String(o[k])) el.value = o[k]; } const out = $("#o-" + el.id); if (out && ST_OPT[k]) out.value = stFmt(k, o[k]); if (k in hide) (el.closest(".slider") || el.closest("label") || el).hidden = hide[k]; }
    $("#stFcW").hidden = !ST_FLOOR_M[ST.floor]; $("#stFc").hidden = !o.fcOn; $("#stLcW").hidden = !o.lcOn; $("#stTiBox").hidden = !ST.fx.title; $("#stTiCol").closest("label").hidden = !o.tiOwn;
    for (const b of $$("[data-strst]")) b.hidden = !stGroup(b.dataset.strst).some(k => o[k] !== d[k]) && !(b.dataset.strst === "fx" && Object.keys(ST.fxv).length);
    for (const b of $$("#stLights [data-light]")) { const l = ST_LIGHTS.find(x => x[0] === b.dataset.light)[2]; b.setAttribute("aria-pressed", String(ST_LIGHTK.every(k => o[k] === (l[k] === undefined ? d[k] : l[k]) || ((k === "lc1" || k === "lc2") && !o.lcOn)))); }
    for (const [k] of ST_FX) { const v = ST.fxv[k] === undefined ? 100 : ST.fxv[k], r = $("#stfv-" + k); if (!r) continue; const w = r.closest(".stfxv"); w.hidden = !ST.fx[k] || (k === "shadow" && ST.floor === "none"); if (r.value !== String(v)) r.value = v; w.firstElementChild.value = v + " %"; }
    const lk = $("#stLooks"), sig = ST.looks.map(l => l.name).join("|"); if (lk.dataset.sig !== sig) { lk.dataset.sig = sig; for (const b of lk.querySelectorAll(".is-mine")) b.remove(); ST.looks.forEach((l, i) => { const w = document.createElement("span"); w.className = "chip is-mine"; const b = document.createElement("button"), x = document.createElement("button"); b.type = x.type = "button"; b.textContent = l.name; b.title = "Appliquer « " + l.name + " »"; x.innerHTML = ICO("close", 1); x.title = "Supprimer « " + l.name + " »"; x.setAttribute("aria-label", x.title); b.addEventListener("click", () => { stLookPut(l.v); toast("Ambiance « " + l.name + " »"); }); x.addEventListener("click", () => { const gone = ST.looks.splice(i, 1)[0]; stLooksSave(); stUi(); toastUndo("Ambiance « " + gone.name + " » supprimée.", () => { ST.looks.splice(i, 0, gone); stLooksSave(); stUi(); }); }); w.append(b, x); lk.append(w); }); }
  }
  const ST_LIGHTK = ["lAz", "lEl", "lPow", "lWarm", "lFill", "lRim", "shS", "lcOn", "lc1", "lc2"];
  const stGroup = g => ({ move: ["rhythm", "dir", "hold", "amp", "flex", "curl", "mess", "gap"], cam: ["focal", "side", "roll", "cm", "cmA", "offx", "offy"], floor: ["pool", "mir", "shS", "fcOn", "fc"], light: [...ST_LIGHTK.filter(k => k !== "shS"), "lSwing"], fx: ["tiText", "tiSub", "tiPos", "tiFont", "tiOwn", "tiCol"] })[g] || [];
  const stLooksSave = () => { try { localStorage.setItem("layrys-studio-looks", JSON.stringify(ST.looks)); } catch (e) {} };
  /* the picker: one thumbnail per card of the series; a click puts the card on stage or takes it off, and the order of the clicks is the order on stage */
  function stCardsUi() {
    const box = $("#stCards"); if (!box || ui.page !== "studio") return; ST.cards = ST.cards.filter(id => project.cards.some(c => c.id === id));
    const sig = project.cards.map(c => c.id + c.name).join("|") + "#" + ST.cards.join(",") + "#" + project.cardIndex;
    if (sig !== ST.cardsSig) { ST.cardsSig = sig; box.textContent = "";
      project.cards.forEach((c, i) => { const rank = ST.cards.indexOf(c.id), b = document.createElement("button"); b.type = "button"; b.className = "stcard"; b.setAttribute("aria-pressed", String(rank >= 0)); const nm = c.name || "Carte " + (i + 1); b.title = nm + (rank >= 0 ? " · retirer de la scène" : " · mettre sur scène"); b.setAttribute("aria-label", b.title); thumbOn(b, c);
        if (rank >= 0) { const t = document.createElement("i"); t.textContent = rank + 1; b.append(t); } else if (!ST.cards.length && i === project.cardIndex) b.classList.add("is-lead");
        b.addEventListener("click", () => { const k = ST.cards.indexOf(c.id); if (k >= 0) ST.cards.splice(k, 1); else ST.cards.push(c.id); ST.lap = 0; stSave(); stUi(); }); box.append(b); }); }
    const k = ST.cards.length; $("#stCardsNote").textContent = k ? `${k} carte${k > 1 ? "s" : ""} choisie${k > 1 ? "s" : ""}. Les numéros donnent l'ordre d'apparition ; clique sur une carte pour l'ajouter ou la retirer.` : project.cards.length > 1 ? "Aucun choix : toute la série est utilisée, à partir de la carte affichée. Clique sur des cartes pour choisir lesquelles montrer, et dans quel ordre." : "Ta série n'a qu'une carte. Ajoute-en une pour varier ce qui est montré.";
    $("#stCardsAll").disabled = !k;
  }
  const ST_KF = [["stKyaw", "yaw", 1, "°"], ["stKpitch", "pitch", 1, "°"], ["stKroll", "roll", 1, "°"], ["stKx", "x", 100, " %"], ["stKy", "y", 100, " %"], ["stKz", "z", 100, " %"]];
  /* shows the selected pose on stage: the timeline jumps to it and stops */
  function stKeySeek() { const n = ST.keys.length, segs = n <= 1 ? 1 : ST.kLoop ? n : n - 1; ST.playing = false; ST.t = Math.min(1, ST.kSel / segs); }
  function stTime() { const el = $("#stSeek"); if (document.activeElement !== el || ST.playing) el.value = Math.round(ST.t * 1000); $("#stTime").value = crNum(ST.t * ST.dur) + " / " + crNum(ST.dur) + " s"; }
  /* ST.need: frames still owed after a change. Two faces are refreshed per frame, so a group of cards needs several frames to be up to date */
  function stWake(ms) { ST.wake = Math.max(ST.wake || 0, performance.now() + (ms || 400)); ST.need = 14; }
  function stFrame(now) {
    ST.raf = 0; if (ui.page !== "studio") return; const raw = now - ST.last, dt = Math.min(0.1, raw / 1000 || 0.016); ST.last = now;
    if (ST.rec && ST.rec.film) { ST.raf = requestAnimationFrame(stFrame); return; } /* the film draws its own pictures */ if (ST.rec && ST.prep) stPrep(false); if (ST.playing && !ST.prep) { ST.t += dt / ST.dur; if (ST.t >= 1) { if (ST.rec) { ST.t = 1; ST.playing = false; const done = ST.rec.done; setTimeout(done, 120); } else if (ST.loop) { ST.t -= Math.floor(ST.t); ST.lap++; } else { ST.t = 1; ST.playing = false; stUi(); } } }
    /* a paused animation is a still picture: it is drawn again only when something changed (a setting, the timeline, the size of the view, a card), and for a short
       moment after, so that pictures still loading settle. It used to be drawn at every frame, playing or not */
    if (ui.rev !== ST.rev) { ST.rev = ui.rev; stWake(400); }
    const low = ui.low && ST.playing && !ST.rec; if (low !== ST.lowOn) { ST.lowOn = low; stWake(200); }
    if (ST.playing !== ST.wasPlaying) { ST.wasPlaying = ST.playing; stWake(400); }
    if (ST.prep || ST.playing || ST.rec || now < (ST.wake || 0) || ST.need > 0 || ST.t !== ST.tDrawn) {
      if (!ST.playing) ST.need = Math.max(0, (ST.need || 0) - 1); ST.clock += dt; if (ST.playing && !ST.rec && !ST.prep) perfFeed(raw);
      try { if (stDraw(ST.t, ST.prep) !== false && ST.prep) stPrep(false); } catch (e) { if (ST.prep) stPrep(false); if (!ST.err) { ST.err = true; console.error(e); toast("Le Studio n'a pas pu s'afficher : " + (e && e.message || e)); } }
      ST.tDrawn = ST.t; stTime();
    }
    ST.raf = requestAnimationFrame(stFrame);
  }
  /* one family of settings at a time: the recording buttons stay at the foot of the panel */
  function stTab(k) { for (const b of $$("#stTabs [data-sttab]")) { const on = b.dataset.sttab === k; b.setAttribute("aria-selected", String(on)); b.setAttribute("aria-pressed", String(on)); b.tabIndex = on ? 0 : -1; } for (const p of $$("#stFlow [data-stpane]")) p.hidden = p.dataset.stpane !== k; $("#stFlow").scrollTop = 0; }
  for (const b of $$("#stTabs [data-sttab]")) b.addEventListener("click", () => stTab(b.dataset.sttab));
  $("#stTabs").addEventListener("keydown", e => { const t = [...$$("#stTabs [data-sttab]")], i = t.indexOf(document.activeElement); if (i < 0 || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return; e.preventDefault(); const n = t[(i + (e.key === "ArrowRight" ? 1 : t.length - 1)) % t.length]; stTab(n.dataset.sttab); n.focus(); });
  function studioEnter() {
    let g = null; try { g = stInit(); } catch (e) { console.error(e); } $("#stNoGl").hidden = !!g; if (!g) return;
    ST.err = false; g.faces.clear(); g.title.key = ""; stUi(); ST.last = performance.now(); ST.tDrawn = -1; stWake(2500); stPrep(true); if (!ST.raf) ST.raf = requestAnimationFrame(stFrame);
  }
  function studioLeave() { if (ST.rec && ST.rec.film) ST.rec.stop = true; else if (ST.rec) ST.rec.done(); if (ST.raf) cancelAnimationFrame(ST.raf); ST.raf = 0; ui.dirty = true; }
  const stBusy = on => { $("#stSide").classList.toggle("is-busy", on); $("#stRecBar").hidden = !on; $("#stRecBar").value = 0; $("#stRecT").textContent = on ? "Arrêter" : "Créer la vidéo"; $("#stShot").disabled = on; };
  /* the film of the movement, picture by picture at its exact rate; the same button stops it */
  async function studioRecord() {
    const g = ST.g; if (!g) return; if (ST.rec) { ST.rec.stop = true; if (!ST.rec.film) ST.rec.done(); return; }
    const [w, h] = ST_FMT[ST.fmt], fps = ST.fps, count = Math.round(ST.dur * fps), keep = [ST.t, ST.playing, ST.lap, ST.clock], me = ST.rec = { film: true, stop: false }; let out;
    stBusy(true); ST.lap = 0; ST.clock = 0; ST.playing = true; ST.pre = null; let shown = -1;
    try {
      for (let i = 0; i < 400 && !me.stop && stDraw(0, true) === false; i++) await new Promise(r => setTimeout(r, 8));
      out = await Video.make({ canvas: g.cvs, w, h, fps, count, step: v => { const p = Math.round(v * 100); if (p !== shown) { shown = p; $("#stRecBar").value = v; $("#stRecNote").textContent = `Vidéo en préparation : ${p} %. Reste sur cette page jusqu'à la fin.`; } return !me.stop && ui.page === "studio"; },
        draw: i => { ST.t = i / (ST.loop ? count : Math.max(1, count - 1)); ST.clock = i / fps; stDraw(ST.t); } });
    } finally { ST.rec = null; stBusy(false); [ST.t, ST.playing, ST.lap, ST.clock] = keep; ST.tDrawn = -1; stUi(); stWake(600); }
    if (out === null) { toast("Vidéo arrêtée"); return; } if (out === undefined) return studioLive();
    await saveFile(stFile(out.ext), out.blob); toast("Vidéo prête");
  }
  const stFile = ext => `layris-studio-${slugify(curCard().name || "carte")}-${ST.seqOn && ST.seq.length ? "enchainement" : ST.anim}.${ext}`;
  /* for browsers that cannot make a film picture by picture: the screen is recorded as it plays */
  async function studioLive() {
    const g = ST.g; if (!g || ST.rec) return; if (typeof MediaRecorder === "undefined" || !g.cvs.captureStream) { toast("L'enregistrement vidéo n'est pas disponible dans ce navigateur"); return; }
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }); if (!mime) { toast("Aucun format vidéo pris en charge par ce navigateur"); return; }
    let finish; const ended = new Promise(res => { finish = res; }); ST.rec = { done: finish }; ST.t = 0; ST.lap = 0; ST.playing = true; stBusy(true); stUi(); stDraw(0);
    const stream = g.cvs.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10000000 }), chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); }; const stopped = new Promise(res => { rec.onstop = res; });
    rec.start(200); toast(`Enregistrement de la vidéo… ${crNum(ST.dur)} secondes`);
    try { await ended; rec.stop(); await stopped; } finally { for (const tr of stream.getTracks()) tr.stop(); ST.rec = null; stBusy(false); ST.t = 0; ST.playing = true; stUi(); }
    const blob = new Blob(chunks, { type: mime.split(";")[0] }); if (!blob.size) { toast("La vidéo n'a pas pu être enregistrée"); return; }
    await saveFile(stFile(mime.includes("mp4") ? "mp4" : "webm"), blob); toast("Vidéo prête");
  }
  async function studioShot() { const g = ST.g; if (!g) return; let blob = null; ST.still = true; try { for (let i = 0; i < 4; i++) stDraw(ST.t); blob = await toBlob(g.cvs); } finally { ST.still = false; stWake(500); } if (blob) { await saveFile(`layris-studio-${slugify(curCard().name || "carte")}.png`, blob); toast("Image enregistrée"); } }
  /* a sequence lasts three quarters of the sum of its movements, between 3 and 16 seconds */
  function stSeqDur() { return Math.min(16, Math.max(3, Math.round(ST.seq.reduce((s, id) => s + stAnim(id)[3], 0) * 0.75 * 2) / 2)); }
  { const cats = $("#stCats"); for (const [id, label] of ST_CATS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.cat = id; b.textContent = label; b.addEventListener("click", () => { ST.cat = id; stUi(); }); cats.append(b); }
    const an = $("#stAnims"); for (const [id, label, sub, dur] of ST_ANIMS) { const b = document.createElement("button"); b.type = "button"; b.className = "sttile"; b.dataset.anim = id; b.innerHTML = "<b></b><span></span>"; b.children[0].textContent = label; b.children[1].textContent = sub;
      b.addEventListener("click", () => { const seqAdd = ST.seqOn; if (ST.seqOn) { if (stMulti(id)) return; if (ST.seq.length >= 6) { toast("Six mouvements au plus dans un enchaînement"); return; } ST.seq.push(id); ST.dur = stSeqDur(); } else { ST.anim = id; ST.dur = dur; if (stAnim(id)[4] === "deck") { if (ST.count < 12) ST.count = 20; if (ST.floor === "none") ST.floor = "mat"; } else if (stAnim(id)[4] === "multi" && ST.count > 9) ST.count = 5; if (ST_TABLE.has(id) && ST.floor === "none") ST.floor = "matte"; } ST.t = 0; ST.playing = true; stSave(); stUi(); if (!seqAdd) stPrep(true); }); an.append(b); }
    const bk = $("#stBacks"); for (const [id, label, c1, c2] of ST_BACKS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.back = id; const sw = document.createElement("i"); sw.className = "stsw"; sw.style.background = c1 ? `radial-gradient(circle at 50% 35%, ${c1}, ${c2})` : id === "auto" ? "conic-gradient(#e2590a, #e8b44a, #2a6fd6, #9b3fd0, #e2590a)" : "linear-gradient(135deg, #888, #222)"; b.append(sw, document.createTextNode(label)); b.addEventListener("click", () => { ST.back = id; stSave(); stUi(); }); bk.append(b); }
    const fl = $("#stFloor"); for (const [id, label] of ST_FLOORS) { const b = document.createElement("button"); b.type = "button"; b.dataset.floor = id; b.className = "chip"; if (ST_FLOOR_M[id] && ST_FLOOR_M[id][0]) { const sw = document.createElement("i"); sw.className = "stsw"; sw.style.background = "rgb(" + ST_FLOOR_M[id][0].map(v => Math.round(v * 255)).join() + ")"; b.append(sw, document.createTextNode(label)); } else b.textContent = label; b.addEventListener("click", () => { ST.floor = id; stSave(); stUi(); }); fl.append(b); }
    /* one line per effect; its strength shows under it once it is on */
    const fxb = $("#stFx"); for (const [k, label] of ST_FX) { const box = document.createElement("div"); box.className = "stfxi"; const l = document.createElement("label"); l.className = "check"; const i = document.createElement("input"); i.type = "checkbox"; i.id = "stfx-" + k; i.addEventListener("change", () => { ST.fx[k] = i.checked; stSave(); stUi(); }); l.append(i, document.createTextNode(" " + label)); box.append(l);
      if (k !== "sweep") { const w = document.createElement("div"); w.className = "stfxv"; w.hidden = true; const ou = document.createElement("output"), r = document.createElement("input"); r.type = "range"; r.id = "stfv-" + k; r.min = 20; r.max = 200; r.step = 5; r.value = 100; r.setAttribute("aria-label", (k === "title" ? "Taille : " : "Intensité : ") + label); r.addEventListener("input", () => { const v = +r.value; if (v === 100) delete ST.fxv[k]; else ST.fxv[k] = v; stSave(); stUi(); }); w.append(ou, r); box.append(w); } fxb.append(box); }
    /* the settings of ST.o, all wired the same way */
    for (const el of $$("[data-sto]")) { const k = el.dataset.sto; if (el.tagName === "SELECT") for (const [v, t] of ST_SEL[k]) el.add(new Option(t, v)); el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", () => { stSetO(ST.o, { [k]: el.type === "checkbox" ? el.checked : el.value }); stSave(); stUi(); if (k === "cm" || k === "rhythm" || k === "dir") { if (!ST.playing && !ST.rec) { ST.playing = true; stUi(); } } }); }
    for (const b of $$("[data-strst]")) b.addEventListener("click", () => { const d = stDefaults(); for (const k of stGroup(b.dataset.strst)) ST.o[k] = d[k]; if (b.dataset.strst === "fx") ST.fxv = {}; stSave(); stUi(); });
    { const ll = $("#stLights"); for (const [id, label] of ST_LIGHTS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.light = id; b.textContent = label; b.addEventListener("click", () => { const d = stDefaults(), v = {}; for (const k of ST_LIGHTK) v[k] = d[k]; stSetO(ST.o, Object.assign(v, ST_LIGHTS.find(x => x[0] === id)[2])); stSave(); stUi(); }); ll.append(b); }
      const lk = $("#stLooks"); for (const [name, set, o, on] of ST_LOOKS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = name; b.addEventListener("click", () => { const fx = { shadow: true }; for (const k of on) fx[k] = true; stLookPut({ ...set, o, fx }); }); lk.append(b); }
      const keep = () => { const f = $("#stLookName"), name = f.value.trim().slice(0, 28) || "Mon ambiance " + (ST.looks.length + 1), at = ST.looks.findIndex(l => l.name === name); if (at < 0 && ST.looks.length >= 12) { toast("Douze ambiances au plus : supprime-en une d'abord"); return; } if (at < 0) ST.looks.push({ name, v: stLookNow() }); else ST.looks[at].v = stLookNow(); f.value = ""; stLooksSave(); stUi(); toast(at < 0 ? "Ambiance « " + name + " » enregistrée" : "Ambiance « " + name + " » mise à jour"); };
      $("#stLookSave").addEventListener("click", keep); $("#stLookName").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); keep(); } }); }
    for (const b of $$("#stFps [data-fps]")) b.addEventListener("click", () => { ST.fps = +b.dataset.fps; stSave(); stUi(); });
    for (const b of $$("#stFormat [data-fmt]")) b.addEventListener("click", () => { ST.fmt = b.dataset.fmt; stSave(); stUi(); });
    $("#stC1").addEventListener("input", e => { ST.c1 = e.target.value; stSave(); }); $("#stC2").addEventListener("input", e => { ST.c2 = e.target.value; stSave(); });
    $("#stDur").addEventListener("input", e => { ST.dur = +e.target.value; stSave(); stUi(); }); $("#stZoom").addEventListener("input", e => { ST.zoom = e.target.value / 100; stSave(); stUi(); }); $("#stCam").addEventListener("input", e => { ST.cam = +e.target.value; stSave(); stUi(); }); $("#stFxAmt").addEventListener("input", e => { ST.fxAmt = e.target.value / 100; stSave(); stUi(); });
    $("#stCount").addEventListener("input", e => { ST.count = Math.max(2, Math.min(24, +e.target.value)); stSave(); stUi(); });
    $("#stFlip").addEventListener("change", e => { ST.flip = e.target.checked; stSave(); stUi(); }); $("#stLoop").addEventListener("change", e => { ST.loop = e.target.checked; stSave(); });
    $("#stSeqOn").addEventListener("change", e => { ST.seqOn = e.target.checked; if (ST.seqOn && !ST.seq.length && !stMulti(ST.anim)) ST.seq = [ST.anim]; if (ST.seqOn && ST.seq.length) ST.dur = stSeqDur(); else ST.dur = stAnim(ST.anim)[3]; if (ST.seqOn && ["trio", "multi", "deck"].includes(ST.cat)) ST.cat = "all"; ST.t = 0; ST.playing = true; stSave(); stUi(); });
    $("#stSeqClear").addEventListener("click", () => { ST.seq = []; ST.t = 0; stSave(); stUi(); });
    $("#stRandom").addEventListener("click", () => { const pick = arr => arr[Math.floor(Math.random() * arr.length)]; ST.seqOn = false; const an2 = pick(ST_ANIMS); ST.anim = an2[0]; ST.dur = an2[3]; ST.back = pick(ST_BACKS.filter(x => x[0] !== "custom"))[0]; ST.flip = Math.random() < 0.5; ST.floor = an2[4] === "deck" || ST_TABLE.has(ST.anim) ? pick(["mat", "matte", "gloss", "felt", "wood", "marble"]) : pick(["gloss", "gloss", "matte", "mat", "wood", "marble", "slate", "none"]); if (an2[4] === "deck" && ST.count < 12) ST.count = 20;
      for (const [k] of ST_FX) ST.fx[k] = Math.random() < 0.3; ST.fx.shadow = true; ST.fx.vignette = true; for (const k of ["title", "bars", "frame"]) ST.fx[k] = false; ST.fxv = {};
      { const d = stDefaults(), v = {}; for (const k of [...ST_LIGHTK, "cm", "cmA", "side", "roll", "focal", "rhythm", "dir"]) v[k] = d[k]; Object.assign(v, pick([ST_LIGHTS[0], ...ST_LIGHTS])[2]); if (!["orbit", "dolly"].includes(ST.anim)) v.cm = pick(["fixed", "fixed", "arc", "push", "hand", "breath"]); if (Math.random() < 0.3) v.focal = pick([35, 70, 85]); stSetO(ST.o, v); } ST.t = 0; ST.playing = true; ST.cat = "all"; stSave(); stUi(); toast(an2[1] + " · " + ST_BACKS.find(x => x[0] === ST.back)[1]); });
    $("#stPlay").addEventListener("click", () => { if (ST.rec) return; if (!ST.playing && ST.t >= 1) ST.t = 0; ST.playing = !ST.playing; stUi(); });
    $("#stSeek").addEventListener("input", e => { if (ST.rec) return; ST.playing = false; ST.t = e.target.value / 1000; stUi(); });
    const step = dir => { const n = project.cards.length; if (n > 1) { const from = ST.cards.length ? stChosen()[0] : project.cardIndex; ST.cards = []; setCard((from + dir + n) % n); ST.autoKey = null; ST.lap = 0; stSave(); stUi(); } };
    for (const [id, f, mul] of ST_KF) $("#" + id).addEventListener("input", e => { const k = ST.keys[ST.kSel]; if (!k) return; k[f] = +e.target.value / mul; stKeySeek(); stSave(); stUi(); });
    $("#stKeyAdd").addEventListener("click", () => { if (ST.keys.length >= 8) return; const k = ST.keys[ST.kSel] || { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0 }; ST.keys.splice(ST.kSel + 1, 0, { ...k, yaw: Math.max(-360, Math.min(360, k.yaw + 30)) }); ST.kSel++; stKeySeek(); stSave(); stUi(); });
    $("#stKeyDel").addEventListener("click", () => { if (ST.keys.length < 2) return; ST.keys.splice(ST.kSel, 1); ST.kSel = Math.max(0, ST.kSel - 1); stKeySeek(); stSave(); stUi(); });
    $("#stKeyLoop").addEventListener("change", e => { ST.kLoop = e.target.checked; stSave(); stUi(); });
    /* the selected pose is also set by hand on the preview: drag turns the card, Shift + drag moves it, the wheel brings it closer */
    { const el = $("#stCanvas"); let kd = null; const live = () => ST.anim === "custom" && !ST.seqOn && !ST.rec && ST.keys[ST.kSel], cl = (v, a2, b2) => Math.max(a2, Math.min(b2, v));
      el.addEventListener("pointerdown", e => { const k = live(); if (!k || e.button !== 0) return; kd = { x: e.clientX, y: e.clientY, k: { ...k }, shift: e.shiftKey }; try { el.setPointerCapture(e.pointerId); } catch (err) {} stKeySeek(); stUi(); e.preventDefault(); });
      el.addEventListener("pointermove", e => { const k = live(); if (!kd || !k) return; const dx = e.clientX - kd.x, dy = e.clientY - kd.y, hgt = Math.max(100, el.clientHeight); if (kd.shift) { k.x = cl(kd.k.x + dx / hgt * 1.7, -1.5, 1.5); k.y = cl(kd.k.y - dy / hgt * 1.7, -1.5, 1.5); } else { k.yaw = cl(Math.round(kd.k.yaw + dx * 0.5), -360, 360); k.pitch = cl(Math.round(kd.k.pitch + dy * 0.4), -80, 80); } stUi(); });
      const end = () => { if (kd) { kd = null; stSave(); } }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
      el.addEventListener("wheel", e => { const k = live(); if (!k) return; e.preventDefault(); k.z = cl(k.z + (e.deltaY < 0 ? 0.05 : -0.05), -1.5, 1.2); stKeySeek(); stSave(); stUi(); }, { passive: false }); }
    $("#stRotate").addEventListener("change", e => { ST.rotate = e.target.checked; ST.lap = 0; stSave(); stUi(); });
    $("#stCardsAll").addEventListener("click", () => { ST.cards = []; ST.lap = 0; stSave(); stUi(); });
    $("#stCardsNew").addEventListener("click", () => { newCard(); ST.cardsSig = ""; setTimeout(() => { ST.cardsSig = ""; stUi(); }, 2200); stUi(); }); $("#stPrev").addEventListener("click", () => step(-1)); $("#stNext").addEventListener("click", () => step(1));
    $("#stRec").addEventListener("click", () => studioRecord().catch(e => { console.error(e); ST.rec = null; stBusy(false); toast("Vidéo impossible : " + (e && e.message || e)); })); $("#stShot").addEventListener("click", () => studioShot());
    { const wake = e => { if (ui.page !== "studio") return; if (e.type === "pointermove" && !e.buttons) return; const n = e.target && e.target.closest ? e.target : null; if (n && (n.closest("#stTabs, .rail, .top") || (e.type === "wheel" && !n.closest("#stPanel")))) return; /* changing tab or scrolling the settings changes nothing on the scene */ stWake(500); };
      for (const ev of ["pointerdown", "pointermove", "pointerup", "wheel", "keydown", "keyup", "input", "change", "click"]) document.addEventListener(ev, wake, { capture: true, passive: true });
      window.addEventListener("resize", () => stWake(600)); document.addEventListener("fullscreenchange", () => stWake(900)); document.addEventListener("visibilitychange", () => stWake(600));
      if (window.ResizeObserver) new ResizeObserver(() => stWake(500)).observe($("#stView")); }
    document.addEventListener("keydown", e => { if (ui.page !== "studio" || e.key !== " " || /input|textarea|select|button/i.test((document.activeElement && document.activeElement.tagName) || "")) return; e.preventDefault(); $("#stPlay").click(); });
    if (window.Layrys) { window.Layrys.studio = ST; window.Layrys.studioDraw = stDraw; window.Layrys.studioUi = stUi; }
  }
