  /* ================= Undo on the pages that do not work on the card itself: printing, mock-ups, Studio, series =================
     Each page has its own steps: read() gives the present state, put() brings one back, name() says what separates two of them. The rest is in app.js (undoStep, undoMark, undoOpen). */
  {
    const J = JSON.stringify, ne = (a, b, k) => J(a[k]) !== J(b[k]);
    /* long texts (imported labels, pictures) are named, not copied at every step */
    const LONG = new Map(), LONGK = new Map();
    const pack = o => J(o, (k, v) => { if (typeof v !== "string" || v.length < 400) return v; let n = LONGK.get(v); if (!n) { n = "\u0001" + LONGK.size; LONGK.set(v, n); LONG.set(n, v); } return n; });
    const open = s => JSON.parse(s, (k, v) => typeof v === "string" && v[0] === "\u0001" ? LONG.get(v) : v);
    const refill = (to, from) => { for (const k of Object.keys(to)) if (!(k in from)) delete to[k]; Object.assign(to, from); };
    const page = (id, read, put, name) => { UNDO[id] = { stack: [], idx: -1, read: () => pack(read()), key: s => s, put: s => put(open(s)), name: (a, b) => name(open(a), open(b)) }; };

    const pics = () => allDocs().flatMap(d => d.layers).filter(l => l.kind === "image");
    page("plans", () => { const { core, ...print } = project.print; return { print, pack: project.pack, dieline: project.dieline, impose: project.impose, geo: pics().map(l => [l.id, l.x, l.y, l.scale]) }; }, o => {
      Object.assign(project.print, { off: [], ...o.print }); refill(project.pack, o.pack); refill(project.dieline, o.dieline); refill(project.impose, o.impose); const at = new Map(o.geo.map(g => [g[0], g])); for (const l of pics()) { const g = at.get(l.id); if (g) [, l.x, l.y, l.scale] = g; } coverGeo = null; coverKeep();
      $("#bleed").value = project.print.bleed; $("#safe").value = project.print.safe; $("#dpi").value = project.print.dpi; packSync(); renderDielineOpts(); renderDieline(); renderPreflight(); renderPrintPanel(); invalidateThumbs(); resize(); ui.dirty = true;
    }, (a, b) => a.print.bleed !== b.print.bleed ? "fond perdu" : ne(a.print, b.print, "off") ? "fichiers cochés" : ne(a, b, "print") ? "réglages d'impression" : ne(a, b, "dieline") ? "plan affiché" : ne(a, b, "pack") ? "booster et display" : "");

    page("maquettes", () => ({ mock: project.mock, pack: project.pack }), o => {
      const other = o.mock.product !== project.mock.product; refill(project.mock, o.mock); refill(project.pack, o.pack); packSync(); MK.slotSel = 0; MK.texReady.clear(); MK.texDirty = true; MK.dirty = true; mkMoUi(); mkAnimInit(other); mockBuild(other);
    }, (a, b) => ne(a.mock, b.mock, "product") ? "choix de la maquette" : ne(a.mock, b.mock, "light") ? "lumière de la maquette" : ne(a.mock, b.mock, "assign") ? "cartes de la maquette" : ne(a.mock, b.mock, "motion") || ne(a.mock, b.mock, "moSpeed") || ne(a.mock, b.mock, "moAmp") ? "mouvement de la maquette" : "réglage de la maquette");

    page("studio", () => stState(), o => { const other = o.anim !== ST.anim; Object.assign(ST, o); if (other) ST.t = 0; stSave(); stUi(); stWake(600); },
      (a, b) => ne(a, b, "anim") || ne(a, b, "seq") || ne(a, b, "seqOn") ? "mouvement" : ne(a, b, "back") || ne(a, b, "floor") || ne(a, b, "c1") || ne(a, b, "c2") ? "décor" : ne(a, b, "fx") || ne(a, b, "fxv") || ne(a, b, "fxAmt") ? "effets" : ne(a, b, "cards") || ne(a, b, "count") ? "cartes sur scène" : ne(a, b, "fmt") ? "format de la vidéo" : "réglage du Studio");

    /* the series keeps the cards themselves: a card taken away comes back as it was */
    const finish = c => c.front.layers.concat(c.back.layers).filter(l => l.kind === "image").map(l => ({ id: l.id, fx: { ...l.fx }, presetId: l.presetId, picks: l.picks, pickTol: l.pickTol, win: l.win, opacity: l.opacity, blend: l.blend }));
    UNDO.serie = {
      stack: [], idx: -1, key: s => s.key,
      read() { const v = { title: project.title, impose: { ...project.impose }, cards: project.cards.map(c => ({ id: c.id, name: c.name, rarity: c.rarity || "", qty: cardQty(c), notes: c.notes || "", fin: finish(c) })) }; return { v, key: J(v), refs: project.cards.slice() }; },
      put(s) {
        const cur = curCard(); project.title = s.v.title; Object.assign(project.impose, s.v.impose);
        project.cards = s.v.cards.map((m, i) => { const c = s.refs[i]; Object.assign(c, { name: m.name, rarity: m.rarity, qty: m.qty, notes: m.notes }); const by = new Map(m.fin.map(f => [f.id, f])); let moved = false;
          for (const l of c.front.layers.concat(c.back.layers)) { const f = by.get(l.id); if (!f || J(finish({ front: { layers: [l] }, back: { layers: [] } })[0]) === J(f)) continue; const blur = l.fx.blur; Object.assign(l, { ...f, fx: { ...f.fx }, picks: f.picks.map(p => [...p]), win: [...f.win] }); if (l.src && blur !== l.fx.blur) { l.analysis = analysisFor(l.src, l.fx.blur, l.lite); l.version++; } moved = true; }
          if (moved) stale(c); return c; });
        $("#serieTitle").value = project.title; $("#impSheet").value = project.impose.sheet; $("#impWhat").value = project.impose.what; $("#impCopies").value = project.impose.copies; $("#impBack").checked = !!project.impose.back;
        regenTokens(); setCard(Math.max(0, project.cards.indexOf(cur))); renderSeries(true);
      },
      name(a, b) {
        const A = a.v.cards, B = b.v.cards; if (A.length !== B.length) return Math.abs(A.length - B.length) > 1 ? "cartes de la série" : "carte de la série"; if (A.some((c, i) => c.id !== B[i].id)) return "ordre des cartes";
        const d = k => A.some((c, i) => J(c[k]) !== J(B[i][k])); return d("name") ? "nom de la carte" : d("rarity") ? "rareté" : d("qty") ? "exemplaires" : d("fin") ? "finitions" : d("notes") ? "notes" : a.v.title !== b.v.title ? "titre de la série" : "planche d'imposition";
      },
    };
    updateUndo();
  }
