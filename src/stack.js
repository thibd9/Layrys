  /* ---- v67: the layers of the card, one explicit list at the top of the Finitions panel.
     Each row says what the layer is (illustration, finition, texte, cadre…), shows it (a finish layer shows its zone tinted on the picture),
     names its finish and zone, and tells which printer file it feeds. The selected row carries its actions. ---- */
  const stackThumbs = new Map();
  const PROC_NAME = { varnish: "vernis", foil: "dorure", holo: "holo", emboss: "relief", ink: "encre spéciale" };
  const layerHasFx = l => !!PRESET_BY_ID[l.presetId] && l.presetId !== "i-none";
  /* what a layer is, in one word, with its icon */
  function layerKind(l) {
    if (l.kind === "image") return l.fx.clip ? ["Finition", "swatch"] : ["Illustration", "image"];
    return { text: ["Texte", "type"], frame: ["Cadre", "frame"], bg: ["Fond", "palette"], badge: ["Badge", "sparkle"], back: ["Dos", "flip"] }[l.kind] || ["Calque", "layers"];
  }
  /* the printer files a layer feeds: the four-colour visual, and one mask per process */
  function layerPrint(l) {
    if (!l.visible || !l.src) return []; const out = []; if (!l.fx.clip) out.push(["art", "Visuel quadri"]);
    if (layerHasFx(l)) { const pr = processOf(l); if (pr !== "none") out.push([pr, "Masque " + PROC_NAME[pr]]); }
    if (l.fx.accent) { const ap = ACCENT_PROCESS(l.fx.accentType); if (ap !== "none" && !out.some(o => o[0] === ap)) out.push([ap, "Masque " + PROC_NAME[ap]]); }
    return out;
  }
  /* the printer layers of a face: the visual, then one mask per process. preview(px, bl) renders one of them (a canvas; bl = bleed in mm, the bleed of the project when left out) */
  function printLayers(doc) {
    const d = fmtDims(), bleed = project.print.bleed, face = doc.id === "back" ? "verso" : "recto", vis = doc.layers.filter(l => l.visible && l.src), out = []; if (!vis.length) return out;
    const B = bl => bl == null ? bleed : bl, dpiFor = (px, bl) => (px || 240) / ((d.w + 2 * B(bl)) / MM_PER_IN);
    out.push({ key: "art", kind: "visuel", process: "cmjn", name: "Visuel quadri", file: face + "_visuel", face, layers: vis.filter(l => !l.fx.clip).map(l => l.id), preview: (px, bl) => artworkCanvas(doc, d.w, d.h, B(bl), dpiFor(px, bl)) });
    for (const pr of procsOf(doc)) out.push({ key: "mask:" + pr, kind: "masque", process: pr, name: "Masque " + PROC_NAME[pr], file: face + "_masque_" + PROC_LABEL[pr], face, layers: vis.filter(l => layerPrint(l).some(o => o[0] === pr)).map(l => l.id), preview: (px, bl) => processMaskCanvas(doc, pr, d.w, d.h, B(bl), dpiFor(px, bl)) });
    return out;
  }
  /* a finish layer (fx.clip) lies on the illustration under it. It has no placement of its own: it takes the picture, the framing and the corrections of that illustration */
  const isFinish = l => !!(l.kind === "image" && l.fx && l.fx.clip), isArt = l => !!(l.kind === "image" && l.src && !(l.fx && l.fx.clip));
  function finishBase(doc, c) { const i = doc.layers.indexOf(c); for (let j = i - 1; j >= 0; j--) if (isArt(doc.layers[j])) return doc.layers[j]; return doc.layers.find(isArt) || null; }
  function clipFollow(doc) {
    if (!doc || !doc.layers) return false; let ch = false;
    for (const c of doc.layers) { if (!isFinish(c)) continue; const b = finishBase(doc, c); if (!b) continue;
      if (c.src !== b.src) { c.src = b.src; c.w = b.w; c.h = b.h; c.analysis = b.analysis; c.depthImg = b.depthImg; c.assetId = null; c.version = (c.version || 0) + 1; ch = true; }
      for (const k of ["x", "y", "scale", "rot", "w", "h"]) if (c[k] !== b[k]) { c[k] = b[k]; ch = true; }
      if (b.adj) { if (!c.adj) c.adj = {}; for (const k in b.adj) if (c.adj[k] !== b.adj[k]) { c.adj[k] = b.adj[k]; ch = true; } } }
    return ch;
  }
  /* an order is sound when every finish has an illustration under it */
  function orderOk(layers) { let art = false; for (const l of layers) { if (isArt(l)) art = true; else if (isFinish(l) && !art && layers.some(isArt)) return false; } return true; }
  function stackThumb(l) {
    if (!T || !l.src) return "";
    const ca = aspect(), fxOn = layerHasFx(l), key = [l.id, l.version, l.maskVersion, fxOn, l.fx.mask, l.fx.maskInvert, l.fx.maskThr, l.fx.maskSoft, l.fx.maskGrow, l.fx.maskEdge, l.fx.maskShift, l.fx.pattern, l.fx.scale, l.fx.angle, l.win, l.pickTol, JSON.stringify(l.picks), l.x, l.y, l.scale, l.rot, ca, l.adj ? Object.values(l.adj).join("/") : ""].join("|");
    const hit = stackThumbs.get(l.id); if (hit && hit.key === key) return hit.url;
    const last = hit ? hit.url : ""; if (hit && hit.ask === key) return last; if (hit) hit.ask = key; else stackThumbs.set(l.id, { key: "", ask: key, url: "" });
    const temp = { ...l, opacity: 1, blend: "normal", visible: true, fx: { ...l.fx, accent: 0 } }, zone = fxOn && l.fx.mask !== 0;
    miniAsk({ key: "layer:" + l.id, first: true, w: Math.round(46 * Math.min(2, window.devicePixelRatio || 1)), a: ca, o: { pointer: [0.5, 0.5], view: zone ? 3 : 1, viewAll: true, clearColor: [0.09, 0.094, 0.11], noCoat: true }, doc: () => curDoc().layers.some(q => q.id === l.id) ? (temp.analysis = l.analysis, { stock: "#17181c", layers: [temp], coat: 0 }) : (stackThumbs.delete(l.id), null),
      done: url => { stackThumbs.set(l.id, { key, url }); const el = document.querySelector(`#stackList [data-id="${l.id}"] .stack__th`); if (el) el.style.backgroundImage = `url(${url})`; } });
    return last;
  }
  const stackSub = l => { const p = PRESET_BY_ID[l.presetId]; return layerHasFx(l) ? p.label + " · " + (MASK_LABEL[l.fx.mask] || "toute la carte") + (l.fx.maskInvert ? ", inversé" : "") : (l.fx.clip ? "Choisis sa finition ci-dessous" : "Sans finition"); };
  function stackFiles(l) { const f = layerPrint(l); return l.visible ? (f.length ? "Imprimeur : " + f.map(o => o[1]).join(" + ") : "Rien à imprimer pour l'instant") : "Masqué : absent des fichiers d'impression"; }
  let stackDrag = null;
  function stackRender() {
    const list = $("#stackList"); if (!list) return; const doc = curDoc(); list.textContent = ""; $("#stackDoc").textContent = doc.id === "back" ? "au verso" : "au recto";
    if (!doc.layers.length) { const p = document.createElement("p"); p.className = "note"; p.textContent = "Aucun calque : choisis d'abord une illustration dans la page Illustration."; list.append(p); stackPrintSum(doc); return; }
    const mk = (ico, title, fn, off) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = ICO(ico, 1); b.title = title; b.setAttribute("aria-label", title); b.disabled = !!off; b.addEventListener("click", e => { e.stopPropagation(); fn(); }); return b; };
    const rows = [...doc.layers].reverse();
    rows.forEach((l, ri) => {
      const on = l.id === ui.selId && ui.selDoc === doc.id, i = doc.layers.indexOf(l), [kw, kico] = layerKind(l);
      const row = document.createElement("div"); row.className = "stack__row" + (l.fx.clip ? " is-sub" : "") + (l.visible ? "" : " off"); row.setAttribute("role", "option"); row.tabIndex = 0; row.dataset.id = l.id; row.draggable = true; row.setAttribute("aria-selected", String(on));
      const th = document.createElement("button"); th.type = "button"; th.className = "stack__th"; th.title = layerHasFx(l) ? "Voir la zone de ce calque sur la carte" : "Voir ce calque"; th.setAttribute("aria-label", th.title + " : " + l.name); let url = ""; try { url = stackThumb(l); } catch (e) {} if (url) th.style.backgroundImage = `url(${url})`;
      th.addEventListener("click", e => { e.stopPropagation(); const same = sel() === l && ui.view === 3; selectLayer(doc.id, l.id); const b = document.querySelector(`[data-view="${same || !layerHasFx(l) ? 0 : 3}"]`); if (b) b.click(); });
      const meta = document.createElement("div"); meta.className = "stack__meta";
      const top = document.createElement("div"); top.className = "stack__top"; const kd = document.createElement("span"); kd.className = "stack__kind k-" + kico; kd.innerHTML = ICO(kico, 1) + "<span></span>"; kd.lastChild.textContent = kw; const b = document.createElement("b"); b.textContent = l.name; top.append(kd, b);
      const s = document.createElement("span"); s.className = "stack__fx"; s.textContent = stackSub(l); const pf = document.createElement("span"); pf.className = "stack__pf"; pf.textContent = stackFiles(l); meta.append(top, s, pf);
      const eye = mk(l.visible ? "eye" : "eyeoff", l.visible ? "Masquer ce calque" : "Afficher ce calque", () => { l.visible = !l.visible; refreshLayers(); ui.dirty = true; commit(); }); eye.className = "stack__eye";
      row.append(th, meta, eye);
      if (on) { const acts = document.createElement("div"); acts.className = "stack__acts";
        const ren = mk("edit", "Renommer", () => { const inp = document.createElement("input"); inp.type = "text"; inp.maxLength = 40; inp.value = l.name; inp.className = "stack__ren"; inp.setAttribute("aria-label", "Nom du calque"); b.replaceWith(inp); inp.focus(); inp.select(); const done = ok => { if (ok && inp.value.trim()) { l.name = inp.value.trim(); commit(); } refreshLayers(); syncInspector(); }; inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") done(true); else if (e.key === "Escape") done(false); }); inp.addEventListener("blur", () => done(true)); inp.addEventListener("click", e => e.stopPropagation()); });
        const can = dir => { const j = i + dir; if (j < 0 || j >= doc.layers.length) return false; const a = doc.layers.slice(); [a[i], a[j]] = [a[j], a[i]]; return orderOk(a); };
        const up = mk("up", "Monter d'un rang", () => moveLayer(doc, l.id, 1), !can(1)), dn = mk("down", "Descendre d'un rang", () => moveLayer(doc, l.id, -1), !can(-1));
        if (i > 0 && !can(-1)) dn.title = "Une finition reste au-dessus de son illustration"; if (i < doc.layers.length - 1 && !can(1)) up.title = "L'illustration reste sous ses finitions";
        const del = mk("trash", "Supprimer", () => { const deps = isArt(l) ? doc.layers.filter(q => isFinish(q) && finishBase(doc, q) === l) : []; for (const q of deps) doc.layers.splice(doc.layers.indexOf(q), 1); removeLayer(doc, l.id); if (deps.length) toast(deps.length > 1 ? "Illustration supprimée, avec ses " + deps.length + " finitions. Ctrl + Z pour revenir en arrière" : "Illustration supprimée, avec sa finition. Ctrl + Z pour revenir en arrière"); });
        acts.append(ren, up, dn, mk("copy", "Dupliquer", () => duplicateLayer(doc, l.id)), del);
        if (isArt(l)) { const mv = mk("hand", "Déplacer l'illustration à la souris", () => { const c = document.querySelector("#fitRow [data-imgmove]"); if (c) c.click(); mv.setAttribute("aria-pressed", String(!!ui.imgMove)); }); mv.setAttribute("aria-pressed", String(!!ui.imgMove)); mv.className = "stack__mv"; acts.append(mv); }
        const more = document.createElement("button"); more.type = "button"; more.className = "link-btn"; more.textContent = l.kind === "image" ? "Fusion, opacité" : "Modifier le contenu"; more.addEventListener("click", e => { e.stopPropagation(); const d = $("#layerProps"); d.open = true; const fl = $("#inspFlow"); if (fl) fl.scrollTop = Math.max(0, d.offsetTop - fl.offsetTop - 8); }); acts.append(more); row.append(acts); }
      row.addEventListener("click", () => { if (!on) selectLayer(doc.id, l.id); }); row.addEventListener("keydown", e => { if (e.target === row && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); row.click(); } });
      list.append(row);
    });
    stackPrintSum(doc);
  }
  /* under the list: the files this face will produce for the printer */
  function stackPrintSum(doc) {
    const box = $("#printFiles"); if (!box) return; box.textContent = ""; const seen = new Map(); for (const l of doc.layers) for (const [k, name] of layerPrint(l)) if (!seen.has(k)) seen.set(k, name);
    if (!seen.size) { box.hidden = true; return; } box.hidden = false; const t = document.createElement("span"); t.className = "pfiles__t"; t.textContent = "Fichiers pour l'imprimeur"; box.append(t);
    for (const [k, name] of seen) { const c = document.createElement("span"); c.className = "pfile" + (k === "art" ? " is-art" : ""); const d = document.createElement("i"); d.className = "proc-dot " + (k === "art" ? "" : k); c.append(d, document.createTextNode(name)); box.append(c); }
  }
  /* a zone setting moved: refresh the thumbnails and the captions in place, without rebuilding the rows */
  function stackSoon() { clearTimeout(ui.stackT); ui.stackT = setTimeout(() => { const list = $("#stackList"); if (!list || ui.page !== "atelier") return; const doc = curDoc(); for (const row of list.children) { const l = doc.layers.find(q => q.id === row.dataset.id); if (!l) continue; let url = ""; try { url = stackThumb(l); } catch (e) {} if (url) row.children[0].style.backgroundImage = `url(${url})`; const fx = row.querySelector(".stack__fx"), pf = row.querySelector(".stack__pf"); if (fx) fx.textContent = stackSub(l); if (pf) pf.textContent = stackFiles(l); } stackPrintSum(doc); }, 220); }
  { $("#stackAdd").addEventListener("click", () => { if (!tooFast("addFinish")) addFinishLayer(); });
    document.addEventListener("input", e => { if (e.target && e.target.closest && e.target.closest("#insp, #maskBar")) stackSoon(); });
    /* drag a row onto another to change the order */
    const list = $("#stackList"), rowOf = e => e.target.closest && e.target.closest(".stack__row");
    list.addEventListener("dragstart", e => { const row = rowOf(e); if (!row) return; stackDrag = row.dataset.id; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", stackDrag); } catch (err) {} row.classList.add("dragging"); });
    list.addEventListener("dragend", () => { stackDrag = null; for (const r of list.children) r.classList.remove("dragging", "over"); });
    list.addEventListener("dragover", e => { if (!stackDrag) return; const row = rowOf(e); if (!row) return; e.preventDefault(); for (const r of list.children) r.classList.toggle("over", r === row && r.dataset.id !== stackDrag); });
    list.addEventListener("drop", e => { const row = rowOf(e); if (!row || !stackDrag || row.dataset.id === stackDrag) return; e.preventDefault(); e.stopPropagation(); const doc = curDoc(); const from = doc.layers.findIndex(l => l.id === stackDrag), to = doc.layers.findIndex(l => l.id === row.dataset.id); if (from < 0 || to < 0) return; const a = doc.layers.slice(); const [l] = a.splice(from, 1); a.splice(to, 0, l); stackDrag = null; if (!orderOk(a)) { toast("Une finition reste au-dessus de son illustration"); for (const r of list.children) r.classList.remove("dragging", "over"); return; } doc.layers = a; refreshLayers(); ui.dirty = true; commit(); });
    stackRender(); if (window.Layrys) { window.Layrys.printLayers = printLayers; window.Layrys.layerPrint = layerPrint; }
  }
