  /* ================= Print export: artwork with bleed, process masks, flat packaging, zip ================= */
  const MM_PER_IN = 25.4;
  function pxOf(mm, dpi) { return Math.round(mm / MM_PER_IN * dpi); }
  function renderDocMM(doc, wmm, hmm, bleed, dpi, o) {
    if (!T) return null; const cw = pxOf(wmm + 2 * bleed, dpi), ch = pxOf(hmm + 2 * bleed, dpi);
    thumbCanvas.width = cw; thumbCanvas.height = ch;
    const bx = bleed / (wmm + 2 * bleed), by = bleed / (hmm + 2 * bleed);
    T.renderDoc(doc, { pointer: [0.5, 0.5], tilt: [0, 0], aspect: (wmm + 2 * bleed) / (hmm + 2 * bleed), intensity: 1, seed: ui.seed, selectedId: null, view: 0, bleed: [bx, by], noCoat: true, ...o });
    const [c, x] = cv(cw, ch); x.drawImage(thumbCanvas, 0, 0); return c;
  }
  function artworkCanvas(doc, wmm, hmm, bleed, dpi) { return renderDocMM(doc, wmm, hmm, bleed, dpi, { view: 1, viewAll: true }); }
  function processOf(layer) { const p = PRESET_BY_ID[layer.presetId]; return p ? p.cat : "none"; }
  function processMaskCanvas(doc, proc, wmm, hmm, bleed, dpi) {
    const main = doc.layers.filter(l => l.visible && l.src && processOf(l) === proc && !(PRESET_BY_ID[l.presetId]?.id === "i-none")).map(l => l.id);
    const acc = doc.layers.filter(l => l.visible && l.src && l.fx.accent && ACCENT_PROCESS(l.fx.accentType) === proc).map(l => l.id);
    if (!main.length && !acc.length) return null;
    const black = [0, 0, 0]; let out = null;
    if (main.length) out = renderDocMM(doc, wmm, hmm, bleed, dpi, { view: 9, viewAll: true, only: main, clearColor: black, blendOverride: "add" });
    if (acc.length) { const a = renderDocMM(doc, wmm, hmm, bleed, dpi, { view: 10, viewAll: true, only: acc, clearColor: black, blendOverride: "add" }); if (!out) out = a; else { const x = out.getContext("2d"); x.globalCompositeOperation = "lighter"; x.drawImage(a, 0, 0); } }
    const x = out.getContext("2d"); const d = x.getImageData(0, 0, out.width, out.height); const p = d.data;
    for (let i = 0; i < p.length; i += 4) { const v = Math.max(p[i], p[i+1], p[i+2]); p[i] = p[i+1] = p[i+2] = v; p[i+3] = 255; } x.putImageData(d, 0, 0);
    return out;
  }
  function flatBoosterCanvas(front, back, W, H, crimp, fin, bleed, dpi, baseColor) {
    const Wf = 2 * W + fin; const [c, x] = cv(pxOf(Wf + 2 * bleed, dpi), pxOf(H + 2 * bleed, dpi)); const s = dpi / MM_PER_IN;
    x.fillStyle = baseColor; x.fillRect(0, 0, c.width, c.height);
    const half = W / 2; const ox = bleed, oy = bleed;
    if (back) { x.save(); x.beginPath(); x.rect(ox * s, (oy + crimp) * s, half * s, (H - 2 * crimp) * s); x.clip(); x.drawImage(back, (ox - half) * s, (oy + crimp) * s, W * s, (H - 2 * crimp) * s); x.restore(); x.save(); x.beginPath(); x.rect((ox + half + W) * s, (oy + crimp) * s, half * s, (H - 2 * crimp) * s); x.clip(); x.drawImage(back, (ox + half + W) * s, (oy + crimp) * s, W * s, (H - 2 * crimp) * s); x.restore(); }
    if (front) x.drawImage(front, (ox + half) * s, (oy + crimp) * s, W * s, (H - 2 * crimp) * s);
    x.fillStyle = "rgba(255,255,255,0.08)"; x.fillRect(0, 0, c.width, (oy + crimp) * s); x.fillRect(0, (oy + H - crimp) * s, c.width, c.height - (oy + H - crimp) * s);
    return c;
  }
  function flatBoxCanvas(front, W, H, D, bleed, dpi, color, title) {
    const glue = Math.min(15, W * 0.2), tuck = Math.min(15, D * 0.6); const cols = [glue, D, W, D, W]; const totalW = cols.reduce((a, b) => a + b, 0); const topH = D + tuck, botH = D + tuck;
    const s = dpi / MM_PER_IN; const [c, x] = cv(pxOf(totalW + 2 * bleed, dpi), pxOf(H + topH + botH + 2 * bleed, dpi));
    x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
    const xs = [bleed]; for (const w of cols) xs.push(xs[xs.length - 1] + w); const oy = bleed + topH;
    if (front) { x.drawImage(front, xs[2] * s, oy * s, W * s, H * s); x.drawImage(front, xs[4] * s, oy * s, W * s, H * s); }
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${Math.min(D * 0.4, 9) * s}px Unbounded, Arial, sans-serif`;
    for (const [px, rot] of [[xs[1] + D / 2, -Math.PI / 2], [xs[3] + D / 2, Math.PI / 2]]) { x.save(); x.translate(px * s, (oy + H / 2) * s); x.rotate(rot); x.fillText(title, 0, 0); x.restore(); }
    x.fillText(title, (xs[2] + W / 2) * s, (oy - D / 2) * s); x.fillText(title, (xs[4] + W / 2) * s, (oy + H + D / 2) * s);
    return c;
  }
  /* the display laid flat with its visuals, bleed included. The glue tabs stay bare: ink keeps the glue from holding */
  function flatDisplayCanvas(D, F, bleed, dpi, color) {
    const B = displayBlank(D), s = dpi / MM_PER_IN, [c, x] = cv(pxOf(B.w + 2 * bleed, dpi), pxOf(B.h + 2 * bleed, dpi)), { W, L, H } = B; x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height); x.scale(s, s); x.translate(bleed, bleed); x.imageSmoothingQuality = "high"; x.fillStyle = color;
    for (const [a, b, w, h] of [[B.x2 - 2, -bleed, W + 4, H + bleed], [-bleed, B.y1 - bleed, B.w + 2 * bleed, L + 2 * bleed], [B.x2 - 2, B.y2, W + 4, H], [B.x2 - bleed, B.y3, W + 2 * bleed, L + D.tg + bleed]]) x.fillRect(a, b, w, h);
    /* a face at its size, its image first stretched past the edges that are cut (left, right, top) */
    const put = (im, cx, cy, w, h, turn, l, r, t) => { x.save(); x.translate(cx, cy); x.rotate(turn * Math.PI / 180); if (l || r || t) x.drawImage(im, -w / 2 - l, -h / 2 - t, w + l + r, h + t); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); };
    const fy = (B.f0 + B.f1) / 2, fh = B.f1 - B.f0; put(F.flap, B.x1 / 2, fy, D.fw, fh, 180, 0, bleed, bleed); put(F.flap, B.x4 + D.fw / 2, fy, D.fw, fh, 180, bleed, 0, bleed);
    put(F.side, B.x1 + H / 2, B.y1 + L / 2, L, H, -90, bleed, bleed, 0); put(F.side, B.x3 + H / 2, B.y1 + L / 2, L, H, 90, bleed, bleed, 0); put(F.front, B.cx, H / 2, W, H, 0, 2, 2, bleed); put(F.top, B.cx, B.y3 + L / 2, W, L, 0, bleed, bleed, 0);
    return c;
  }
  /* ---- local uncompressed zip (no external library), ported from the Prisme reference ---- */
  const utf8 = new TextEncoder();
  const crcTable = Array.from({ length: 256 }, (_, v) => { for (let i = 0; i < 8; i++) v = (v & 1) ? (0xedb88320 ^ (v >>> 1)) : (v >>> 1); return v >>> 0; });
  function crc32(data) { let n = -1; for (const v of data) n = crcTable[(n ^ v) & 255] ^ (n >>> 8); return (n ^ -1) >>> 0; }
  const zipWords = arr => { const b = new Uint8Array(arr.reduce((n, [w]) => n + w, 0)), d = new DataView(b.buffer); let p = 0; for (const [w, v] of arr) { if (w === 2) d.setUint16(p, v, true); else d.setUint32(p, v, true); p += w; } return b; };
  function makeZip(files) {
    const local = [], index = []; let offset = 0, indexBytes = 0;
    const now = new Date(), date = (Math.max(0, now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(), time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    for (const [file, body] of files) {
      const name = utf8.encode(file), data = typeof body === "string" ? utf8.encode(body) : body, check = crc32(data), n = data.length;
      const common = [[2, 20], [2, 2048], [2, 0], [2, time], [2, date], [4, check], [4, n], [4, n], [2, name.length], [2, 0]];
      const a = zipWords([[4, 0x04034b50], ...common]); local.push(a, name, data);
      const c = zipWords([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]); index.push(c, name); indexBytes += c.length + name.length; offset += a.length + name.length + n;
    }
    return new Blob([...local, ...index, zipWords([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, indexBytes], [4, offset], [2, 0]])], { type: "application/zip" });
  }
  const bytesOf = async blob => new Uint8Array(await blob.arrayBuffer());
  const toBlob = (c, type = "image/png", q) => new Promise(res => c.toBlob(res, type, q));
  const pad3 = n => String(n).padStart(3, "0");
  const slugify = s => String(s || "carte").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "carte";
  const PROC_LABEL = { varnish: "vernis", foil: "dorure", holo: "holographique", emboss: "embossage", ink: "encre speciale" };
  const PROC_FR = { ...PROC_LABEL, ink: "encre spéciale" };
  function procsOf(doc) { const procs = new Set(); for (const l of doc.layers) { if (!l.visible || !l.src) continue; const pr = processOf(l); if (pr !== "none" && l.presetId !== "i-none") procs.add(pr); if (l.fx.accent) { const ap = ACCENT_PROCESS(l.fx.accentType); if (ap !== "none") procs.add(ap); } } return [...procs]; }
  /* run a function with another card of the series as the active one (the on-screen render is paused by ui.busy) */
  async function withCard(card, fn) { const f = project.front, b = project.back; project.front = card.front; project.back = card.back; try { return await fn(); } finally { project.front = f; project.back = b; } }
  function swapCard(card, fn) { const f = project.front, b = project.back; project.front = card.front; project.back = card.back; try { return fn(); } finally { project.front = f; project.back = b; } }
  /* the marking line, on two rows: what this sheet is, then how it is made. The first words are the ones that tell two sheets apart */
  function slugFor(what, face, name) { const d = fmtDims(), n = v => String(v).replace(".", ","); return [`${what} · ${face}${name ? " · " + name : ""}`, `LAYRIS · ${n(d.w)} × ${n(d.h)} mm · fond perdu ${n(project.print.bleed)} mm · ${project.print.dpi} dpi · ${new Date().toLocaleDateString("fr-FR")}`]; }
  /* ---- which files go to the printer. project.print.off lists what the user unticked in Impression: "recto/art", "verso/mask:foil", "reperes", "pdf", "plan/carte", "plan/pack".
     The choice is by kind of file, so it holds for every card of the series ---- */
  const PL_TINT = { holo: [123, 92, 255], foil: [212, 160, 23], varnish: [25, 167, 206], emboss: [226, 89, 10], ink: [26, 156, 75] };
  const PL_EXTRA = [["reperes", "Visuels de contrôle", "Les visuels avec lignes et repères, à regarder à l'écran. Pas pour la presse.", "_reperes.png"], ["pdf", "PDF prêt à imprimer", "Une page par visuel et par masque, avec traits de coupe et repères.", "carte_pret-a-imprimer.pdf"], ["plan/carte", "Trait de coupe de la carte", "Le contour de découpe, à l'échelle 1:1.", "plans/plan-de-decoupe_carte.svg"], ["plan/pack", "Plans du booster et du display", "Deux plans de découpe et deux maquettes à plat.", "plans/…_booster, …_display"]];
  const printOff = () => Array.isArray(project.print.off) ? project.print.off : [];
  const printInc = k => !printOff().includes(k);
  function printToggle(k, on) { const s = new Set(printOff()); if (on) s.delete(k); else s.add(k); project.print.off = [...s]; commit(); renderPrintPanel(); }
  const plKeyParts = k => { const i = k.indexOf("/"); return [k.slice(0, i), k.slice(i + 1)]; };
  function plFind(k) { const [face, key] = plKeyParts(k || "recto/art"); if (face !== "recto" && face !== "verso") return null; const doc = face === "verso" ? project.back : project.front; const all = printLayers(doc); return { face, doc, all, pl: all.find(x => x.key === key) || null }; }
  /* a mask laid in colour over the visual, for the sheet of the Impression page */
  function plOverlay(art, mask, rgb) {
    const [c, x] = cv(art.width, art.height); x.drawImage(art, 0, 0); const [m, mx] = cv(art.width, art.height); mx.drawImage(mask, 0, 0, art.width, art.height);
    const A = x.getImageData(0, 0, c.width, c.height), M = mx.getImageData(0, 0, c.width, c.height).data, p = A.data;
    for (let i = 0; i < p.length; i += 4) { const g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2], k = M[i] / 255, a = 0.82 * k; const r0 = g * 0.5 + 40, t = 0.55; p[i] = (p[i] * (1 - t) + r0 * t) * (1 - a) + rgb[0] * a; p[i + 1] = (p[i + 1] * (1 - t) + r0 * t) * (1 - a) + rgb[1] * a; p[i + 2] = (p[i + 2] * (1 - t) + r0 * t) * (1 - a) + rgb[2] * a; }
    x.putImageData(A, 0, 0); return c;
  }
  /* what the sheet shows for the selected line: [data URL, sentence] */
  /* share of the card a mask covers, in percent (mean of the mask, read on a small copy) */
  function plCover(c) { try { const [t, x] = cv(48, 66); x.drawImage(c, 0, 0, 48, 66); const d = x.getImageData(0, 0, 48, 66).data; let a = 0; for (let i = 0; i < d.length; i += 4) a += d[i]; const p = a / (d.length / 4) / 2.55; return p > 0 && p < 1 ? "moins de 1" : String(Math.round(p)); } catch (e) { return ""; } }
  function plSheet() {
    const f = plFind(ui.plSel) || plFind("recto/art"); if (!f || !f.all.length) return [null, "Choisis une illustration pour voir la feuille."];
    const pl = f.pl || f.all[0], px = 760, bl = project.print.bleed, face = f.face === "verso" ? "verso" : "recto"; let c = pl.preview(px, bl); if (!c) return [null, ""];
    if (pl.kind === "visuel") return [c.toDataURL("image/jpeg", 0.9), `Le visuel du ${face}, avec ses repères.`];
    if (ui.plMode === "alone") return [c.toDataURL("image/png"), `${pl.name} du ${face}, seul : blanc = le procédé est appliqué (${plCover(c)} % de la carte), noir = rien.`];
    const art = f.all[0].preview(px, bl); return [plOverlay(art, c, PL_TINT[pl.process] || [226, 89, 10]).toDataURL("image/jpeg", 0.9), `${pl.name} du ${face}, en couleur sur le visuel.`];
  }
  function renderPrintPanel() {
    const box = $("#plLayers"); if (!box) return; box.textContent = ""; const d = fmtDims(), dpi = project.print.dpi, n = project.cards.length; let files = 0, off = 0;
    const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const row = (key, name, sub, file, thumb, dot, canSee) => {
      const on = printInc(key), r = el("div", "plrow" + (on ? "" : " is-off") + (canSee && (ui.plSel || "recto/art") === key ? " is-sel" : "")), lab = el("label", "plrow__chk"), cb = el("input"); cb.type = "checkbox"; cb.checked = on; cb.setAttribute("aria-label", "Exporter : " + name + (/^(recto|verso)\//.test(key) ? ", " + key.split("/")[0] : "")); lab.title = on ? "Exporté. Décoche pour l'enlever du dossier." : "Non exporté. Coche pour l'ajouter au dossier.";
      cb.addEventListener("change", () => printToggle(key, cb.checked)); lab.append(cb);
      const main = el(canSee ? "button" : "div", "plrow__main"); if (canSee) { main.type = "button"; main.setAttribute("aria-pressed", String((ui.plSel || "recto/art") === key)); main.title = "Voir ce fichier sur la feuille"; main.addEventListener("click", () => { ui.plSel = key; if (project.dieline.kind !== "card") { project.dieline.kind = "card"; renderDielineOpts(); } project.dieline.showArt = true; renderDieline(); renderPrintPanel(); }); }
      const th = el("span", "plrow__th"); if (thumb) th.append(thumb); const tx = el("span", "plrow__tx"), b = el("b"); if (dot) { const i = el("i"); i.style.background = dot; b.append(i); } b.append(name); const s = el("span", "", sub), f = el("code", "", file); tx.append(b, s, f);
      main.append(th, tx); if (canSee) main.append(el("span", "plrow__see", (ui.plSel || "recto/art") === key ? "Affiché" : "Voir")); r.append(lab, main); box.append(r); if (on) files++; else off++;
    };
    const small = c => { if (!c) return null; const [t, x] = cv(88, Math.round(88 * c.height / c.width)); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, t.width, t.height); return t; };
    const icon = name => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "ic"); s.setAttribute("aria-hidden", "true"); const u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#i-" + name); s.append(u); return s; };
    let any = false;
    for (const [face, doc, label] of [["recto", project.front, "Recto"], ["verso", project.back, "Verso"]]) {
      const all = T ? printLayers(doc) : []; if (!all.length) { if (face === "verso") box.append(el("p", "pll__g", "Verso : pas de visuel, rien n'est envoyé pour cette face.")); continue; } any = true;
      box.append(el("p", "pll__g", label));
      for (const pl of all) {
        const names = pl.layers.map(id => doc.layers.find(l => l.id === id)).filter(Boolean).map(l => l.kind === "image" ? l.name : `${l.name} (${(KIND_LABEL[l.kind] || "calque").toLowerCase()})`);
        const isArt = pl.kind === "visuel", t = PL_TINT[pl.process], file = isArt ? `${face}/${pl.file}_${dpi}dpi_fond-perdu.png` : `${face}/${pl.file}.png`;
        let th = null, cov = ""; try { const full = pl.preview(176); th = small(full); if (!isArt) cov = plCover(full); } catch (e) {}
        row(face + "/" + pl.key, pl.name, (isArt ? "Quadri CMJN, textes et cadres compris : " : `Blanc = procédé appliqué${cov ? `, sur ${cov} % de la carte` : ""}. Calques : `) + (names.join(", ") || "aucun"), file, th, isArt ? "" : `rgb(${t ? t.join(",") : "226,89,10"})`, true);
      }
    }
    if (!any) box.append(el("p", "note", "Aucun visuel pour l'instant : choisis une illustration dans Carte, onglet Illustration."));
    box.append(el("p", "pll__g", "Avec le dossier"));
    for (const [key, name, sub, file] of PL_EXTRA) row(key, name, sub, n > 1 && key === "pdf" ? "serie_pret-a-imprimer.pdf" : file, icon(key === "pdf" ? "proof" : key === "reperes" ? "target" : key === "plan/carte" ? "scissors" : "booster"), "", false);
    $("#plNote").textContent = n > 1 ? `Ce choix vaut pour les ${n} cartes de la série. La fiche technique liste les fichiers réellement exportés.` : "La fiche technique du dossier liste les fichiers réellement exportés.";
    { const b = $("#plBarBadge"); if (b && !b.dataset.on) { b.dataset.on = "1"; b.addEventListener("click", () => { const p = $("#preAcc"); if (p) p.scrollIntoView({ block: "start", behavior: "smooth" }); }); } }
    $("#plSummary").textContent = `${files} type${files > 1 ? "s" : ""} de fichier coché${files > 1 ? "s" : ""}${off ? `, ${off} écarté${off > 1 ? "s" : ""}` : ""} · ${d.w + 2 * project.print.bleed} × ${d.h + 2 * project.print.bleed} mm avec fond perdu · ${dpi} dpi`;
    const im = $("#plImpose"); if (im) im.hidden = n < 2;
    for (const b of $$("#plMode [data-plmode]")) b.setAttribute("aria-pressed", String((ui.plMode || "over") === b.dataset.plmode));
    const f = plFind(ui.plSel); $("#plMode").hidden = !(project.dieline.kind === "card" && f && f.pl && f.pl.kind !== "visuel");
  }
  /* everything one card produces: PNG files, PDF pages, fiche lines and the PDF images reused by the imposition */
  async function cardOutputs(card, idx, total, want) {
    const d = fmtDims(); const bleed = project.print.bleed, dpi = project.print.dpi; const out = { files: [], pages: [], lines: [], imgs: {} };
    const multi = total > 1; const prefix = multi ? `cartes/${pad3(idx + 1)}_${slugify(card.name)}/` : ""; const tag = multi ? `${pad3(idx + 1)} ${card.name}` : card.name;
    if (want.masks) { if (multi) out.lines.push(`CARTE ${pad3(idx + 1)} · ${card.name}`); out.lines.push(`  Exemplaires : ${cardQty(card)}`); }
    for (const [face, doc] of [["recto", project.front], ["verso", project.back]]) {
      if (!doc.layers.some(l => l.visible && l.src)) continue;
      const art = artworkCanvas(doc, d.w, d.h, bleed, dpi); if (!art) continue;
      const pim = await canvasToPdfImage(art, false); out.imgs[face] = pim;
      const inc = k => !want.sel || printInc(face + "/" + k), artOn = inc("art");
      if (want.pdf && artOn) out.pages.push({ g: sheetGeom(d.w, d.h, bleed), image: pim, slug: slugFor("COULEUR", face, tag) });
      if (want.png && artOn) { out.files.push([`${prefix}${face}/${face}_visuel_${dpi}dpi_fond-perdu.png`, await bytesOf(await toBlob(art))]); if (!want.sel || printInc("reperes")) out.files.push([`${prefix}${face}/${face}_visuel_${dpi}dpi_reperes.png`, await bytesOf(await toBlob(markedSheet(art, d.w, d.h, bleed, dpi, slugFor("CONTRÔLE", face, tag), { guides: true, safe: project.print.safe, r: d.r == null ? 3 : d.r })))]); }
      if (!want.masks) continue;
      const procs = procsOf(doc);
      for (const prc of procs) { if (!inc("mask:" + prc)) continue; const m = processMaskCanvas(doc, prc, d.w, d.h, bleed, dpi); if (!m) continue; if (want.png) out.files.push([`${prefix}${face}/${face}_masque_${PROC_LABEL[prc]}.png`, await bytesOf(await toBlob(m))]); if (want.pdf) out.pages.push({ g: sheetGeom(d.w, d.h, bleed), image: await canvasToPdfImage(m, true), slug: slugFor("MASQUE " + PROC_FR[prc].toUpperCase() + " (blanc = procédé)", face, tag) }); }
      out.lines.push(`${face.toUpperCase()}`);
      for (const l of doc.layers) { if (!l.visible) continue; const p = PRESET_BY_ID[l.presetId]; out.lines.push(`  - calque « ${l.name} » (${KIND_LABEL[l.kind]}) : ${p ? CAT_LABEL[p.cat] + " · " + p.label : "sans finition"} · zone : ${MASK_LABEL[l.fx.mask] || l.fx.mask}${l.fx.accent ? ` · accent : ${ACCENTS.find(a => a.type === l.fx.accentType)?.label} sur ${MASK_LABEL[l.fx.accentMask]}` : ""}`); }
      { const sent = procs.filter(p => inc("mask:" + p)), kept = procs.filter(p => !inc("mask:" + p)); out.lines.push(`  Masques exportés : ${sent.map(p => PROC_FR[p]).join(", ") || "aucun"} (blanc = application du procédé, noir = rien).` + (kept.length ? ` Non exportés : ${kept.map(p => PROC_FR[p]).join(", ")}.` : "") + (artOn ? "" : " Visuel quadri non exporté."), ``); }
    }
    if (want.masks) out.lines.push(`  Fabrication : ${fabricationSteps().join(" ; ")}.`, ``);
    return out;
  }
  /* print-ready PDF: for every card, one colour page per face and one grey page per process plate */
  async function buildPrintPdf() {
    const d = fmtDims(); const n = project.cards.length; const pages = [];
    for (const [i, c] of project.cards.entries()) { const out = await withCard(c, () => cardOutputs(c, i, n, { png: false, pdf: true, masks: true, sel: true })); pages.push(...out.pages); await new Promise(r => setTimeout(r, 0)); }
    if (!pages.length) throw said("aucun calque coché dans Impression");
    return buildPdf(pages, { title: `Layris · ${n > 1 ? project.title : project.cards[0].name} · ${fmt().game} · ${d.w} × ${d.h} mm` });
  }
  async function exportPdf() { await anReady(allDocs());
    if (!T) { toast("WebGL indisponible"); return; } const n = project.cards.length; toast(n > 1 ? `Préparation du PDF de la série (${n} cartes)…` : "Préparation du PDF…"); ui.busy = true;
    try { const blob = await buildPrintPdf(); await saveFile(`layris-${slugify(n > 1 ? project.title : project.cards[0].name)}_pret-a-imprimer.pdf`, blob); toast(faceless() || "PDF prêt : traits de coupe, repères, fond perdu, barres de contrôle"); } finally { ui.busy = false; ui.dirty = true; }
  }
  /* imposition sheet: several cards per press sheet, recto and mirrored verso. A card is there as many times as its copies, times the number of sets */
  const sheetCopies = c => cardQty(c) * Math.max(1, project.impose.copies | 0);
  /* an ordinary situation told to the user, not a fault of the app */
  const said = msg => Object.assign(new Error(msg), { said: true });
  /* what an export leaves out because a card has no illustration */
  const faceless = () => { const e = project.cards.filter(c => !cardHasArt(c)); return !e.length ? "" : project.cards.length === 1 ? "Recto vide : seul le verso est exporté" : e.length === project.cards.length ? "Aucune carte n'a d'illustration : seuls les versos sont exportés" : `${e.length} carte${e.length > 1 ? "s" : ""} sans illustration : ${e.length > 1 ? "leurs rectos manquent" : "son recto manque"} dans les fichiers`; };
  async function buildImpositionPdf(pre) {
    const d = fmtDims(); const o = project.impose; const L = imposeLayout(o.sheet, d.w, d.h, project.print.bleed); if (!L.per) throw new Error("la carte est trop grande pour cette feuille");
    const cards = o.what === "card" ? [curCard()] : project.cards; const n = project.cards.length; const slots = [];
    for (const c of cards) { const i = project.cards.indexOf(c); let imgs = pre && pre.get(c.id); if (!imgs) imgs = (await withCard(c, () => cardOutputs(c, i, n, { png: false, pdf: false, masks: false }))).imgs; if (!imgs.recto) continue; for (let k = sheetCopies(c); k > 0; k--) slots.push({ front: imgs.recto, back: imgs.verso || null }); }
    if (!slots.length) throw said(cards.some(c => sheetCopies(c) > 0) ? "aucune carte n'a d'illustration à monter" : "toutes les cartes sont à 0 exemplaire");
    return buildSheetsPdf(buildImposition(L, slots, o.back, `LAYRIS · ${project.title} · ${fmt().game} ${d.w} × ${d.h} mm · fond perdu ${L.b} mm`), { title: `Layris · imposition ${o.sheet}` });
  }
  async function exportImposition() { await anReady(allDocs());
    if (!T) { toast("WebGL indisponible"); return; } toast("Préparation de la planche d'imposition…"); ui.busy = true;
    try { const blob = await buildImpositionPdf(); await saveFile(`layris-${slugify(project.title)}_imposition-${project.impose.sheet}.pdf`, blob); toast("Planche prête : traits de coupe pour chaque carte"); } finally { ui.busy = false; ui.dirty = true; }
  }
  async function exportPrintFiles() { await anReady(allDocs());
    if (!T) { toast("WebGL indisponible"); return; }
    const n = project.cards.length, multi = n > 1; toast(multi ? `Préparation de la série (${n} cartes)…` : "Préparation du dossier pour l'imprimeur…");
    const d = fmtDims(); const bleed = project.print.bleed, safe = project.print.safe, dpi = project.print.dpi; const files = [], pages = []; const pre = new Map();
    const lines = [`LAYRIS · FICHE TECHNIQUE`, multi ? `Série : ${project.title} · ${n} cartes` : `Carte : ${project.cards[0].name}`, ``, `Format : ${fmt().game} · ${d.w} × ${d.h} mm · angles r = ${d.r} mm`, `Fond perdu : ${bleed} mm de chaque côté (fichiers ${d.w + 2 * bleed} × ${d.h + 2 * bleed} mm)`, `Zone de sécurité : ${safe} mm à l'intérieur de la coupe`, `Résolution des visuels : ${dpi} dpi · profil cible CMJN (conversion chez l'imprimeur)`, `Support : carton ${project.print.core} 300 g/m², épaisseur 0,33 mm`, `Laminage : ${({ gloss: "brillant", satin: "satiné", matte: "mat", none: "sans vernis machine" })[project.coatKind]}`, `Tranche : ${project.edge ? ({ gold: "dorée", silver: "argentée", black: "noire", red: "rouge" })[project.edge] : "non teintée"}`, ``];
    ui.busy = true;
    try {
      for (const [i, c] of project.cards.entries()) { const out = await withCard(c, () => cardOutputs(c, i, n, { png: true, pdf: true, masks: true, sel: true })); files.push(...out.files); pages.push(...out.pages); { const ol = out.lines.slice(); let k = ol.length; while (k > 0 && !ol[k - 1]) k--; ol.splice(k, 0, ...(c.rarity ? [`  Rareté : ${c.rarity}`] : []), ...(c.notes ? [`  Notes pour l'imprimeur : ${c.notes.replace(/\s+/g, " ")}`] : [])); lines.push(...ol); } pre.set(c.id, out.imgs); if (multi) toast(`Carte ${i + 1} / ${n} prête…`); await new Promise(r => setTimeout(r, 0)); }
      if (![...pre.values()].some(v => v.recto || v.verso)) throw said("aucun visuel à exporter");
      if (printInc("pdf") && pages.length) files.push([multi ? "serie_pret-a-imprimer.pdf" : "carte_pret-a-imprimer.pdf", await bytesOf(buildPdf(pages, { title: `Layris · ${multi ? project.title : project.cards[0].name}` }))]);
      if (multi && printInc("pdf")) { try { files.push([`planche-imposition_${project.impose.sheet}.pdf`, await bytesOf(await buildImpositionPdf(pre))]); } catch (e) { if (!e.said) console.warn(e); } }
      if (printInc("plan/carte")) files.push(["plans/plan-de-decoupe_carte.svg", cardDieline(d.w, d.h, d.r, bleed, safe).svg]);
      const packOn = printInc("plan/pack"); if (packOn) {
      const pk = project.pack; const frontArt = artworkCanvas(project.front, d.w, d.h, 0, 150); const backArt = project.back.layers.some(l => l.visible && l.src) ? artworkCanvas(project.back, d.w, d.h, 0, 150) : null;
      const bW = pk.boosterW, bH = pk.boosterH, crimp = pk.crimp, fin = pk.fin;
      files.push(["plans/plan-de-decoupe_booster.svg", boosterDieline(bW, bH, crimp, fin, bleed, safe).svg]);
      const bf = flatBoosterCanvas(frontArt, backArt, bW, bH, crimp, fin, bleed, 150, pk.boxColor); files.push(["plans/visuel-a-plat_booster_150dpi.png", await bytesOf(await toBlob(bf))]);
      const [W, H, D] = boxOf("display"), DP = displayPlan(); files.push(["plans/plan-de-decoupe_display.svg", displayDieline(DP, bleed, safe).svg]);
      await mkArtReady(DISPLAY_ART); const bx = flatDisplayCanvas(DP, displayFaces(DP, 150 / MM_PER_IN), bleed, 150, pk.boxColor); files.push(["plans/visuel-a-plat_display_150dpi.png", await bytesOf(await toBlob(bx))]);
      lines.push(`PACKAGING`, `  Booster (sachet soudé) : face ${bW} × ${bH} mm, sertissages ${crimp} mm haut et bas, soudure dorsale ${fin} mm, film à plat ${2 * bW + fin} × ${bH} mm`, `  Display : boîte d'une seule pièce ${W} × ${H} × ${D} mm pour ${pk.packs} boosters de ${pk.cards} cartes, collée aux quatre coins (pattes de ${fmtMM(displayBlank(DP).g)} mm, sans impression). Dessus prédécoupé en fronton : pli à ${fmtMM(DP.a)} mm de l'arrière, fronton de ${fmtMM(DP.tw * 2)} × ${fmtMM(DP.tab)} mm au-dessus du pli`, ``); }
      lines.push(`Plans : trait continu noir = coupe, magenta = fond perdu, pointillé vert = zone de sécurité, pointillé bleu = pli, tireté orange = prédécoupe (perforation). Fichiers SVG à l'échelle 1:1 en millimètres.`, ``, `PDF prêt à imprimer : une page couleur par face et une page par masque de procédé, boîtes TrimBox (format fini) et BleedBox (fond perdu), traits de coupe, repères de montage, barres de contrôle CMJN, ligne de marquage.`);
      if (multi) lines.push(`Planche d'imposition : toutes les cartes montées sur feuille ${project.impose.sheet}, verso en colonnes inversées pour l'impression recto verso.`);
      lines.push(`Fichiers « _reperes.png » : mêmes visuels avec traits de coupe et repères, pour contrôle à l'écran.`, ``, `Note : les rendus holographiques de l'application sont des simulations ; seuls les visuels, masques et PDF de ce dossier sont destinés à l'imprimeur.`);
    } finally { ui.busy = false; ui.dirty = true; }
    { const offNames = printOff().map(k => { const e = PL_EXTRA.find(x => x[0] === k); if (e) return e[1]; const [face, key] = plKeyParts(k); return (key === "art" ? "visuel quadri" : "masque " + (PROC_LABEL[key.replace("mask:", "")] || key)) + " du " + face; });
      lines.push(``, `CONTENU DU DOSSIER (${files.length + 1} fichiers)`, `  fiche-technique.txt`, ...files.map(f => "  " + f[0])); if (offNames.length) lines.push(``, `Écarté de l'export (décoché dans Impression) : ${offNames.join(" ; ")}.`); }
    files.unshift(["fiche-technique.txt", lines.join("\r\n")]);
    await saveFile(`layris-${slugify(multi ? project.title : project.cards[0].name)}-impression.zip`, makeZip(files)); toast(faceless() || (multi ? `Dossier prêt : ${n} cartes` : "Dossier pour l'imprimeur prêt"));
  }
