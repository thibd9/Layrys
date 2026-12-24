(() => {
  "use strict";
  Object.defineProperties(globalThis, { fmtDims: { get: () => fmtDims }, paceScale: { get: () => paceScale }, paceLevel: { get: () => paceLevel } });
  /* ================= Example illustrations (provided by the user, embedded as WebP) ================= */
  const ART_LIBRARY = [
    { id: "aurore", name: "Halo céleste", w: 900, h: 1260, src: "img/aurore.webp" },
    { id: "infernal", name: "Feu infernal", w: 900, h: 1260, src: "img/infernal.webp" },
    { id: "braise", name: "Flamme rubis", w: 900, h: 1260, src: "img/braise.webp" },
    { id: "azur", name: "Azur", w: 900, h: 1260, src: "img/azur.webp" },
    { id: "ombre", name: "Ombre", w: 900, h: 1260, src: "img/ombre.webp" },
  ];
  /* official card back, 1064 x 1479 px */
  const BACK_OFFICIAL_SRC = "img/dos.webp";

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

  /* ================= Layris extras: series of cards, zone editor, compare, paper proof, video, shortcuts ================= */

  /* ---- text tokens: {n} card number, {total}, {nom} card name, {serie} series title ---- */
  function resolveTokens(t, layer) {
    if (!t || t.indexOf("{") < 0) return t; const cards = project.cards || [];
    let i = cards.findIndex(c => c.front.layers.includes(layer) || c.back.layers.includes(layer)); if (i < 0) i = project.cardIndex || 0; const c = cards[i] || {};
    return t.replace(/\{n\}/g, pad3(i + 1)).replace(/\{total\}/g, pad3(cards.length)).replace(/\{nom\}/g, c.name || "").replace(/\{serie\}/g, project.title || "");
  }
  function regenTokens() { for (const c of project.cards) for (const doc of [c.front, c.back]) for (const l of doc.layers) if (l.kind === "text" && l.text.text.indexOf("{") >= 0) { regen(l); stale(c); } ui.dirty = true; }
  function addTokenText(kind) {
    const doc = curDoc(); const l = newLayer("text", kind === "serial" ? "Numéro de série" : "Nom de la carte");
    if (kind === "serial") { Object.assign(l.text, { text: "{n}/{total}", font: "JetBrains Mono", weight: "700", size: 3.4, spacing: 1, upper: false, shadow: true }); l.x = 0.5 + 0.34; l.y = 0.5 + 0.455; applyPreset(l, "i-none"); }
    else { Object.assign(l.text, { text: "{nom}", font: "Unbounded", weight: "700", size: 6, spacing: 1, upper: true, shadow: true }); l.y = 0.5 + 0.4; applyPreset(l, "i-none"); }
    doc.layers.push(l); regen(l); ui.selDoc = doc.id; ui.selId = l.id; refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit();
  }

  /* ---- cards of the series ---- */
  function cloneLayer(l) {
    const c = JSON.parse(JSON.stringify({ ...l, src: null, analysis: null, maskImg: null, depthImg: null, reliefImg: null, _bb: null, _rk: null })); c.id = uid(); c.src = l.src; c.analysis = l.analysis; c.depthImg = l.depthImg; c.reliefImg = l.reliefImg; c.version = 1; c.maskVersion = 1; c.depthVersion = 1; c.maskImg = null;
    if (l.maskImg) { const w = l.maskImg.naturalWidth || l.maskImg.width, h = l.maskImg.naturalHeight || l.maskImg.height; const [m, x] = cv(w, h); x.drawImage(l.maskImg, 0, 0); m.dataset.brush = "1"; c.maskImg = m; }
    return c;
  }
  function cloneCard(c, name) { return { id: uid(), name, rarity: c.rarity || "", qty: c.qty == null ? 1 : c.qty, notes: c.notes || "", thumb: c.thumb || "", stale: true, pre: null, front: { id: "front", stock: c.front.stock, fill: c.front.fill || "", coat: c.front.coat, layers: c.front.layers.map(cloneLayer) }, back: { id: "back", stock: c.back.stock, fill: c.back.fill || "", coat: c.back.coat, layers: c.back.layers.map(cloneLayer) } }; }
  /* the illustration of a card is the image layer one actually sees: the top-most visible one */
  function mainLayer(card) { const imgs = card.front.layers.filter(l => l.kind === "image"); return [...imgs].reverse().find(l => l.src && l.visible) || imgs.find(l => l.src) || imgs[0] || null; }
  function setCard(i) {
    if (i < 0 || i >= project.cards.length) return; project.cardIndex = i; const c = project.cards[i]; project.front = c.front; project.back = c.back;
    if (ui.face === "back") { ensureBack(); ensureBackLayer(); }
    ui.selDoc = ui.face === "back" ? "back" : "front"; const doc = project[ui.selDoc]; ui.selId = doc.layers[doc.layers.length - 1]?.id || null;
    history.stack = []; history.idx = -1; history.muted = false; setPicking(0); setBrush(false);
    refreshLayers(); syncInspector(); invalidateThumbs(); renderSeries(false); if (ui.compare) updateCmp(); if (ui.page === "plans") { renderDieline(); renderPreflight(); renderPrintPanel(); } if (ui.page === "creation") crSync(); mockInvalidate(true); ui.dirty = true; commit();
  }
  function duplicateCard(i) { if (tooFast("dupCard")) return; const src = project.cards[i]; const c = cloneCard(src, copyName(src.name)); project.cards.splice(i + 1, 0, c); regenTokens(); setCard(i + 1); autosave(); toastUndo(`« ${src.name} » dupliquée.`, () => dropCards([c], src, "Copie retirée")); }
  function dropCards(made, back, msg) { const cur = curCard(); project.cards = project.cards.filter(c => !made.includes(c)); if (!project.cards.length) return; regenTokens(); setCard(Math.max(0, project.cards.indexOf(made.includes(cur) ? back : cur))); renderSeries(true); autosave(); toast(msg); }
  /* "Ariane copie", then "Ariane copie 2", "Ariane copie 3"… */
  function copyName(name) { const root = name.replace(/ copie( \d+)?$/, ""), has = new Set(project.cards.map(c => c.name)); for (let n = 1; ; n++) { const s = " copie" + (n > 1 ? " " + n : ""), t = root.slice(0, 40 - s.length) + s; if (!has.has(t)) return t; } }
  function deleteCard(i) {
    if (project.cards.length <= 1) { toast("Une série contient au moins une carte"); return; } const c = project.cards[i];
    for (const doc of [c.front, c.back]) for (const l of doc.layers) for (const g of [R, RB, T, PK]) if (g) g.drop(l.id);
    project.cards.splice(i, 1); regenTokens(); setCard(Math.min(i, project.cards.length - 1)); autosave();
    toastUndo("« " + (c.name || "Carte") + " » supprimée.", () => { if (project.cards.includes(c)) return; project.cards.splice(Math.min(i, project.cards.length), 0, c); regenTokens(); setCard(project.cards.indexOf(c)); autosave(); toast("Carte rétablie"); });
  }
  function moveCard(i, dir) { const j = i + dir; if (j < 0 || j >= project.cards.length) return; const cur = curCard(); [project.cards[i], project.cards[j]] = [project.cards[j], project.cards[i]]; project.cardIndex = project.cards.indexOf(cur); regenTokens(); renderSeries(false); autosave(); }
  function recipeOn(l, r) { const keep = ui.baseScale; applyPreset(l, r.preset); ui.baseScale = keep; l.fx.mask = r.mask; l.fx.maskInvert = 0; l.fx.zoneUser = 1; if (r.thr) l.fx.maskThr = r.thr; if (r.accent) { l.fx.accent = 1; l.fx.accentType = r.accent[0]; l.fx.accentMask = r.accent[1]; l.fx.accentColor = ""; } else l.fx.accent = 0; }
  var RARITIES = [
    ["Commune", "impression seule", { preset: "i-none", mask: 0 }],
    ["Peu commune", "vernis sélectif sur le sujet", { preset: "v-gloss", mask: 9 }],
    ["Rare", "holo sur le fond", { preset: "h-rainbow", mask: 7 }],
    ["Super rare", "holo mosaïque à l'intérieur, bordure argent", { preset: "h-mosaic", mask: 1, accent: [1, 2] }],
    ["Ultra rare", "holo gravé et traits argentés", { preset: "h-etched", mask: 0, accent: [1, 10] }],
    ["Secrète", "holo micro-stries et traits dorés", { preset: "h-starlight", mask: 0, accent: [0, 10] }],
    ["Hyper rare", "carton métallisé or", { preset: "h-goldboard", mask: 0 }],
  ];
  function declineRarities() {
    const src = curCard(); const base = src.name.split(" · ")[0]; const li = src.front.layers.indexOf(mainLayer(src)); if (li < 0) { toast("Ajoute d'abord une illustration à la carte"); return; }
    const made = RARITIES.map(([label, , r]) => { const c = cloneCard(src, base + " · " + label); c.rarity = label; recipeOn(c.front.layers[li], r); return c; });
    project.cards.splice(project.cardIndex + 1, 0, ...made); regenTokens(); renderSeries(true); autosave();
    toastUndo(`${made.length} raretés créées à partir de « ${base} ».`, () => { const cur = curCard(); project.cards = project.cards.filter(c => !made.includes(c)); regenTokens(); setCard(Math.max(0, project.cards.indexOf(made.includes(cur) ? src : cur))); autosave(); toast("Versions retirées"); });
  }
  function syncFinishes() {
    const src = curCard(); const srcImgs = src.front.layers.filter(l => l.kind === "image"); if (!srcImgs.length || project.cards.length < 2) { toast("Il faut au moins deux cartes dans la série"); return; }
    const was = []; for (const c of project.cards) if (c !== src) for (const l of c.front.layers) if (l.kind === "image") was.push([c, l, { fx: { ...l.fx }, presetId: l.presetId, picks: l.picks.map(p => [...p]), pickTol: l.pickTol, win: [...l.win], opacity: l.opacity, blend: l.blend }]);
    for (const c of project.cards) { if (c === src) continue; c.front.layers.filter(l => l.kind === "image").forEach((l, i) => { const s = srcImgs[Math.min(i, srcImgs.length - 1)]; const blur = l.fx.blur; const mask = s.fx.mask === 4 ? (l.maskImg ? 4 : 0) : s.fx.mask; l.fx = { ...s.fx, mask }; l.presetId = s.presetId; l.picks = s.picks.map(p => [...p]); l.pickTol = s.pickTol; l.win = [...s.win]; l.opacity = s.opacity; l.blend = s.blend; if (l.src && blur !== l.fx.blur) { l.analysis = analysisFor(l.src, l.fx.blur); l.version++; } }); stale(c); }
    renderSeries(true); autosave();
    toastUndo(`Finitions de « ${src.name} » appliquées à ${project.cards.length - 1} carte${project.cards.length > 2 ? "s" : ""}.`, () => { for (const [c, l, o] of was) { const blur = l.fx.blur; Object.assign(l, o); if (l.src && blur !== l.fx.blur) { l.analysis = analysisFor(l.src, l.fx.blur); l.version++; } stale(c); } renderSeries(true); mockInvalidate(true); ui.dirty = true; autosave(); toast("Finitions d'origine rétablies"); });
  }
  function newCard() {
    if (tooFast("newCard")) return;
    const src = curCard(); const c = cloneCard(src, "Carte " + (project.cards.length + 1)); c.front.layers = []; c.stale = true; c.rarity = ""; c.qty = 1; c.notes = "";
    project.cards.push(c); regenTokens(); renderSeries.focus = [project.cards.length - 1, "name"]; setCard(project.cards.length - 1); autosave(); toastUndo(c.name + " ajoutée. Elle est vide : choisis son illustration.", () => dropCards([c], src, "Carte retirée"));
  }
  function cardsFromFiles(files) {
    const list = [...files].filter(isPic); if (!list.length) { if ([...files].length) toast(NOT_PIC); return; } const tpl = curCard(); let left = list.length, fill = !cardHasArt(tpl); const made = [], bad = [];
    const landed = () => { if (--left > 0) return; regenTokens(); setCard(project.cardIndex); renderSeries(true); autosave(); const n = list.length - bad.length, no = bad.length ? ` ${bad.length === 1 ? `« ${bad[0]} » n'a pas pu être lue` : bad.length + " fichiers n'ont pas pu être lus"}.` : ""; if (!n) { toast(no.trim()); return; } const msg = `${n} image${n > 1 ? "s" : ""} : une carte chacune, avec les finitions de la carte active.` + no; if (made.length) toastUndo(msg, () => dropCards(made, tpl, "Cartes retirées")); else toast(msg); };
    list.forEach(f => loadFile(f, (im, name) => {
      const nm = name.replace(/\.[^.]+$/, "").slice(0, 32); const onTpl = fill; fill = false; const c = onTpl ? tpl : cloneCard(tpl, nm); if (onTpl) { if (/^Carte \d+$/.test(c.name)) c.name = nm; stale(c); }
      let l = mainLayer(c); if (!l) { l = newLayer("image", nm); applyPreset(l, "i-none"); c.front.layers.push(l); }
      setSrc(l, im); delete l.assetId; l.name = nm; fitLayer(l, "cover"); if (l.fx.mask === 4) { const cat = (PRESET_BY_ID[l.presetId] || {}).cat; l.fx.mask = (cat === "foil" || cat === "varnish" || cat === "emboss") ? 10 : 0; l.maskImg = null; }
      if (!onTpl) { project.cards.push(c); made.push(c); } landed();
    }, () => { bad.push(f.name || "image"); landed(); }));
  }
  function finishSummary(c) {
    const names = []; for (const l of c.front.layers) { if (!l.visible) continue; const p = PRESET_BY_ID[l.presetId]; if (p && p.id !== "i-none" && !names.includes(p.label)) names.push(p.label); if (l.fx.accent) { const a = ACCENTS.find(a => a.type === l.fx.accentType); if (a && !names.includes(a.label)) names.push(a.label); } }
    return names.length ? names.join(" + ") : "Impression seule";
  }
  function updateCardNav() { const n = project.cards.length, i = project.cardIndex; { const b = $("#cardNavName"), nm = curCard().name; b.textContent = n > 1 ? `${i + 1}/${n} · ${nm}` : nm; b.title = (n > 1 ? `Carte ${i + 1} sur ${n} : ${nm}. ` : "") + "Ouvrir la série"; } $("#cardPrev").disabled = i <= 0; $("#cardNext").disabled = i >= n - 1; if (ui.page === "atelier") { renderCardList(); renderSheet(); } checkStray(); }
  function syncBacks() { for (const c of project.cards) { if (c.back === project.back) continue; for (const l of c.back.layers) if (l.kind === "back") regen(l); c.stale = true; } }
  /* ---- Série (v67): the cards of the set as a list. One row per card: order, number, thumbnail, name, rarity, copies to print, state, actions ---- */
  const cardQty = c => c.qty == null ? 1 : Math.max(0, c.qty | 0);
  function serieSum() {
    const n = project.cards.length, total = project.cards.reduce((s, c) => s + cardQty(c), 0), d = fmtDims(), L = imposeLayout(project.impose.sheet, d.w, d.h, project.print.bleed), sheets = L.per ? Math.ceil(total / L.per) : 0, fr = v => v.toLocaleString("fr-FR");
    const sheetName = { A4: "A4", A3: "A3", SRA3: "SRA3", LETTER: "Lettre" }[project.impose.sheet] || project.impose.sheet;
    $("#serieSum").innerHTML = `<div><dt>${fr(n)}</dt><dd>carte${n > 1 ? "s" : ""} dans la série</dd></div><div><dt>${fr(total)}</dt><dd>exemplaire${total > 1 ? "s" : ""} à imprimer</dd></div><div title="Estimation : ${L.per || 0} cartes par feuille ${sheetName}, recto verso. La feuille se choisit dans Planche d'imposition."><dt>${L.per ? "≈ " + fr(sheets) : "–"}</dt><dd>feuille${sheets > 1 ? "s" : ""} ${sheetName}${L.per ? ", " + L.per + " cartes par feuille" : ""}</dd></div>`;
    $("#serieCount").textContent = `· ${n}`; $("#serieCurName").textContent = `${pad3(project.cardIndex + 1)} ${curCard().name}`;
    const one = n === 1, empty = !cardHasArt(curCard());
    $("#serieHint").textContent = one && empty ? "Ta série contient une carte, encore vide. Choisis son illustration, puis ajoute les autres cartes ici." : one ? "Ta série contient une seule carte. Ajoute les autres une par une, ou crée-les d'un coup avec « Une carte par image », plus bas." : "La carte active, surlignée, est celle que montrent Illustration, Finitions, Impression et les maquettes. Clique sur une vignette pour en changer.";
  }
  function renderSeries(full) {
    if (typeof railSync === "function") railSync();
    updateCardNav(); if (ui.page !== "serie") return; renderPull();
    const el = $("#contact"), n = project.cards.length; if (document.activeElement !== $("#serieTitle")) $("#serieTitle").value = project.title;
    /* the list is rebuilt: the control that had the focus gets it back */
    let foc = renderSeries.focus || null; renderSeries.focus = null; { const fa = document.activeElement; if (!foc && fa && el.contains(fa) && fa.closest(".srow")) foc = [+fa.closest(".srow").dataset.i, fa.dataset.k]; }
    el.innerHTML = ""; el.setAttribute("role", "list");
    const head = document.createElement("div"); head.className = "srow srow--head"; head.setAttribute("aria-hidden", "true"); head.innerHTML = "<span></span><span>N°</span><span></span><span>Nom</span><span>Rareté</span><span>Exemplaires</span><span>État</span><span></span>"; el.append(head);
    const rar = RARITIES.map(r => r[0]);
    const btn = (cls, html, title, fn, k) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; if (title) { b.title = title; b.setAttribute("aria-label", title); } b.dataset.k = k; b.addEventListener("click", fn); return b; };
    const open = (i, p) => { if (i !== project.cardIndex) setCard(i); setPage(p); };
    project.cards.forEach((c, i) => {
      const has = cardHasArt(c), cur = i === project.cardIndex, nm = c.name || "Carte " + (i + 1);
      if (has && (full || c.pre == null)) { try { c.pre = swapCard(c, () => preflightItems(true).filter(it => it.level === "warn").length); } catch (e) { c.pre = 0; } }
      const row = document.createElement("div"); row.className = "srow" + (has ? "" : " is-empty"); row.dataset.i = i; row.setAttribute("role", "listitem"); if (cur) row.setAttribute("aria-current", "true");
      const ord = document.createElement("span"); ord.className = "srow__ord"; const up = btn("", ICO("up", 1), "Monter « " + nm + " » dans la série", () => { renderSeries.focus = [i - 1, "up"]; moveCard(i, -1); }, "up"), dn = btn("", ICO("down", 1), "Descendre « " + nm + " » dans la série", () => { renderSeries.focus = [i + 1, "down"]; moveCard(i, 1); }, "down"); up.disabled = i === 0; dn.disabled = i === n - 1; ord.append(up, dn);
      const num = document.createElement("span"); num.className = "srow__num"; num.textContent = pad3(i + 1);
      const img = btn("srow__img", "", cur ? "Carte active" : "Rendre « " + nm + " » active", () => { if (i !== project.cardIndex) setCard(i); }, "img"); img.setAttribute("aria-pressed", String(cur)); img.addEventListener("dblclick", () => open(i, has ? "atelier" : "image"));
      if (has) thumbOn(img, c); else img.innerHTML = ICO("image");
      const main = document.createElement("div"); main.className = "srow__main";
      const name = document.createElement("input"); name.type = "text"; name.className = "srow__name"; name.maxLength = 40; name.value = c.name; name.dataset.k = "name"; name.setAttribute("aria-label", "Nom de la carte " + pad3(i + 1)); name.autocomplete = "off";
      name.addEventListener("input", () => { c.name = name.value; updateCardNav(); if (cur) $("#serieCurName").textContent = `${pad3(i + 1)} ${c.name}`; }); name.addEventListener("change", () => { if (!name.value.trim()) { c.name = name.value = "Carte " + (i + 1); updateCardNav(); if (cur) $("#serieCurName").textContent = `${pad3(i + 1)} ${c.name}`; } regenTokens(); autosave(); });
      const sub = document.createElement("span"); sub.className = "srow__sub"; if (cur) { const t = document.createElement("em"); t.textContent = "Carte active"; sub.append(t); }
      if (has) { const f = document.createElement("span"); f.textContent = f.title = finishSummary(c); sub.append(f); } else sub.append(btn("link-btn", "Choisir son illustration " + ICO("right", 1), "", () => open(i, "image"), "pick"));
      main.append(name, sub);
      const rt = document.createElement("span"); rt.className = "rtag"; const ri = rar.indexOf(c.rarity || ""); rt.dataset.rar = ri; const dot = document.createElement("i"); const sel = document.createElement("select"); sel.dataset.k = "rar"; sel.setAttribute("aria-label", "Rareté de « " + nm + " »");
      for (const [v, t] of [["", "Sans rareté"], ...rar.map(r => [r, r])]) { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.append(o); } if (c.rarity && ri < 0) { const o = document.createElement("option"); o.value = c.rarity; o.textContent = c.rarity; sel.append(o); } sel.value = c.rarity || "";
      sel.addEventListener("change", () => { c.rarity = sel.value; rt.dataset.rar = rar.indexOf(c.rarity); renderPull(); mockInvalidate(true); autosave(); }); rt.append(dot, sel);
      const ql = document.createElement("label"); ql.className = "srow__qty"; const qi = document.createElement("input"); qi.type = "number"; qi.min = "0"; qi.max = "999999"; qi.step = "1"; qi.value = cardQty(c); qi.dataset.k = "qty"; qi.setAttribute("aria-label", "Exemplaires à imprimer de « " + nm + " »"); const qs = document.createElement("span"); qs.textContent = "ex.";
      qi.addEventListener("change", () => { c.qty = clamp(Math.round(+qi.value || 0), 0, 999999); qi.value = c.qty; serieSum(); renderImposition(); autosave(); }); ql.append(qi, qs);
      const st = !has ? btn("stag none", "<i></i>Vide", "Sans illustration : la choisir", () => open(i, "image"), "st") : c.pre ? btn("stag warn", "<i></i>À vérifier", c.pre + " point" + (c.pre > 1 ? "s" : "") + " à vérifier avant impression : ouvrir le contrôle", () => open(i, "plans"), "st") : btn("stag ok", "<i></i>Prête", "Prête pour l'impression : ouvrir Impression", () => open(i, "plans"), "st");
      const acts = document.createElement("span"); acts.className = "srow__acts";
      acts.append(btn("btn small", ICO("image", 1) + "<span>Illustration</span>", "Ouvrir « " + nm + " » dans Illustration", () => open(i, "image"), "aimg"));
      const fb = btn("btn small", ICO("atelier", 1) + "<span>Finitions</span>", has ? "Ouvrir « " + nm + " » dans Finitions" : "Choisis d'abord une illustration", () => open(i, "atelier"), "afx"); fb.disabled = !has; acts.append(fb);
      acts.append(btn("srow__ic", ICO("copy", 1), "Dupliquer « " + nm + " »", () => { renderSeries.focus = [i + 1, "name"]; duplicateCard(i); }, "dup"));
      const del = btn("srow__ic", ICO("trash", 1), n > 1 ? "Supprimer « " + nm + " »" : "Une série contient au moins une carte", () => { renderSeries.focus = [Math.min(i, n - 2), "img"]; deleteCard(i); }, "del"); del.disabled = n <= 1; acts.append(del);
      row.append(ord, num, img, main, rt, ql, st, acts); el.append(row);
    });
    const add = document.createElement("button"); add.type = "button"; add.className = "srow-add"; add.innerHTML = ICO("plus", 1) + " Ajouter une carte"; add.dataset.k = "add"; add.addEventListener("click", newCard); el.append(add);
    if (foc) { const r = el.querySelector('.srow[data-i="' + foc[0] + '"]'); let t = r && r.querySelector('[data-k="' + foc[1] + '"]'); if (t && t.disabled) t = r.querySelector('[data-k="' + (foc[1] === "up" ? "down" : foc[1] === "down" ? "up" : "img") + '"]'); if (t) { t.focus({ preventScroll: foc[1] !== "name" }); if (foc[1] === "name" && t.select) t.select(); } }
    serieSum(); renderImposition();
  }
  function renderImposition() {
    const d = fmtDims(); const o = project.impose; const L = imposeLayout(o.sheet, d.w, d.h, project.print.bleed); const who = (o.what === "card" ? [curCard()] : project.cards).filter(cardHasArt), slotOf = []; for (const c of who) for (let k = Math.min(sheetCopies(c), L.per - slotOf.length); k > 0; k--) slotOf.push(project.cards.indexOf(c) + 1); const count = who.reduce((t, c) => t + sheetCopies(c), 0); const sheetsN = L.per ? Math.ceil(count / L.per) : 0;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.pw} ${L.ph}" width="${L.pw > L.ph ? 300 : 210}" role="img" aria-label="Aperçu de la planche"><rect width="${L.pw}" height="${L.ph}" fill="#fff" stroke="#cfc9bb"/>`;
    for (let k = 0; k < L.per; k++) { const col = k % L.cols, row = Math.floor(k / L.cols); const x = L.x0 + col * L.cw, y = L.y0 + row * L.ch; const on = k < count; svg += `<rect x="${x}" y="${y}" width="${L.cw}" height="${L.ch}" fill="${on ? "#ffe3c4" : "#f3f1ea"}"/><rect x="${x + L.b}" y="${y + L.b}" width="${L.w}" height="${L.h}" rx="${d.r}" fill="${on ? "#f47a1a" : "#e2ded3"}"/>`; if (on) svg += `<text x="${x + L.cw / 2}" y="${y + L.ch / 2 + 4}" font-size="11" font-family="Figtree, sans-serif" font-weight="700" text-anchor="middle" fill="#241300">${pad3(slotOf[k])}</text>`; }
    for (const [x1, y1, x2, y2] of cropLines(L)) svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1c1a16" stroke-width="0.5"/>`;
    $("#impPreview").innerHTML = svg + "</svg>";
    $("#impNote").textContent = L.per ? `${L.cols} × ${L.rows} = ${L.per} cartes par feuille ${L.pw > L.ph ? "(paysage)" : "(portrait)"} · ${count} carte${count > 1 ? "s" : ""} à monter · ${sheetsN} feuille${sheetsN > 1 ? "s" : ""}${o.back ? " recto verso" : ""}. Traits de coupe sur chaque ligne de coupe, gouttière de ${2 * L.b} mm entre les cartes.` : "La carte est trop grande pour cette feuille : choisis un format de feuille plus grand.";
  }
  function fabricationSteps() {
    const steps = []; const front = project.front, back = project.back; const hasBack = back.layers.some(l => l.visible && l.src); steps.push("Impression quadri CMJN " + (hasBack ? "recto verso" : "recto"));
    const procs = new Set([...procsOf(front), ...(hasBack ? procsOf(back) : [])]);
    if (procs.has("holo")) steps.push("Support ou film holographique, avec blanc de soutien sélectif sous les zones mates");
    if (procs.has("ink")) steps.push("Encre spéciale : un groupe d'impression supplémentaire");
    if (procs.has("foil")) { const tints = new Set(); for (const doc of [front, back]) for (const l of doc.layers) { if (!l.visible) continue; const p = PRESET_BY_ID[l.presetId]; if (p && p.cat === "foil") tints.add(p.label.replace(/^Dorure /, "")); if (l.fx.accent && ACCENT_PROCESS(l.fx.accentType) === "foil") { const a = ACCENTS.find(a => a.type === l.fx.accentType); if (a) tints.add(a.label.toLowerCase()); } } steps.push(`Dorure à chaud : ${tints.size} film${tints.size > 1 ? "s" : ""} (${[...tints].join(", ")}), un cliché par film`); }
    if (procs.has("emboss")) steps.push("Embossage : une forme et sa contre-forme");
    if (procs.has("varnish")) steps.push("Vernis sélectif : un écran de sérigraphie");
    steps.push("Laminage " + ({ gloss: "brillant", satin: "satiné", matte: "mat", none: "aucun" })[project.coatKind]); const d = fmtDims(); steps.push(`Découpe à la forme, angles r ${d.r} mm` + (project.edge ? ", puis teinte de tranche" : ""));
    return steps;
  }

  /* ---- preflight helpers ---- */
  /* share of a process plate that is thinner than 0.3 mm: binary opening with a 3 px square at 10 px/mm */
  function thinRatio(doc, prc) {
    const d = fmtDims(); const m = processMaskCanvas(doc, prc, d.w, d.h, 0, 254); if (!m) return null; const w = m.width, h = m.height; const px = m.getContext("2d").getImageData(0, 0, w, h).data; const n = w * h; const a = new Uint8Array(n); let total = 0;
    for (let i = 0; i < n; i++) if (px[i * 4] > 127) { a[i] = 1; total++; } if (total < 60) return null;
    const er = new Uint8Array(n); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (a[i] && a[i - 1] && a[i + 1] && a[i - w] && a[i + w] && a[i - w - 1] && a[i - w + 1] && a[i + w - 1] && a[i + w + 1]) er[i] = 1; }
    let kept = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (a[i] && (er[i] || er[i - 1] || er[i + 1] || er[i - w] || er[i + w] || er[i - w - 1] || er[i - w + 1] || er[i + w - 1] || er[i + w + 1])) kept++; }
    return 1 - kept / total;
  }
  function alphaBox(l) {
    if (l._bb && l._bb.v === l.version) return l._bb.box; const w = 250, h = Math.max(8, Math.round(250 * l.h / l.w)); const [c, x] = cv(w, h); x.drawImage(l.src, 0, 0, w, h); const px = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) if (px[(y * w + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const box = x1 < 0 ? null : [x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h]; l._bb = { v: l.version, box }; return box;
  }
  /* card, when given: that card, and only what is known without drawing it (definition, bleed, hidden layers) */
  function preflightItems(quick, card) {
    const d = fmtDims(); const b = project.print.bleed, safe = project.print.safe; const items = []; const add = (level, text) => items.push({ level, text });
    for (const [face, doc] of [["Recto", card ? card.front : project.front], ["Verso", card ? card.back : project.back]]) {
      const imgs = doc.layers.filter(l => l.kind === "image" && l.visible && l.src);
      if (!imgs.length) add(face === "Recto" ? "warn" : "ok", `${face} : ${face === "Recto" ? "aucune illustration importée" : "pas d'image, motif généré"}`);
      for (const l of imgs) {
        const wmm = l.scale * d.w; const dpi = l.w / (wmm / 25.4); add(dpi >= 300 ? "ok" : "warn", `${face} · « ${l.name} » : ${Math.round(dpi)} dpi à l'impression (${l.w} × ${l.h} px)` + (dpi >= 300 ? "" : ". Vise 300 dpi ou plus"));
        const hmm = wmm * l.h / l.w; const covers = wmm >= d.w + 2 * b - 0.01 && hmm >= d.h + 2 * b - 0.01 && Math.abs(l.x - 0.5) * d.w <= (wmm - d.w - 2 * b) / 2 + 0.01 && Math.abs(l.y - 0.5) * d.h <= (hmm - d.h - 2 * b) / 2 + 0.01; if (l === imgs[0]) add(covers ? "ok" : "warn", covers ? `${face} · le visuel couvre le fond perdu de ${b} mm` : `${face} · le visuel ne couvre pas le fond perdu (${b} mm) : agrandis-le dans Illustration, panneau « Cadrer »`);
        if (!card && l.analysis && l.analysis.data) { const px = l.analysis.data; let hot = 0, tot = 0; for (let i = 0; i < px.length; i += 16) { const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]); tot++; if (mx > 232 && (mx - mn) / mx > 0.88) hot++; } const r = hot / Math.max(1, tot); if (r > 0.06) add("warn", `${face} · « ${l.name} » : ${Math.round(r * 100)} % de couleurs très saturées, plus ternes une fois imprimées en CMJN. Vérifie avec « Couleurs imprimées » (touche P dans Finitions)`); }
      }
      for (const l of doc.layers) {
        if (!l.visible) { add("info", `${face} · calque « ${l.name} » masqué : il ne sera pas exporté`); continue; }
        if (!card && (l.kind === "text" || l.kind === "badge") && l.src && !l.rot) { const bb = alphaBox(l); if (bb) { const x0 = l.x + (bb[0] - 0.5) * l.scale, x1 = l.x + (bb[2] - 0.5) * l.scale, y0 = l.y + (bb[1] - 0.5) * l.scale, y1 = l.y + (bb[3] - 0.5) * l.scale; const sx = safe / d.w, sy = safe / d.h; const inside = x0 >= sx && x1 <= 1 - sx && y0 >= sy && y1 <= 1 - sy; add(inside ? "ok" : "warn", inside ? `${face} · « ${l.name} » est dans la zone de sécurité` : `${face} · « ${l.name} » dépasse la zone de sécurité de ${safe} mm : il risque d'être coupé`); } }
      }
      if (T && !card) for (const prc of procsOf(doc)) { if (prc !== "foil" && prc !== "varnish" && prc !== "emboss") continue; let r = null; try { r = thinRatio(doc, prc); } catch (e) { r = null; } if (r == null) continue; const nm = { foil: "dorure", varnish: "vernis", emboss: "embossage" }[prc]; add(r > 0.25 ? "warn" : "ok", r > 0.25 ? `${face} · ${nm} : ${Math.round(r * 100)} % de la zone est plus fine que 0,3 mm et risque de mal marquer. Épaissis-la dans l'éditeur de zone (Dilater)` : `${face} · ${nm} : traits d'au moins 0,3 mm`); }
    }
    if (!quick) { add(safe >= 2 ? "ok" : "warn", `Sécurité ${safe} mm` + (safe >= 2 ? "" : " : 3 mm recommandés")); add(b >= 2 ? "ok" : "warn", `Fond perdu ${b} mm` + (b >= 2 ? "" : " : 3 mm recommandés")); }
    return items;
  }

  /* ---- before / after slider ---- */
  function updateCmp() {
    card.classList.toggle("comparing", !!ui.compare); $("#cmpBtn").setAttribute("aria-pressed", String(!!ui.compare)); const selEl = $("#cmpWith"); $("#cmpBar").hidden = !ui.compare; if (!ui.compare || !T) return;
    const opts = [["art", "Sans finition"]].concat(project.cards.filter(c => c !== curCard()).map(c => ["card:" + c.id, "Carte : " + c.name])); if (!opts.some(o => o[0] === ui.cmpWith)) ui.cmpWith = "art";
    selEl.innerHTML = ""; for (const [v, t] of opts) { const o = document.createElement("option"); o.value = v; o.textContent = t; selEl.append(o); } selEl.value = ui.cmpWith;
    const back = ui.face === "back"; const px = Math.max(300, Math.min(1400, Math.round(card.clientWidth * Math.min(window.devicePixelRatio || 1, 2)))); const a = aspect(); let url, label; { const w = ui.cmpWith === "art" ? curDoc() : (o => back ? o.back : o.front)(project.cards.find(c => "card:" + c.id === ui.cmpWith)); if (!docReady(w, { view: ui.cmpWith === "art" ? 1 : 0, viewAll: true })) { clearTimeout(updateCmp.t); updateCmp.t = setTimeout(updateCmp, 60); return; } }
    if (ui.cmpWith === "art") { thumbCanvas.width = px; thumbCanvas.height = Math.round(px / a); T.renderDoc(curDoc(), { pointer: [0.5, 0.5], tilt: [0, 0], aspect: a, intensity: 1, seed: ui.seed, selectedId: null, view: 1, viewAll: true, proof: ui.proof }); url = thumbCanvas.toDataURL("image/jpeg", 0.92); label = "Sans finition"; }
    else { const c = project.cards.find(c => "card:" + c.id === ui.cmpWith); url = snapshotDoc(back ? c.back : c.front, px, [0.35, 0.3], [0, 0], { proof: ui.proof, glare: glareO() }); label = c.name; }
    $(back ? "#cmpBack" : "#cmpFront").src = url; $("#cmpTagL").textContent = label; $("#cmpTagR").textContent = ui.cmpWith === "art" ? "Avec finition" : curCard().name;
  }
  function toggleCompare() { ui.compare = !ui.compare; if (ui.compare && !card.style.getPropertyValue("--cmp")) card.style.setProperty("--cmp", "50%"); updateCmp(); }
  function toggleProof() { ui.proof = !ui.proof; bench.classList.toggle("proofing", ui.proof); $("#proofBtn").setAttribute("aria-pressed", String(ui.proof)); if (ui.compare) updateCmp(); ui.dirty = true; if (ui.proof) toast("Épreuve papier : couleurs CMJN simulées sur l'image imprimée, les reflets restent ceux des finitions"); }
  (function () {
    const h = $("#cmpHandle"); let drag = false; const setPos = x => { const r = card.getBoundingClientRect(); card.style.setProperty("--cmp", clamp((x - r.left) / r.width * 100, 2, 98).toFixed(1) + "%"); };
    h.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); drag = true; h.setPointerCapture(e.pointerId); setPos(e.clientX); });
    h.addEventListener("pointermove", e => { if (drag) { e.stopPropagation(); setPos(e.clientX); } });
    const end = e => { if (drag) { drag = false; e.stopPropagation(); } }; h.addEventListener("pointerup", end); h.addEventListener("pointercancel", end);
    h.addEventListener("keydown", e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); e.stopPropagation(); const cur = parseFloat(card.style.getPropertyValue("--cmp")) || 50; card.style.setProperty("--cmp", clamp(cur + (e.key === "ArrowLeft" ? -4 : 4), 2, 98) + "%"); });
    $("#cmpBtn").addEventListener("click", toggleCompare); $("#cmpStop").addEventListener("click", toggleCompare); $("#cmpBar").addEventListener("pointerdown", e => e.stopPropagation()); $("#viewsPop").addEventListener("click", e => { if (e.target.closest("button")) $("#viewsPop").hidden = true; }); $("#cmpWith").addEventListener("change", e => { ui.cmpWith = e.target.value; updateCmp(); }); $("#proofBtn").addEventListener("click", toggleProof);
  })();

  /* ---- hook called after every committed change ---- */
  var commitTimer = null;
  function onCommit() { clearTimeout(commitTimer); commitTimer = setTimeout(() => { if (ui.page === "image") imgSync(); if (ui.page === "creation") crList(); const c = curCard(); if (c) { stale(c); } if (ui.compare) updateCmp(); if (ui.page === "serie") renderSeries(false); if (ui.page === "plans") renderPreflight(); if (ui.page === "atelier") { renderCardList(); renderSheet(); } railSync(); mockInvalidate(false); }, 300); }

  /* ================= zone editor (full screen) ================= */
  var ME = { layer: null, w: 0, h: 0, mask: null, mx: null, px: null, tool: "brush", mode: "add", size: 44, hard: 0.85, tol: 0.18, contig: true, view: "over", undo: [], drawing: false, last: null, rect0: null, zoom: 1 };
  function meAlpha() { const d = ME.mx.getImageData(0, 0, ME.w, ME.h).data; const a = new Uint8ClampedArray(ME.w * ME.h); for (let i = 0, j = 3; i < a.length; i++, j += 4) a[i] = d[j]; return a; }
  function mePut(a) { const im = ME.mx.createImageData(ME.w, ME.h); const d = im.data; for (let i = 0, j = 0; i < a.length; i++, j += 4) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = a[i]; } ME.mx.putImageData(im, 0, 0); }
  function mePush() { ME.undo.push(meAlpha()); if (ME.undo.length > 12) ME.undo.shift(); }
  function meUndo() { const a = ME.undo.pop(); if (a) { mePut(a); meRender(); meStats(); } else toast("Rien à annuler"); }
  function meRender() {
    const x = $("#meOv").getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, ME.w, ME.h); if (ME.view === "img") return;
    if (ME.view === "mask") { x.fillStyle = "#000"; x.fillRect(0, 0, ME.w, ME.h); x.drawImage(ME.mask, 0, 0); return; }
    x.drawImage(ME.mask, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#ff7a1a"; x.fillRect(0, 0, ME.w, ME.h); x.globalCompositeOperation = "source-over"; meHoverDraw(x);
  }
  function meStats() { const a = meAlpha(); let s = 0; for (let i = 0; i < a.length; i += 4) s += a[i]; const pct = s / 255 / (a.length / 4) * 100; $("#meInfo").textContent = `Zone : ${pct < 10 ? pct.toFixed(1).replace(".", ",") : Math.round(pct)} % de l'illustration. Orange = finition appliquée.`; }
  function meFit() { const st = $("#meStage"); const aw = Math.max(120, st.clientWidth - 40), ah = Math.max(120, st.clientHeight - 40); const k = Math.min(aw / ME.w, ah / ME.h) * ME.zoom; const wrap = $("#meWrap"); wrap.style.width = Math.round(ME.w * k) + "px"; wrap.style.height = Math.round(ME.h * k) + "px"; }
  function meFromLum(source) { const [c, x] = cv(ME.w, ME.h); x.fillStyle = "#000"; x.fillRect(0, 0, ME.w, ME.h); x.drawImage(source, 0, 0, ME.w, ME.h); const z = x.getImageData(0, 0, ME.w, ME.h).data; const a = new Uint8ClampedArray(ME.w * ME.h); for (let i = 0, j = 0; i < a.length; i++, j += 4) a[i] = z[j]; return a; }
  function meZoneAlpha(mode, invert) {
    const l = ME.layer; const la = l.w / l.h; thumbCanvas.width = ME.w; thumbCanvas.height = ME.h; const temp = { ...l, x: 0.5, y: 0.5, scale: 1, rot: 0, opacity: 1, blend: "normal", visible: true, fx: { ...l.fx, mask: mode, maskInvert: invert ? 1 : 0, accent: 0 } };
    T.renderDoc({ stock: "#000000", layers: [temp], coat: 0 }, { pointer: [0.5, 0.5], tilt: [0, 0], aspect: la, intensity: 1, seed: ui.seed, selectedId: null, view: 9, viewAll: true, clearColor: [0, 0, 0], noCoat: true });
    return meFromLum(thumbCanvas);
  }
  function meZone(mode) { if (!T) return; mePush(); const z = meZoneAlpha(mode, 0); const a = meAlpha(); const add = ME.mode === "add"; for (let i = 0; i < a.length; i++) a[i] = add ? Math.max(a[i], z[i]) : Math.min(a[i], 255 - z[i]); mePut(a); meRender(); meStats(); }
  function meStamp(x, y) {
    const r = ME.size / 2; const g = ME.mx; g.globalCompositeOperation = ME.mode === "add" ? "source-over" : "destination-out";
    if (ME.hard >= 0.98) g.fillStyle = "#fff"; else { const gr = g.createRadialGradient(x, y, r * ME.hard, x, y, r); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; }
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.globalCompositeOperation = "source-over";
  }
  function meLine(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.ceil(d / Math.max(1, ME.size / 6))); for (let i = 1; i <= n; i++) meStamp(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); }
  /* Shapes: the illustration is cut along its contours into closed regions. A click, or a drag across several, adds or removes whole regions. */
  function meShapes() {
    const w = ME.w, h = ME.h, n = w * h, px = ME.px, key = ME.tol.toFixed(2); if (ME.shapes && ME.shapes.key === key) return ME.shapes;
    const { lab, count } = segmentRegions(px, w, h, ME.tol);
    const box = new Int32Array(count * 4); for (let k = 0; k < count; k++) { box[k * 4] = w; box[k * 4 + 1] = h; } for (let i = 0; i < n; i++) { const L = lab[i]; if (L < 0) continue; const x = i % w, y = (i - x) / w, o = L * 4; if (x < box[o]) box[o] = x; if (y < box[o + 1]) box[o + 1] = y; if (x > box[o + 2]) box[o + 2] = x; if (y > box[o + 3]) box[o + 3] = y; }
    return (ME.shapes = { key, lab, count, box });
  }
  const meLabAt = (x, y) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= ME.w || y >= ME.h) return -1; return meShapes().lab[y * ME.w + x]; };
  function meShapeAt(x, y) { const L = meLabAt(x, y); if (L < 0 || (ME.shapeDone && ME.shapeDone.has(L))) return; if (ME.shapeDone) ME.shapeDone.add(L); const S = ME.shapes, w = ME.w, o = L * 4, a = meAlpha(), val = ME.mode === "add" ? 255 : 0; for (let yy = S.box[o + 1]; yy <= S.box[o + 3]; yy++) for (let xx = S.box[o]; xx <= S.box[o + 2]; xx++) { const i = yy * w + xx; if (S.lab[i] === L) a[i] = val; } mePut(a); meRender(); meStats(); }
  function meShapeHover(x, y) { const L = meLabAt(x, y); if (L === ME.hoverLab) return; ME.hoverLab = L; meRender(); }
  function meHoverDraw(x) { const L = ME.hoverLab, S = ME.shapes; if (ME.tool !== "shape" || L == null || L < 0 || !S || ME.view === "mask") return; const o = L * 4, bx = S.box[o], by = S.box[o + 1], bw = S.box[o + 2] - bx + 1, bh = S.box[o + 3] - by + 1; if (bw < 1 || bh < 1) return; const [c, cx] = cv(bw, bh), im = cx.createImageData(bw, bh), d = im.data, w = ME.w;
    for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) if (S.lab[(by + yy) * w + bx + xx] === L) { const j = (yy * bw + xx) * 4; d[j] = 40; d[j + 1] = 150; d[j + 2] = 255; d[j + 3] = 105; } cx.putImageData(im, 0, 0); x.drawImage(c, bx, by); }
  function meWand(x0, y0) {
    const w = ME.w, h = ME.h, px = ME.px; x0 = Math.floor(x0); y0 = Math.floor(y0); if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return; mePush();
    const i0 = (y0 * w + x0) * 4; const r0 = px[i0], g0 = px[i0 + 1], b0 = px[i0 + 2], a0 = px[i0 + 3]; const tol = ME.tol * 255 * 1.2; const tol2 = tol * tol * 3;
    const match = i => { const j = i * 4; const dr = px[j] - r0, dg = px[j + 1] - g0, db = px[j + 2] - b0, da = px[j + 3] - a0; return dr * dr + dg * dg + db * db + da * da <= tol2; };
    const a = meAlpha(); const val = ME.mode === "add" ? 255 : 0;
    if (!ME.contig) { for (let i = 0; i < w * h; i++) if (match(i)) a[i] = val; }
    else { const seen = new Uint8Array(w * h); const stack = new Int32Array(w * h); let sp = 0; stack[sp++] = y0 * w + x0; seen[y0 * w + x0] = 1;
      while (sp) { const i = stack[--sp]; a[i] = val; const x = i % w, y = (i - x) / w;
        if (x > 0 && !seen[i - 1] && match(i - 1)) { seen[i - 1] = 1; stack[sp++] = i - 1; } if (x < w - 1 && !seen[i + 1] && match(i + 1)) { seen[i + 1] = 1; stack[sp++] = i + 1; }
        if (y > 0 && !seen[i - w] && match(i - w)) { seen[i - w] = 1; stack[sp++] = i - w; } if (y < h - 1 && !seen[i + w] && match(i + w)) { seen[i + w] = 1; stack[sp++] = i + w; } } }
    mePut(a); meRender(); meStats();
  }
  function boxBlurU8(a, w, h, r) {
    const t = new Float32Array(a.length), o = new Uint8ClampedArray(a.length); const n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const row = y * w; for (let x = -r; x <= r; x++) s += a[row + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[row + x] = s / n; s += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    return o;
  }
  function meMorph(kind) {
    mePush(); const w = ME.w, h = ME.h; let a = meAlpha(); const r = 3;
    if (kind === "soft") a = boxBlurU8(a, w, h, r);
    else if (kind === "invert") { for (let i = 0; i < a.length; i++) a[i] = 255 - a[i]; }
    else if (kind === "fill") a.fill(255); else if (kind === "clear") a.fill(0);
    else { const grow = kind === "grow"; const t = new Uint8ClampedArray(a.length);
      for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) { let v = a[o + x]; const k1 = Math.min(w - 1, x + r); for (let k = Math.max(0, x - r); k <= k1; k++) { const q = a[o + k]; if (grow ? q > v : q < v) v = q; } t[o + x] = v; } }
      for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let v = t[y * w + x]; const k1 = Math.min(h - 1, y + r); for (let k = Math.max(0, y - r); k <= k1; k++) { const q = t[k * w + x]; if (grow ? q > v : q < v) v = q; } a[y * w + x] = v; } }
    mePut(a); meRender(); meStats();
  }
  function openMaskEditor(...args) {
    { const l0 = sel(); if (l0 && l0.src && l0.analysis && l0.analysis.pending) { if (!openMaskEditor.wait) { openMaskEditor.wait = true; toast("Lecture des contours de l'image…"); anWhen(l0.analysis, () => { openMaskEditor.wait = false; if (sel() === l0) openMaskEditor(...args); }); } return; } } /* the editor reads the subject and the contours of the picture */
    const l = sel(); if (!l || !l.src) { toast("Importe d'abord une illustration"); return; } if (!T) { toast("WebGL indisponible"); return; }
    setBrush(false); setPicking(0); closeMenus(); ME.shapes = null; ME.hoverLab = -1; ME.tool = "shape"; for (const b of $$("#meTools [data-tool]")) b.setAttribute("aria-pressed", String(b.dataset.tool === "shape")); ME.layer = l; ME.w = 1024; ME.h = Math.max(16, Math.round(1024 * l.h / l.w)); ME.undo = []; ME.zoom = 1; $("#meZoom").value = 100; $("#o-meZoom").value = "100%";
    const imgC = $("#meImg"), ov = $("#meOv"); imgC.width = ov.width = ME.w; imgC.height = ov.height = ME.h; const ix = imgC.getContext("2d", { willReadFrequently: true }); ix.clearRect(0, 0, ME.w, ME.h); ix.drawImage(l.src, 0, 0, ME.w, ME.h); ME.px = ix.getImageData(0, 0, ME.w, ME.h).data;
    const [m, mx] = cv(ME.w, ME.h); ME.mask = m; ME.mx = mx;
    ME.target = arguments[0] === "relief" ? "relief" : arguments[0] === "subject" ? "subject" : "zone"; /* the same editor paints the zone of the finish or the zone of its relief */
    if (ME.target === "subject") mePut(meFromLum(l.analysis.canvas2)); else if (ME.target === "relief") { if (arguments[1] === "detect") mePut(meZoneAlpha(9, 0)); else if (l.reliefImg) mePut(meFromLum(l.reliefImg)); else if (l.fx.reliefZone === 2) mePut(meZoneAlpha(10, 0)); else if (l.fx.reliefZone === 1) mePut(meZoneAlpha(9, 0)); }
    else if (l.fx.mask === 4 && l.maskImg) mePut(meFromLum(l.maskImg)); else if (l.fx.mask !== 0 && l.fx.mask !== 4) mePut(meZoneAlpha(l.fx.mask, l.fx.maskInvert));
    const p = PRESET_BY_ID[l.presetId]; $("#meTitle").textContent = `${l.name} · ${p ? p.label : ""}` + ({ relief: " · zone du relief", subject: " · sujet de l'illustration" }[ME.target] || ""); $("#meApply").textContent = ({ relief: "Appliquer au relief", subject: "Appliquer au sujet" }[ME.target] || "Appliquer la zone"); $("#maskEditor").hidden = false; dialogIn($("#meApply")); document.documentElement.style.overflow = "hidden"; meFit(); meRender(); meStats();
  }
  function closeMaskEditor() { const was = !$("#maskEditor").hidden; $("#maskEditor").hidden = true; if (was) dialogOut(); document.documentElement.style.overflow = ""; ME.layer = null; ME.undo = []; ME.px = null; }
  function applyMaskEditor() {
    const l = ME.layer; if (!l) return; const [c, x] = cv(ME.w, ME.h); x.fillStyle = "#000"; x.fillRect(0, 0, ME.w, ME.h); x.drawImage(ME.mask, 0, 0); c.dataset.brush = "1";
    if (ME.target === "subject") { setSubject(l.src, c); closeMaskEditor(); syncInspector(); refreshLayers(); invalidateThumbs(); autosave(); toast("Sujet corrigé. Les finitions posées sur « Sujet » ou « Fond » le suivent"); return; }
    const rel = ME.target === "relief"; if (rel) { l.reliefImg = c; l.reliefVersion = (l.reliefVersion || 0) + 1; l.fx.reliefZone = 3; } else { l.maskImg = c; l.maskVersion++; l.fx.mask = 4; l.fx.maskInvert = 0; l.fx.zoneUser = 1; } closeMaskEditor(); syncInspector(); refreshLayers(); invalidateThumbs(); ui.dirty = true; commit(); toast(rel ? "Zone du relief appliquée" : "Zone appliquée au calque");
  }
  (function () {
    const wrap = $("#meWrap"), cur = $("#meCursor"), rectEl = $("#meRect");
    const pos = e => { const r = wrap.getBoundingClientRect(); return [(e.clientX - r.left) * ME.w / r.width, (e.clientY - r.top) * ME.h / r.height, r]; };
    wrap.addEventListener("pointerdown", e => { if (!ME.layer) return; e.preventDefault(); const [x, y] = pos(e); if (ME.tool === "wand") { meWand(x, y); return; } if (ME.tool === "shape") { mePush(); ME.drawing = true; ME.shapeDone = new Set(); wrap.setPointerCapture(e.pointerId); meShapeAt(x, y); return; } mePush(); ME.drawing = true; wrap.setPointerCapture(e.pointerId); if (ME.tool === "brush") { meStamp(x, y); ME.last = [x, y]; meRender(); } else ME.rect0 = [x, y]; });
    wrap.addEventListener("pointermove", e => {
      if (!ME.layer) return; const [x, y, r] = pos(e); const k = r.width / ME.w; cur.style.left = (e.clientX - r.left) + "px"; cur.style.top = (e.clientY - r.top) + "px"; const dsz = ME.tool === "brush" ? Math.max(4, ME.size * k) : 12; cur.style.width = cur.style.height = dsz + "px"; cur.hidden = false;
      if (ME.tool === "shape") { if (ME.drawing) meShapeAt(x, y); else meShapeHover(x, y); return; }
      if (!ME.drawing) return;
      if (ME.tool === "brush") { meLine(ME.last, [x, y]); ME.last = [x, y]; meRender(); }
      else if (ME.rect0) { rectEl.hidden = false; rectEl.style.left = Math.min(ME.rect0[0], x) * k + "px"; rectEl.style.top = Math.min(ME.rect0[1], y) * k + "px"; rectEl.style.width = Math.abs(x - ME.rect0[0]) * k + "px"; rectEl.style.height = Math.abs(y - ME.rect0[1]) * k + "px"; }
    });
    const end = e => { if (!ME.drawing) return; ME.drawing = false; if (ME.tool === "rect" && ME.rect0) { const [x, y] = pos(e); const rx = Math.min(ME.rect0[0], x), ry = Math.min(ME.rect0[1], y), rw = Math.abs(x - ME.rect0[0]), rh = Math.abs(y - ME.rect0[1]); if (ME.mode === "add") { ME.mx.fillStyle = "#fff"; ME.mx.fillRect(rx, ry, rw, rh); } else ME.mx.clearRect(rx, ry, rw, rh); rectEl.hidden = true; ME.rect0 = null; meRender(); } meStats(); };
    wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end); wrap.addEventListener("pointerleave", () => { cur.hidden = true; if (ME.hoverLab >= 0) { ME.hoverLab = -1; meRender(); } });
    const setTool = t => { ME.tool = t; for (const b of $$("#meTools [data-tool]")) b.setAttribute("aria-pressed", String(b.dataset.tool === t)); };
    const setMode = m => { ME.mode = m; for (const b of $$("#meMode [data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === m)); };
    const setView = v => { ME.view = v; for (const b of $$("#meView [data-v]")) b.setAttribute("aria-pressed", String(b.dataset.v === v)); wrap.classList.toggle("v-mask", v === "mask"); wrap.classList.toggle("v-img", v === "img"); meRender(); };
    for (const b of $$("#meTools [data-tool]")) b.addEventListener("click", () => setTool(b.dataset.tool));
    for (const b of $$("#meMode [data-mode]")) b.addEventListener("click", () => setMode(b.dataset.mode));
    for (const b of $$("#meView [data-v]")) b.addEventListener("click", () => setView(b.dataset.v));
    for (const b of $$("#meZones [data-zone]")) b.addEventListener("click", () => meZone(+b.dataset.zone));
    for (const [id, kind] of [["meGrow", "grow"], ["meShrink", "shrink"], ["meSoft", "soft"], ["meInvert", "invert"], ["meFill", "fill"], ["meClear", "clear"]]) $("#" + id).addEventListener("click", () => meMorph(kind));
    $("#meSize").addEventListener("input", e => { ME.size = +e.target.value; $("#o-meSize").value = e.target.value + " px"; });
    $("#meHard").addEventListener("input", e => { ME.hard = e.target.value / 100; $("#o-meHard").value = e.target.value + " %"; });
    $("#meTol").addEventListener("input", e => { ME.tol = e.target.value / 100; $("#o-meTol").value = e.target.value + " %"; ME.hoverLab = -1; });
    $("#meZoom").addEventListener("input", e => { ME.zoom = e.target.value / 100; $("#o-meZoom").value = e.target.value + " %"; meFit(); });
    $("#meContig").addEventListener("change", e => { ME.contig = e.target.checked; });
    $("#meUndo").addEventListener("click", meUndo); $("#meCancel").addEventListener("click", closeMaskEditor); $("#meApply").addEventListener("click", applyMaskEditor); $("#meOpen").addEventListener("click", openMaskEditor); $("#meOpen2").addEventListener("click", openMaskEditor);
    $("#meFile").addEventListener("change", e => { loadFile(e.target.files[0], im => { mePush(); mePut(meFromLum(im)); meRender(); meStats(); }); e.target.value = ""; });
    window.addEventListener("resize", () => { if (ME.layer) meFit(); });
    document.addEventListener("keydown", e => {
      if (!ME.layer) return; const tag = (document.activeElement && document.activeElement.tagName) || ""; if (/input|textarea|select/i.test(tag) && e.key !== "Escape") return; const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); meUndo(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === "escape") closeMaskEditor(); else if (k === "b") setTool("brush"); else if (k === "w") setTool("wand"); else if (k === "r") setTool("rect"); else if (k === "x") setMode(ME.mode === "add" ? "sub" : "add");
      else if (k === "[" || k === "]") { ME.size = clamp(ME.size + (k === "[" ? -8 : 8), 4, 240); $("#meSize").value = ME.size; $("#o-meSize").value = ME.size + " px"; } else return; e.preventDefault();
    });
  })();

  /* ================= presentation video: the card rocks, spins once and settles (WebM) ================= */
  function drawTurn(x, W, H, pw, ph, yaw, tmp, name) {
    const g = x.createRadialGradient(W / 2, H * 0.38, 40, W / 2, H * 0.5, H * 0.75); g.addColorStop(0, "#2c241b"); g.addColorStop(1, "#0d0b09"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const cos = Math.cos(yaw), sin = Math.sin(yaw); const cx = W / 2, cy = H / 2 - 30; const d = 3.4 * pw;
    x.save(); x.translate(cx, cy + ph / 2 + 46); x.scale(Math.max(0.12, Math.abs(cos)) * pw * 0.62, 26); const sg = x.createRadialGradient(0, 0, 0, 0, 0, 1); sg.addColorStop(0, "rgba(0,0,0,.55)"); sg.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = sg; x.fillRect(-1, -1, 2, 2); x.restore();
    const N = 110; const X = s => { const z = s * pw * sin; const p = d / (d + z); return [cx + s * pw * cos * p, p]; };
    for (let i = 0; i < N; i++) { const s0 = i / N - 0.5, s1 = (i + 1) / N - 0.5; const [xa, pa] = X(s0), [xb, pb] = X(s1); const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb); const hh = ph * (pa + pb) / 2; const u0 = cos >= 0 ? s0 + 0.5 : 0.5 - s1, u1 = cos >= 0 ? s1 + 0.5 : 0.5 - s0; x.drawImage(tmp, u0 * tmp.width, 0, Math.max(1, (u1 - u0) * tmp.width), tmp.height, x0, cy - hh / 2, x1 - x0 + 0.7, hh); }
    if (Math.abs(cos) < 0.05) { x.fillStyle = "#d8d2c2"; x.fillRect(cx - 1.2, cy - ph / 2, 2.4, ph); }
    x.fillStyle = "rgba(255,255,255,.55)"; x.font = "600 22px Inter, Helvetica, Arial, sans-serif"; x.textAlign = "center"; x.fillText("LAYRIS  ·  " + name, W / 2, H - 44); x.textAlign = "left";
  }
  async function exportVideo() { await anReady([curDoc()]);
    if (!R || ui.busy) return; const live = typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream; if (!live && typeof VideoEncoder === "undefined") { toast("L'enregistrement vidéo n'est pas disponible dans ce navigateur"); return; }
    const mime = live && ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    const W = 1080, H = 1350; const [c, x] = cv(W, H); const a = aspect(); const pw = Math.round(a >= 1 ? 820 : Math.min(700, 960 * a)), ph = Math.round(pw / a); const d = fmtDims(); const rad = d.r / d.w * pw;
    const keepW = canvas.width, keepH = canvas.height; ui.busy = true; R.size(pw, ph); canvas.width = pw; canvas.height = ph; const gb = ensureBack(); if (gb) { ensureBackLayer(); gb.size(pw, ph); canvasBack.width = pw; canvasBack.height = ph; }
    const [tmp, tx] = cv(pw, ph); const L = lightDef(); const name = curCard().name; const dur = 6500;
    const frameAt = t => {
      let yaw; if (t < 0.42) yaw = Math.sin(t / 0.42 * Math.PI * 2) * 0.5; else if (t < 0.88) { const u = (t - 0.42) / 0.46; yaw = (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) * Math.PI * 2; } else yaw = Math.sin((t - 0.88) / 0.12 * Math.PI) * 0.1;
      const front = Math.cos(yaw) >= 0; const loc = front ? Math.atan2(Math.sin(yaw), Math.cos(yaw)) : Math.atan2(Math.sin(yaw + Math.PI), Math.cos(yaw + Math.PI));
      const lx = 0.5 + 0.4 * Math.sin(t * Math.PI * 3 + 0.6), ly = 0.6 + 0.25 * Math.cos(t * Math.PI * 2); const o = { aspect: a, intensity: ui.intensity, seed: ui.seed, selectedId: null, view: 0, light: { warm: L.warm, z: L.z }, proof: ui.proof, glare: glareO() };
      if (front) R.renderDoc(project.front, { ...o, pointer: [lx, ly], tilt: [loc * 0.9, 0.06] }); else if (gb) gb.renderDoc(project.back, { ...o, pointer: [1 - lx, ly], tilt: [-loc * 0.9, 0.06] });
      tx.clearRect(0, 0, pw, ph); tx.save(); tx.beginPath(); if (tx.roundRect) tx.roundRect(0, 0, pw, ph, rad); else tx.rect(0, 0, pw, ph); tx.clip(); tx.drawImage(front || !gb ? canvas : canvasBack, 0, 0, pw, ph); tx.restore();
      drawTurn(x, W, H, pw, ph, yaw, tmp, name);
    };
    /* picture by picture when the browser can, so the film is even on any computer; recorded as it plays otherwise */
    let film; try { const n = Math.round(dur * 30 / 1000); let said = 0; toast("Vidéo en préparation…"); film = await Video.make({ canvas: c, w: W, h: H, fps: 30, count: n, step: v => { if (v - said > 0.2) { said = v; toast(`Vidéo en préparation… ${Math.round(v * 100)} %`); } return true; }, draw: i => frameAt(i / (n - 1)) }); } catch (err) { console.warn(err); }
    if (film) { ui.busy = false; canvas.width = keepW; canvas.height = keepH; resize(); ui.dirty = true; await saveFile(`layris-${slugify(name)}.${film.ext}`, film.blob); toast("Vidéo prête"); return; }
    if (!mime) { ui.busy = false; canvas.width = keepW; canvas.height = keepH; resize(); ui.dirty = true; toast("Aucun format vidéo pris en charge par ce navigateur"); return; }
    frameAt(0); const stream = c.captureStream(30); const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8000000 }); const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(res => { rec.onstop = res; }); rec.start(200); toast("Enregistrement de la vidéo… environ 7 secondes");
    try { const t0 = performance.now(); await new Promise(res => { const step = now => { const t = Math.min(1, (now - t0) / dur); frameAt(t); if (t >= 1) setTimeout(res, 150); else requestAnimationFrame(step); }; requestAnimationFrame(step); }); rec.stop(); await stopped; }
    finally { ui.busy = false; canvas.width = keepW; canvas.height = keepH; resize(); ui.dirty = true; for (const tr of stream.getTracks()) tr.stop(); }
    const blob = new Blob(chunks, { type: mime.split(";")[0] }); if (!blob.size) { toast("La vidéo n'a pas pu être enregistrée"); return; }
    await saveFile(`layris-${slugify(name)}.${mime.includes("mp4") ? "mp4" : "webm"}`, blob); toast("Vidéo prête");
  }

  /* ---- keyboard shortcuts (atelier) ---- */
  document.addEventListener("keydown", e => {
    if (ME.layer || e.ctrlKey || e.metaKey || e.altKey || dialogOpen() || !/^(image|atelier|creation)$/.test(ui.page)) return; const ae = document.activeElement, tag = (ae && ae.tagName) || "", k = e.key; if (/input|textarea|select/i.test(tag) && !(/^(checkbox|range)$/.test(ae.type) && /^[a-z]$/i.test(k))) return;
    if (k === "f" || k === "F") { setFace(ui.face === "back" ? "front" : "back"); } else if (k === "r" || k === "R") setAngle(0); else if (k === "m" || k === "M") shimmer(); else if (k === "g" || k === "G") { if (ui.page !== "atelier") return; glareToggle(!project.glare.on); toast(project.glare.on ? "Reflets blancs affichés" : "Reflets blancs enlevés"); } else if (k === "c" || k === "C") toggleCompare();
    else if (k === "p" || k === "P") toggleProof(); else if (k === "l" || k === "L") { const i = LIGHTS.findIndex(x => x[0] === ui.light); setLight(LIGHTS[(i + 1) % LIGHTS.length][0]); toast("Lumière : " + LIGHTS[(i + 1) % LIGHTS.length][1]); }
    else if (k === "e" || k === "E") openMaskEditor(); else if (k === "+" || k === "=") zoomTo(ui.zoom * 1.25, 0, 0); else if (k === "-") zoomTo(ui.zoom / 1.25, 0, 0); else if (k === "0") { ui.zoom = 1; ui.panX = ui.panY = 0; applyZoom(); }
    else if (k === "PageDown" || (k === "ArrowRight" && e.shiftKey)) setCard(project.cardIndex + 1); else if (k === "PageUp" || (k === "ArrowLeft" && e.shiftKey)) setCard(project.cardIndex - 1); else return; e.preventDefault();
  });

  /* (the layers are reordered in the list of stack.js) */

  /* ---- series page wiring ---- */
  (function () {
    $("#serieTitle").addEventListener("input", e => { project.title = e.target.value; }); $("#serieTitle").addEventListener("change", () => { if (!project.title.trim()) { project.title = "Ma série"; $("#serieTitle").value = project.title; } regenTokens(); railSync(); mockInvalidate(true); autosave(); });
    for (const d of $$("#page-serie details.sadv")) d.addEventListener("toggle", () => { if (d.open && d.id === "advImp") renderImposition(); });
    $("#rarityBtn").addEventListener("click", declineRarities); $("#syncFx").addEventListener("click", syncFinishes); $("#serieNew").addEventListener("click", newCard);
    $("#serieFiles").addEventListener("change", e => { cardsFromFiles(e.target.files); e.target.value = ""; });
    $("#impSheet").addEventListener("change", e => { project.impose.sheet = e.target.value; renderImposition(); serieSum(); autosave(); }); $("#impWhat").addEventListener("change", e => { project.impose.what = e.target.value; renderImposition(); autosave(); });
    $("#impCopies").addEventListener("change", e => { project.impose.copies = clamp(Math.round(+e.target.value || 1), 1, 200); e.target.value = project.impose.copies; renderImposition(); autosave(); }); $("#impBack").addEventListener("change", e => { project.impose.back = e.target.checked; renderImposition(); autosave(); });
    const guard = (fn, label) => () => fn().catch(failed(label));
    $("#impExport").addEventListener("click", guard(exportImposition, "Planche")); $("#serieExport").addEventListener("click", guard(exportPrintFiles, "Export"));
    $("#cardPrev").addEventListener("click", () => setCard(project.cardIndex - 1)); $("#cardNext").addEventListener("click", () => setCard(project.cardIndex + 1)); $("#cardNavName").addEventListener("click", () => setPage("serie"));
  })();

  /* ---- mask control (v31): in the Masque and Sujet views the light bar gives way to the settings of the zone ---- */
  const ZONE_LABEL = { 0: "toute la carte", 1: "intérieur", 2: "bordure", 4: "zone peinte", 5: "tons clairs", 6: "tons sombres", 7: "fond", 8: "une couleur", 9: "sujet", 10: "contours", 11: "couleurs ternes", 12: "couleurs vives", 13: "motif" };
  const MB_PAIRS = [["mbThr", "maskThr"], ["mbSoft", "maskSoft"], ["mbGrow", "maskGrow"]];
  function maskBarSync() {
    stackSoon(); const bar = $("#maskBar"); if (!bar) return; const l = sel(), on = !!l && (ui.view === 9 || ui.view === 7), m = l ? l.fx : null;
    bar.hidden = !on; $("#lightBar").classList.toggle("is-off", on); $("#lightPanel").classList.toggle("is-off", on);
    const subjZone = !!m && (m.mask === 7 || m.mask === 9), custom = !!(l && l.src && subjBySrc.get(l.src));
    $("#growRow").hidden = !subjZone; $("#subjReset").hidden = !custom; if (!on) return;
    const sv = ui.view === 7, auto = [5, 6, 7, 9, 10, 11, 12, 13].includes(m.mask);
    $("#maskBarT").textContent = sv ? "Sujet détecté" + (custom ? ", corrigé à la main" : "") : "Masque : " + (ZONE_LABEL[m.mask] || "zone") + (m.maskInvert ? ", inversé" : "");
    $("#mbThrW").hidden = sv || !auto; $("#mbSoftW").hidden = sv || !auto; $("#mbGrowW").hidden = sv || !subjZone; $("#mbInvert").hidden = sv; $("#mbZone").hidden = sv; $("#mbReset").hidden = !(custom && (sv || subjZone));
    for (const [a, b] of MB_PAIRS) { if (document.activeElement !== $("#" + a)) $("#" + a).value = $("#" + b).value; $("#o-" + a).value = $("#o-" + b).value; }
    $("#mbInvert").setAttribute("aria-pressed", String(!!m.maskInvert)); $("#mbEditT").textContent = sv || subjZone ? "Corriger le sujet" : m.mask === 0 ? "Peindre une zone" : "Retoucher la zone";
  }
  { for (const [a, b] of MB_PAIRS) { const from = $("#" + a), to = $("#" + b); from.addEventListener("input", () => { to.value = from.value; to.dispatchEvent(new Event("input", { bubbles: true })); $("#o-" + a).value = $("#o-" + b).value; }); from.addEventListener("change", () => to.dispatchEvent(new Event("change", { bubbles: true }))); }
    const fixSubject = () => { const l = sel(); if (!l || !l.src) { toast("Importe d'abord une illustration"); return; } openMaskEditor("subject"); };
    const subjLayer = () => { const l = sel(); return !!l && (l.fx.mask === 7 || l.fx.mask === 9); };
    const resetSubject = () => { const l = sel(); if (!l || !l.src) return; setSubject(l.src, null); syncInspector(); refreshLayers(); invalidateThumbs(); autosave(); toast("Le sujet est de nouveau détecté automatiquement"); };
    $("#mbEdit").addEventListener("click", () => { if (ui.view === 7 || subjLayer()) fixSubject(); else openMaskEditor(); });
    $("#zoneEdit").addEventListener("click", () => { if (subjLayer()) fixSubject(); else openMaskEditor(); });
    $("#subjEdit").addEventListener("click", fixSubject); $("#subjReset").addEventListener("click", resetSubject); $("#mbReset").addEventListener("click", resetSubject);
    $("#mbInvert").addEventListener("click", () => $("#invertChip").click()); $("#mbZone").addEventListener("click", () => setTab("zone"));
  }

  /* ================= the white reflections: their switch, their shape, their settings =================
     project.glare holds them (see GLARE_DEF): they are saved, undone and filmed with the project. They are off until they are asked for; a new project takes up the last settings made here, not the reflections themselves. */
  /* what suits each shape: lean, place across, place along */
  const GLARE_HOME = { 1: [20, 40, 0], 2: [8, 30, 20], 3: [24, 40, 5], 4: [11, 32, 24], 5: [6, 30, 20], 6: [0, 10, 15] };
  const GLARE_NAME = { 1: "Bandes", 2: "Fenêtre", 3: "Néon", 4: "Softbox", 5: "Store", 6: "Anneau" };
  const sgn = v => (v > 0 ? "+" : "") + Math.round(v);
  const GLARE_CTL = { glK: ["k", v => v + " %"], glW: ["w", v => v + " %"], glS: ["sharp", v => v + " %"], glA: ["ang", v => v + "°"], glX: ["x", v => sgn(v) + " %"], glY: ["y", v => sgn(v) + " %"], glM: ["move", v => v + " %"], glH: ["halo", v => v + " %"] };
  function glareSync() {
    const g = project.glare, off = !g.on; $("#beams").checked = g.on; $("#glZone").value = String(g.zone); $('[data-lbp="glare"]').classList.toggle("is-off", off);
    for (const id in GLARE_CTL) { const [k, f] = GLARE_CTL[id]; $("#" + id).value = g[k]; $("#o-" + id).value = f(g[k]); }
    for (const b of $$("[data-gk]")) b.setAttribute("aria-pressed", String(g.on && +b.dataset.gk === g.kind));
  }
  function glareLive() { ui.dirty = true; glareSync(); }
  function glareDone() { try { localStorage.setItem("layrys-glare", JSON.stringify(project.glare)); } catch (e) {} commit(); }
  function glareToggle(v) { project.glare.on = v; glareLive(); glareDone(); }
  $("#beams").addEventListener("change", e => glareToggle(e.target.checked));
  for (const b of $$("[data-gk]")) b.addEventListener("click", () => {
    const g = project.glare, k = +b.dataset.gk, h = GLARE_HOME[g.kind], n = GLARE_HOME[k]; /* a place chosen by hand is kept, the usual one follows the shape */
    if (g.ang === h[0] && g.x === h[1] && g.y === h[2]) [g.ang, g.x, g.y] = n; g.kind = k; g.on = true; glareLive(); glareDone();
  });
  $("#glZone").addEventListener("change", e => { project.glare.zone = +e.target.value; project.glare.on = true; glareLive(); glareDone(); });
  for (const id in GLARE_CTL) { const el = $("#" + id), k = GLARE_CTL[id][0]; el.addEventListener("input", () => { project.glare[k] = +el.value; if (k !== "halo") project.glare.on = true; glareLive(); }); el.addEventListener("change", glareDone); }
  /* three tabs: the reflections, the lamp, the movement */
  function lbTab(t) { for (const b of $$("[data-lb]")) b.setAttribute("aria-pressed", String(b.dataset.lb === t)); for (const p of $$("[data-lbp]")) p.hidden = p.dataset.lbp !== t; $(".gts__z").hidden = t !== "glare"; $("#mlReset").hidden = t === "move"; ui.lbTab = t; try { localStorage.setItem("layrys-lbtab", t); } catch (e) {} mlSync(); }
  for (const b of $$("[data-lb]")) b.addEventListener("click", () => lbTab(b.dataset.lb));
  $("#mlReset").addEventListener("click", () => {
    if (ui.lbTab === "lamp") { Object.assign(ML, { x: 30, y: 22, z: 1, warm: 0, power: 1, soft: 0.2 }); project.glare.halo = GLARE_DEF.halo; mlApply(); }
    else { const g = project.glare, h = GLARE_HOME[g.kind]; glareSet({ ...GLARE_DEF, on: g.on, kind: g.kind, halo: g.halo, ang: h[0], x: h[1], y: h[2] }); }
    glareLive(); glareDone();
  });
  { let t = "glare"; try { t = localStorage.getItem("layrys-lbtab") || t; } catch (e) {} lbTab(["glare", "lamp", "move"].includes(t) ? t : "glare"); }
  glareSync();

  /* ================= every slider: a figure can be typed, a double click on the name gives the original value back ================= */
  const figure = t => { const m = String(t).replace(",", ".").replace("−", "-").match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; };
  /* what a slider goes back to: the value of the finish for its settings, the value of the shape for the reflections, the value written in the page for the others */
  function sliderHome(el) {
    const id = el.id, g = GLARE_CTL[id]; if (g) { const h = GLARE_HOME[project.glare.kind], i = ["ang", "x", "y"].indexOf(g[0]); return i < 0 ? GLARE_DEF[g[0]] : h[i]; }
    if (NUM[id] || id === "scale") { const l = sel(), p = l && PRESET_BY_ID[l.presetId]; if (!p) return null; if (id === "scale") return 100; if (/^mask(Edge|Shift)$/.test(id)) return 0; const k = id === "foil" ? mainKey(l) : id, b = presetFx(p); return k && b[k] != null ? b[k] * NUM[id === "foil" ? "foil" : k][0] : null; }
    return el.hasAttribute("value") && !/^(st|mk|me)/.test(id) ? +el.defaultValue : null;
  }
  function slideTo(el, v, done = true) { el.value = String(v); el.dispatchEvent(new Event("input", { bubbles: true })); if (done) el.dispatchEvent(new Event("change", { bubbles: true })); }
  document.addEventListener("dblclick", e => { const t = e.target.closest && e.target.closest(".slider > span"); if (!t || e.target.closest(".hint")) return; const el = t.parentElement.querySelector('input[type="range"]'), h = el && !el.disabled ? sliderHome(el) : null; if (h == null) return; e.preventDefault(); slideTo(el, h); });
  /* the figure shown may be a percentage, a factor or degrees: the slider is moved until it shows what was typed */
  function typeInto(el, out, want) {
    const lo = +el.min || 0, hi = el.max === "" ? 100 : +el.max, was = +el.value, st = +el.step || 1, show = v => { slideTo(el, v, false); return figure(out.value || out.textContent); };
    const a = show(lo), b = show(hi); if (!isFinite(a) || !isFinite(b) || a === b) { slideTo(el, was); return; }
    const up = b > a, w = Math.min(Math.max(a, b), Math.max(Math.min(a, b), want)); let x = lo + (w - a) / (b - a) * (hi - lo), d = show(x);
    if (Math.abs(d - w) > Math.abs(b - a) * 0.012) { let l = lo, h = hi; for (let i = 0; i < 24 && h - l > st * 0.5; i++) { x = (l + h) / 2; d = show(x); if ((d < w) === up) l = x; else h = x; } }
    slideTo(el, isFinite(d) ? x : was);
  }
  function typeOpen(out) {
    const box = out.closest(".slider"), el = box && box.querySelector('input[type="range"]'); if (!el || el.disabled || box.querySelector(".numin")) return; const cur = figure(out.value || out.textContent); if (!isFinite(cur)) return;
    const inp = document.createElement("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.className = "numin"; inp.value = String(cur).replace(".", ","); inp.setAttribute("aria-label", "Valeur : " + (box.querySelector("span") || {}).textContent.replace("?", "")); out.hidden = true; out.after(inp); inp.focus(); inp.select(); let shut = false;
    const end = ok => { if (shut) return; shut = true; const v = figure(inp.value); inp.remove(); out.hidden = false; if (ok && isFinite(v) && v !== cur) typeInto(el, out, v); };
    inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { end(true); out.focus(); } else if (e.key === "Escape") { end(false); out.focus(); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); const v = figure(inp.value), k = (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1); if (isFinite(v)) inp.value = String(+(v + k).toFixed(2)).replace(".", ","); } }); inp.addEventListener("blur", () => end(true));
  }
  document.addEventListener("click", e => { const o = e.target.closest && e.target.closest(".slider output"); if (o) typeOpen(o); });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".slider output")) { e.preventDefault(); typeOpen(e.target); } });
  for (const o of $$(".slider output")) { o.tabIndex = 0; if (!o.title) o.title = "Clique pour taper une valeur"; } for (const s of $$(".slider > span")) if (!s.title) s.title = "Double-clic : valeur d'origine";

  /* ================= Layris v12: card list, card sheet, appearance, manipulable 3D mockups ================= */
  const CAT_NAME = { foil: "Dorure à chaud", holo: "Film holographique", varnish: "Vernis sélectif", emboss: "Embossage", ink: "Encre spéciale" };
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  /* ---- cards of the series, under the stage ---- */
  let lazyTimer = null;
  function lazyCards() {
    clearTimeout(lazyTimer);
    lazyTimer = setTimeout(() => {
      if (!T) return; if (ui.busy) return lazyCards();
      const c = project.cards.find(c => c.pre == null && !c.front.layers.some(l => l.kind === "image" && l.visible && !l.src)); if (!c) return;
      try { c.pre = swapCard(c, () => preflightItems(true).filter(it => it.level === "warn").length); } catch (e) { c.pre = 0; }
      renderCardList(); if (ui.page === "maquettes") { renderMkSlots(); renderMkPicker(); }
    }, 140);
  }
  function renderCardList() { if ($("#atelierDock").hidden) return;
    const el = $("#cardList"); if (!el) return; el.innerHTML = ""; const n = project.cards.length; $("#cardsCount").textContent = "· " + n;
    project.cards.forEach((c, i) => {
      const row = document.createElement("div"); row.className = "crow"; row.setAttribute("role", "button"); row.tabIndex = 0; row.setAttribute("aria-selected", String(i === project.cardIndex));
      const num = document.createElement("span"); num.className = "crow__num"; num.textContent = pad3(i + 1);
      const th = document.createElement("span"); th.className = "crow__th"; thumbOn(th, c);
      const meta = document.createElement("div"); meta.className = "crow__meta"; const b = document.createElement("b"); b.textContent = c.name + (c.rarity && !c.name.includes(c.rarity) ? " · " + c.rarity : "");
      const s = document.createElement("span"); const dot = document.createElement("i"); dot.className = "pre-dot" + (c.pre ? " warn" : ""); dot.title = c.pre == null ? "Contrôle en cours" : c.pre ? `${c.pre} point(s) à vérifier avant impression` : "Prête pour l'impression"; if (c.pre == null) dot.style.opacity = ".35";
      const fs = document.createElement("span"); fs.textContent = finishSummary(c); fs.style.cssText = "overflow:hidden;text-overflow:ellipsis"; s.append(dot, fs); meta.append(b, s);
      const acts = document.createElement("div"); acts.className = "crow__acts";
      const mk = (ico, title, fn) => { const bt = document.createElement("button"); bt.type = "button"; bt.innerHTML = ICO(ico, 1); bt.title = title; bt.setAttribute("aria-label", title); bt.addEventListener("click", e => { e.stopPropagation(); fn(); }); return bt; };
      acts.append(mk("up", "Monter dans la série", () => moveCard(i, -1)), mk("down", "Descendre dans la série", () => moveCard(i, 1)), mk("copy", "Dupliquer", () => duplicateCard(i)), mk("trash", "Supprimer", () => deleteCard(i)));
      row.append(num, th, meta, acts); row.addEventListener("click", () => { if (i !== project.cardIndex) setCard(i); });
      row.addEventListener("keydown", e => { if (e.target === row && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); row.click(); } });
      el.append(row);
    });
    if (project.cards.some(c => c.pre == null)) lazyCards();
  }
  $("#cardsNew").addEventListener("click", newCard); $("#cardsRarity").addEventListener("click", declineRarities); $("#cardsAll").addEventListener("click", () => setPage("serie"));
  $("#cardsFiles").addEventListener("change", e => { cardsFromFiles(e.target.files); e.target.value = ""; });

  /* ---- card sheet ---- */
  let sheetTimer = null;
  function renderSheet() {
    const c = curCard(); if (!c || !$("#sheetName")) return;
    if (document.activeElement !== $("#sheetName")) $("#sheetName").value = c.name; $("#sheetRarity").value = c.rarity || ""; if (document.activeElement !== $("#sheetNotes")) $("#sheetNotes").value = c.notes || "";
    clearTimeout(sheetTimer); sheetTimer = setTimeout(() => {
      if (ui.page !== "atelier") return;
      const procs = $("#sheetProcs"); procs.innerHTML = ""; const set = new Set([...procsOf(project.front), ...procsOf(project.back)]);
      if (!set.size) { const p = document.createElement("span"); p.className = "note"; p.textContent = "Impression quadri seule, sans finition."; procs.append(p); }
      for (const pr of ["holo", "foil", "varnish", "emboss", "ink"]) if (set.has(pr)) { const sp = document.createElement("span"); sp.className = "proc"; const d = document.createElement("i"); d.className = "proc-dot " + pr; sp.append(d, CAT_NAME[pr]); procs.append(sp); }
      const ps = $("#sheetPasses"); ps.innerHTML = ""; for (const st of fabricationSteps()) { const li = document.createElement("li"); li.textContent = st; ps.append(li); }
      const pre = $("#sheetPre"); pre.innerHTML = ""; let items = []; try { items = preflightItems(true); } catch (e) {} const warns = items.filter(it => it.level === "warn");
      for (const it of (warns.length ? warns : items.filter(it => it.level === "ok").slice(0, 3))) { const r = document.createElement("div"); r.className = it.level; const i = document.createElement("i"); const sp = document.createElement("span"); sp.textContent = it.text; r.append(i, sp); pre.append(r); }
      const badge = $("#sheetBadge"); badge.textContent = warns.length ? `${warns.length} point${warns.length > 1 ? "s" : ""} à vérifier` : "Prête à imprimer"; badge.className = "badge " + (warns.length ? "warn" : "ok");
    }, 380);
  }
  $("#sheetName").addEventListener("input", e => { curCard().name = e.target.value || "Carte"; updateCardNav(); }); $("#sheetName").addEventListener("change", () => { regenTokens(); renderSeries(false); autosave(); });
  $("#sheetRarity").addEventListener("change", e => { curCard().rarity = e.target.value; renderCardList(); autosave(); });
  $("#sheetNotes").addEventListener("change", e => { curCard().notes = e.target.value; autosave(); });
  $("#sheetToPlans").addEventListener("click", () => { project.dieline.kind = "card"; renderDielineOpts(); setPage("plans"); });
  $("#sheetPdf").addEventListener("click", () => exportPdf().catch(err => { console.error(err); toast("Export PDF impossible : " + (err && err.message || err)); }));

  /* ---- a layer that is a snapshot of the interface itself (mockup image 420 px, finish thumbnail 220 px, contact sheet 320 px, binder 360 px) was dropped by mistake ---- */
  const STRAY_W = [220, 320, 360, 420];
  const isStray = (doc, l) => l.kind === "image" && !!l.src && !l.assetId && !l.keep && STRAY_W.includes(l.w) && doc.layers.filter(x => x.kind === "image" && x.src).length > 1;
  function checkStray() {
    const el = $("#strayNote"); if (!el) return; const doc = curDoc(); const list = doc.layers.filter(l => isStray(doc, l)); el.hidden = !list.length; if (!list.length) return;
    $("#strayText").textContent = list.length > 1 ? `${list.length} calques ressemblent à des images de l'interface déposées par erreur sur la carte. Ton illustration est toujours dessous.` : `Le calque « ${list[0].name} » ressemble à une image de maquette déposée par erreur sur la carte. Ton illustration est toujours dessous.`;
  }
  $("#strayFix").addEventListener("click", () => { const doc = curDoc(); const list = doc.layers.filter(l => isStray(doc, l)); for (const l of list) removeLayer(doc, l.id); const c = curCard(); stale(c); toast(list.length > 1 ? "Calques retirés. Ctrl Z pour annuler." : "Calque retiré. Ctrl Z pour annuler."); });
  $("#strayKeep").addEventListener("click", () => { const doc = curDoc(); for (const l of doc.layers.filter(l => isStray(doc, l))) l.keep = true; checkStray(); autosave(); });

  /* ---- appearance: theme and interface font ---- */
  const FONTS = [["", "Sora et Figtree", "géométrique, par défaut", ""], ["rounded", "Outfit", "ronde et douce", "Outfit:wght@400;500;600;700"], ["editorial", "Bricolage et Instrument", "plus de caractère", "Bricolage+Grotesque:wght@500;600;700&family=Instrument+Sans:wght@400;500;600;700"], ["classic", "DM Sans", "neutre et compacte", "DM+Sans:wght@400;500;600;700"], ["system", "Police du système", "celle de ton appareil", ""]];
  const loadedFonts = new Set();
  function setFont(id, silent) {
    const f = FONTS.find(x => x[0] === id) || FONTS[0];
    if (f[3] && !loadedFonts.has(f[0])) { const ln = document.createElement("link"); ln.rel = "stylesheet"; ln.href = "https://fonts.googleapis.com/css2?family=" + f[3] + "&display=swap"; document.head.append(ln); loadedFonts.add(f[0]); }
    if (f[0]) document.documentElement.dataset.font = f[0]; else delete document.documentElement.dataset.font; ui.font = f[0]; if (!silent) lsSet("layrys-font", f[0]);
    const el = $("#fontList"); el.innerHTML = ""; for (const [fid, name, sub] of FONTS) { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", String(fid === ui.font)); const nb = document.createElement("b"); nb.textContent = name; const sp = document.createElement("span"); sp.textContent = sub; b.append(nb, sp); b.addEventListener("click", () => setFont(fid)); el.append(b); }
  }
  function isDark() { const t = document.documentElement.dataset.theme; return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches); }
  function setTheme(t, silent) {
    ui.theme = t; if (t === "dark" || t === "light") document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; if (!silent) lsSet("layrys-theme", t);
    for (const b of $$("[data-theme-set]")) b.setAttribute("aria-pressed", String(b.dataset.themeSet === t));
    ui.dirty = true; mockInvalidate(true); const tb = $("#themeBtn"); if (tb) { const dk = isDark(); tb.innerHTML = ICO(dk ? "sun" : "moon"); tb.title = dk ? "Passer en mode clair" : "Passer en mode sombre"; tb.setAttribute("aria-label", tb.title); }
  }
  for (const b of $$("[data-theme-set]")) b.addEventListener("click", () => setTheme(b.dataset.themeSet));
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (ui.theme === "auto") mockInvalidate(true); }); } catch (e) {}


  /* made by tools/gen_thumbs.js */
  const MK_THUMBS = {"card":"img/maquettes/card.webp","sleeve":"img/maquettes/sleeve.webp","slab":"img/maquettes/slab.webp","led14":"img/maquettes/led14.webp","acryl3":"img/maquettes/acryl3.webp","playmat":"img/maquettes/playmat.webp","booster":"img/maquettes/booster.webp","deckbox":"img/maquettes/deckbox.webp","fan":"img/maquettes/fan.webp","toploader":"img/maquettes/toploader.webp","stand":"img/maquettes/stand.webp","screw4":"img/maquettes/screw4.webp","frame1":"img/maquettes/frame1.webp","coin":"img/maquettes/coin.webp","blister":"img/maquettes/blister.webp","row":"img/maquettes/row.webp","semi":"img/maquettes/semi.webp","riser":"img/maquettes/riser.webp","casebox":"img/maquettes/casebox.webp","frame3":"img/maquettes/frame3.webp","storage":"img/maquettes/storage.webp","display":"img/maquettes/display.webp","stack":"img/maquettes/stack.webp","onetouch":"img/maquettes/onetouch.webp","wall9":"img/maquettes/wall9.webp","acryl1":"img/maquettes/acryl1.webp","binder":"img/maquettes/binder.webp","tin":"img/maquettes/tin.webp","etb":"img/maquettes/etb.webp"};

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


  /* ================= illustrations: strip under the stage and large library window ================= */
  ui.imports = [];
  /* every distinct image imported in this session or used by a card of the series, most recent first */
  function myImages() {
    const seen = new Map(); const put = (src, name, w, h) => { if (src && !seen.has(src)) seen.set(src, { src, name, w, h }); };
    for (const it of ui.imports) put(it.src, it.name, it.src.naturalWidth || it.src.width, it.src.naturalHeight || it.src.height);
    for (const c of project.cards) for (const l of c.front.layers) if (l.kind === "image" && l.src && !l.assetId) put(l.src, l.name, l.w, l.h);
    for (const l of curDoc().layers) if (l.kind === "image" && l.src && !l.assetId) put(l.src, l.name, l.w, l.h);
    return [...seen.values()];
  }
  const dpiOf = w => Math.round(w / (fmtDims().w / 25.4));
  function useImage(it) {
    const doc = curDoc(), l = artTarget(doc);
    if (l) { ui.selDoc = doc.id; ui.selId = l.id; setSrc(l, it.src); delete l.assetId; l.name = it.name; fitLayer(l, "cover"); refreshLayers(); syncInspector(); invalidateThumbs(); ui.dirty = true; commit(); }
    else addImageLayer(doc, it.src, it.name, "i-none");
    toast("Illustration : " + it.name);
  }
  function removeImage(it) {
    const doc = curDoc(); const used = doc.layers.filter(l => l.src === it.src); ui.imports = ui.imports.filter(x => x.src !== it.src);
    for (const l of used) removeLayer(doc, l.id); const c = curCard(); stale(c);
    const elsewhere = project.cards.some(cd => cd !== c && cd.front.layers.some(l => l.src === it.src));
    refreshLayers(); toast(elsewhere ? "Retirée de cette carte. Elle reste utilisée par une autre carte de la série." : used.length ? "Illustration retirée. Ctrl Z pour annuler." : "Illustration retirée de la bibliothèque.");
  }
  function hideArt(art) { if (!project.hiddenArts.includes(art.id)) project.hiddenArts.push(art.id); refreshLayers(); autosave(); toast("Exemple masqué. Tu peux le réafficher depuis la bibliothèque."); }
  function libTile(o) {
    const t = document.createElement("div"); t.className = "gtile"; t.setAttribute("aria-selected", String(!!o.current));
    const im = document.createElement("button"); im.type = "button"; im.className = "gtile__img"; picOn(im, o.pic); im.title = "Utiliser « " + o.name + " » comme illustration"; im.setAttribute("aria-label", im.title); im.addEventListener("click", o.use);
    if (o.current) { const tag = document.createElement("span"); tag.className = "gtile__tag"; tag.textContent = "Sur la carte"; im.append(tag); }
    const meta = document.createElement("div"); meta.className = "gtile__meta"; const b = document.createElement("b"); b.textContent = o.name; const s = document.createElement("span"); s.textContent = o.sub; if (o.low) s.className = "low"; meta.append(b, s);
    const acts = document.createElement("div"); acts.className = "gtile__acts"; const mk = (ico, title, fn) => { const bt = document.createElement("button"); bt.type = "button"; bt.innerHTML = ICO(ico, 1); bt.title = title; bt.setAttribute("aria-label", title); bt.addEventListener("click", fn); return bt; };
    acts.append(mk("plus", "Ajouter comme nouveau calque", o.add), mk("trash", o.delTitle, o.del)); t.append(im, meta, acts); return t;
  }
  function renderLib() {
    const strip = $("#libStrip"); if (!strip) return; const cur = sel(); const mine = myImages(); const arts = ART_LIBRARY.filter(a => !project.hiddenArts.includes(a.id)); const q = plain($("#galSearch").value).trim();
    const mineTiles = () => mine.filter(it => !q || plain(it.name).includes(q)).map(it => libTile({ pic: it.src, name: it.name, sub: `${it.w} × ${it.h} px · ${dpiOf(it.w)} dpi`, low: dpiOf(it.w) < 250, current: !!(cur && cur.src === it.src), use: () => useImage(it), add: () => { addImageLayer(curDoc(), it.src, it.name, "h-rainbow"); toast("Nouveau calque : " + it.name); }, del: () => removeImage(it), delTitle: "Retirer cette illustration" }));
    const artTiles = () => arts.filter(a => !q || plain(a.name).includes(q)).map(a => libTile({ pic: a, name: a.name, sub: "Exemple fourni · 900 × 1260 px", current: !!(cur && cur.assetId === a.id), use: () => useArt(a), add: () => addArtLayer(a), del: () => hideArt(a), delTitle: "Masquer cet exemple" }));
    strip.innerHTML = ""; const add = document.createElement("label"); add.className = "gtile add"; add.htmlFor = "file"; add.innerHTML = ICO("upload") + "<b>Importer</b><span>ou déposer une image sur la carte</span>"; strip.append(add, ...mineTiles(), ...artTiles());
    { const ig = $("#imgGrid"); if (ig && ui.page === "image") { ig.innerHTML = ""; ig.append(...mineTiles(), ...artTiles()); } }
    $("#libCount").textContent = `· ${mine.length} importée${mine.length > 1 ? "s" : ""}, ${arts.length} exemple${arts.length > 1 ? "s" : ""}`;
    if (!$("#gallery").hidden) {
      const gm = $("#galMine"); gm.innerHTML = ""; const gadd = document.createElement("label"); gadd.className = "gtile add"; gadd.htmlFor = "file"; gadd.innerHTML = ICO("upload") + "<b>Importer des images</b><span>PNG, JPEG ou WebP. Tu peux aussi les déposer ici.</span>"; gm.append(gadd, ...mineTiles());
      $("#galMineCount").textContent = "· " + mine.length; const gl = $("#galLib"); gl.innerHTML = ""; const at = artTiles(); if (at.length) gl.append(...at); else { const p = document.createElement("p"); p.className = "note"; p.textContent = q ? "Aucun exemple ne correspond à la recherche." : "Tous les exemples sont masqués."; gl.append(p); }
      $("#galRestore").hidden = !project.hiddenArts.length; $("#galRestore").textContent = `Réafficher les exemples masqués (${project.hiddenArts.length})`;
    }
  }
  /* a dialog keeps the focus while it is open, and gives it back to what opened it */
  let dialogFrom = null;
  function dialogIn(first) { dialogFrom = document.activeElement; if (first) first.focus({ preventScroll: true }); }
  function dialogOut() { const f = dialogFrom; dialogFrom = null; if (f && f.isConnected && f !== document.body) f.focus({ preventScroll: true }); }
  document.addEventListener("keydown", e => {
    if (e.key !== "Tab" || !dialogOpen()) return; const box = $("#maskEditor").hidden ? $("#gallery") : $("#maskEditor"), all = [...box.querySelectorAll("button, input, select, textarea, a[href], [tabindex]")].filter(q => !q.disabled && q.tabIndex >= 0 && q.offsetParent !== null); if (!all.length) return;
    const a = document.activeElement, i = all.indexOf(a); if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === all.length - 1)) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
  }, true);
  function openGallery() { if ($("#gallery").hidden) dialogIn(null); $("#gallery").hidden = false; renderLib(); $("#galClose").focus(); }
  function closeGallery() { if ($("#gallery").hidden) return; $("#gallery").hidden = true; dialogOut(); }
  $("#libOpen").addEventListener("click", openGallery); $("#galClose").addEventListener("click", closeGallery); $("#galSearch").addEventListener("input", renderLib);
  $("#galRestore").addEventListener("click", () => { project.hiddenArts = []; refreshLayers(); autosave(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#gallery").hidden) closeGallery(); });
  (function () {
    const body = $("#galBody");
    body.addEventListener("dragover", e => { if (pageDrag || !hasFiles(e)) return; e.preventDefault(); body.classList.add("dropping"); });
    body.addEventListener("dragleave", () => body.classList.remove("dropping"));
    body.addEventListener("drop", e => { e.preventDefault(); body.classList.remove("dropping"); const own = pageDrag; pageDrag = false; if (own) return; importImages(e.dataTransfer.files); });
  })();
  $("#themeBtn").addEventListener("click", () => setTheme(isDark() ? "light" : "dark"));


  /* ---- home menu, card creation workshop, tutorial (v31) ----
     Nothing is forced: no border and no text until the user asks for one. Every element is a layer named "… · création".
     The form is read back from those layers, so it always tells the truth after a deletion, an undo or a reload. */
  const CR_RAR = { "Commune": "C", "Peu commune": "U", "Rare": "R", "Super rare": "SR", "Ultra rare": "UR", "Secrète": "SEC", "Hyper rare": "HR" };
  const CR_TAG = " · création";
  const CR_FIN = [["i-none", "Encre de couleur, sans effet"], ["f-gold", "Dorure or brillant"], ["f-gold-matte", "Dorure or mat"], ["f-silver", "Dorure argent"], ["f-copper", "Dorure cuivre"], ["f-rose", "Dorure rose gold"], ["f-black", "Dorure noire"], ["f-holo", "Dorure holographique"], ["h-rainbow", "Film holo arc-en-ciel"], ["i-gold", "Encre métallique or"], ["i-silver", "Encre métallique argent"], ["f-emboss-gold", "Gaufrage doré, en relief"]];
  const CR_DEF = { border: "none", bw: 3, pos: "edge", gap: 4, finish: "i-none", accent: "#e8b44a", panel: "none", name: "", type: "", effect: "", artist: "", rarity: "", showRar: false, showNum: false };
  const CR = { ...CR_DEF };
  const crNum = v => String(+(+v).toFixed(1)).replace(".", ",");
  const crFind = name => project.front.layers.find(l => l.name === name + CR_TAG);
  const crLabel = l => l.name.endsWith(CR_TAG) ? l.name.slice(0, -CR_TAG.length) : l.name;
  function crRead() {
    Object.assign(CR, CR_DEF); const b = crFind("Bordure"), p = crFind("Fond des textes"), old = crFind("Cadre"), ty = crFind("Type");
    if (b) { CR.border = ["thin", "double", "ornate"].includes(b.frame.style) ? b.frame.style : "thin"; CR.bw = b.frame.width; CR.accent = b.frame.color; if (b.frame.inset > 0) { CR.pos = "in"; CR.gap = b.frame.inset; } CR.finish = CR_FIN.some(f => f[0] === b.presetId) ? b.presetId : "i-none"; }
    if (p) { CR.panel = p.frame.style === "classic" ? "boxes" : "band"; if (!b) CR.accent = p.frame.color; }
    if (old && !b && !p) { const s = old.frame.style; CR.border = "thin"; CR.accent = old.frame.color; CR.bw = +(old.frame.width * (s === "fullart" ? 0.7 : 1)).toFixed(2); CR.panel = s === "fullart" ? "band" : s === "classic" ? "boxes" : "none"; }
    if (!b && !p && !old && ty) CR.accent = ty.text.color;
    const t = n => { const l = crFind(n); return l ? l.text.text : ""; };
    CR.name = t("Nom"); CR.type = t("Type"); CR.effect = t("Effet").replace(/\n/g, " "); CR.artist = t("Artiste").replace(/^Illus\. /, "");
    const rn = t("Rareté et numéro"); CR.showNum = /\d\/\d/.test(rn); CR.showRar = !!rn && !/^\d/.test(rn); CR.rarity = curCard().rarity || ""; ui.crPanel = CR.panel;
  }
  function crUi() {
    const d = fmtDims(), mm = v => crNum(v / 100 * d.w) + " mm";
    $("#crBorderOpts").hidden = CR.border === "none"; $("#crGapW").hidden = CR.pos !== "in"; $("#o-cr-bw").value = mm(CR.bw); $("#o-cr-gap").value = mm(CR.gap);
    { const sr = $("#cr-showRar"), no = !CR.rarity; sr.disabled = no; if (no) { sr.checked = false; CR.showRar = false; } sr.closest("label").title = no ? "Choisis d'abord une rareté" : ""; const n = $("#cr-effect").value.length, o = $("#crEffN"); if (o) { o.textContent = n + " / 320"; o.hidden = n < 240; } }
    $("#crFinNote").hidden = CR.finish === "i-none"; $("#crCutNote").hidden = !(CR.border !== "none" && CR.pos === "edge" && CR.bw / 100 * d.w < 2.5);
  }
  function crList() {
    const box = $("#crList"), ls = project.front.layers; box.textContent = "";
    for (let i = ls.length - 1; i >= 0; i--) {
      const l = ls[i], row = document.createElement("div"); row.className = "crrow";
      row.innerHTML = ICO(l.kind === "image" ? "card" : l.kind === "text" ? "edit" : l.kind === "frame" ? "frame" : "layers", true) + '<span class="crrow__n"></span><span class="crrow__s"></span>';
      row.children[1].textContent = crLabel(l); row.children[2].textContent = l.kind === "text" ? l.text.text.replace(/\n/g, " ") : l.kind === "image" ? (l.fx.clip ? "Finition" : "Illustration") : "";
      const del = document.createElement("button"); del.type = "button"; del.className = "btn icon ghost"; del.title = "Supprimer"; del.setAttribute("aria-label", "Supprimer " + crLabel(l)); del.innerHTML = ICO("trash", true); del.addEventListener("click", () => crDelete(l)); row.append(del); box.append(row);
    }
    $("#crEmpty").hidden = ls.length > 0; const made = ls.some(l => l.name.endsWith(CR_TAG)); $("#crClear").disabled = !made; $("#crReplace").disabled = !ls.some(l => l.name.endsWith(CR_TAG) && l.kind === "text");
  }
  function crSync() {
    crRead();
    for (const k of Object.keys(CR)) { const el = $("#cr-" + k); if (!el || document.activeElement === el) continue; if (el.type === "checkbox") el.checked = !!CR[k]; else el.value = CR[k]; }
    const d = fmtDims(), b = project.print.bleed, px = v => Math.round(v / 25.4 * 300);
    $("#crFormat").textContent = `Ta carte fait ${crNum(d.w)} × ${crNum(d.h)} mm. Prépare l'illustration en ${crNum(d.w + 2 * b)} × ${crNum(d.h + 2 * b)} mm, fond perdu de ${crNum(b)} mm compris, soit ${px(d.w + 2 * b)} × ${px(d.h + 2 * b)} px à 300 dpi.`;
    imgSync(); crUi(); crList();
  }
  /* The form is live: a change rebuilds only the layer it concerns. A text the user moved keeps its place until the text background changes or "Replacer les textes" is pressed (loud === 2). */
  function crCompose(loud) {
    if (ui.face !== "front") setFace("front"); const doc = project.front; const boxes = CR.panel === "boxes", moved = ui.crPanel !== CR.panel || loud === 2; ui.crPanel = CR.panel; let changed = false;
    const drop = name => { const l = crFind(name); if (!l) return; doc.layers.splice(doc.layers.indexOf(l), 1); for (const g of [R, RB, T, PK]) if (g) g.drop(l.id); if (ui.selId === l.id) ui.selId = doc.layers[0] ? doc.layers[0].id : null; changed = true; };
    const put = (kind, name, sig, apply, pos) => {
      let l = crFind(name); const fresh = !l;
      if (fresh) { l = newLayer(kind, name + CR_TAG); applyPreset(l, "i-none"); l.fx.mask = 0; l.fx.maskInvert = 0;
        /* borders and text backgrounds go under the texts, the background under the border */
        let i = kind === "frame" ? doc.layers.findIndex(q => q.name.endsWith(CR_TAG) && (q.kind === "text" || (name === "Fond des textes" && q.kind === "frame"))) : -1; if (i < 0) i = doc.layers.length; doc.layers.splice(i, 0, l); }
      if (!fresh && l._crSig === sig && !moved) return; apply(l); if (pos && (fresh || moved)) { l.y = pos.y; l.x = pos.x === undefined ? 0.5 : pos.x; } l._crSig = sig; regen(l); changed = true; };
    const txt = (name, text, y, size, o, x) => { if (!text) { drop(name); return; } const props = Object.assign({ text, size, font: "Figtree", weight: "700", spacing: 1, color: "#ffffff", stroke: "#15120c", strokeW: 6, align: "center", upper: false, shadow: true }, o || {}); put("text", name, JSON.stringify(props), l => Object.assign(l.text, props), { x, y }); };
    drop("Cadre"); const on = CR.border !== "none", ins = on && CR.pos === "in" ? CR.gap : 0;
    if (!on) drop("Bordure"); else put("frame", "Bordure", [CR.border, CR.accent, CR.bw, ins, CR.finish].join("|"), l => { Object.assign(l.frame, { style: CR.border, color: CR.accent, width: CR.bw, inset: ins }); if (l.presetId !== CR.finish) { applyPreset(l, CR.finish); l.fx.mask = 0; l.fx.maskInvert = 0; } });
    const pw = on ? Math.max(1.5, CR.bw) : 3;
    if (CR.panel === "none") drop("Fond des textes"); else put("frame", "Fond des textes", [CR.panel, CR.accent, pw, ins].join("|"), l => Object.assign(l.frame, { style: boxes ? "classic" : "fullart", color: CR.accent, width: pw, inset: ins, noEdge: true }));
    /* default places stay clear of the border: "edge" is how far the border reaches into the card, as a fraction of its width */
    const a = aspect(), edge = on ? (ins + CR.bw) / 100 : 0, pm = (ins + pw * 1.6) / 100;
    const ny = boxes ? pm * a + 0.0425 : Math.max(0.085, edge * a + 0.05), fx = Math.max(0.03, (boxes ? pm + 0.02 : edge + 0.025) - 0.07), fy = boxes ? 0.915 : Math.min(0.935, 1 - edge * a - 0.03);
    txt("Nom", CR.name.trim(), ny, 4.8, { upper: true, spacing: 3, font: "Sora", weight: "600", strokeW: 5 });
    txt("Type", CR.type.trim(), boxes ? 0.615 : 0.69, 2.4, { weight: "600", color: CR.accent, upper: true, spacing: 8 });
    let eff = ""; if (CR.effect.trim()) { const size = 2.3, max = Math.max(18, Math.floor(0.84 * a / (size / 100 * 0.5))); const lines = []; for (const par of CR.effect.trim().split("\n")) { let cur = ""; for (const w of par.split(/\s+/)) { if (cur && (cur + " " + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; } lines.push(cur); } eff = lines.slice(0, 7).join("\n"); }
    txt("Effet", eff, boxes ? 0.765 : 0.805, 2.3, { weight: "500" });
    txt("Artiste", CR.artist.trim() ? "Illus. " + CR.artist.trim() : "", fy, 1.7, { weight: "600", align: "left" }, 0.5 + fx);
    const parts = []; if (CR.showRar && CR_RAR[CR.rarity]) parts.push(CR_RAR[CR.rarity]); if (CR.showNum) parts.push(pad3(project.cardIndex + 1) + "/" + pad3(project.cards.length));
    txt("Rareté et numéro", parts.join(" · "), fy, 1.7, { weight: "600", align: "right" }, 0.5 - fx);
    const c = curCard(); if (CR.name.trim() && c.name !== CR.name.trim()) { c.name = CR.name.trim(); changed = true; } if ((c.rarity || "") !== (CR.rarity || "")) { c.rarity = CR.rarity || ""; changed = true; }
    if (changed) { refreshLayers(); syncInspector(); invalidateThumbs(); updateCardNav(); ui.dirty = true; if (!ui.crLive) commit(); crList(); }
    crUi(); if (loud === 2) toast("Textes replacés à leur position d'origine"); else if (moved && changed) shimmer();
  }
  /* fonts first: text drawn on a canvas before its font is ready would keep the fallback font */
  function crRun(loud) { const ready = document.fonts && document.fonts.load ? Promise.all(["600 20px Sora", "700 20px Figtree", "600 20px Figtree", "500 20px Figtree"].map(f => document.fonts.load(f).catch(() => 0))) : Promise.resolve(); Promise.race([ready, new Promise(r => setTimeout(r, 1200))]).then(() => crCompose(loud)); }
  function crDelete(l) { if (!l || !project.front.layers.includes(l)) return; const label = crLabel(l); if (ui.face !== "front") setFace("front"); removeLayer(project.front, l.id); invalidateThumbs(); updateCardNav(); crSync(); toast(`« ${label} » supprimé. Ctrl + Z pour annuler`); }
  function crClear() {
    const doc = project.front, gone = doc.layers.filter(l => l.name.endsWith(CR_TAG)); if (!gone.length) { toast("Aucune bordure ni texte à effacer sur cette carte"); return; }
    for (const l of gone) { doc.layers.splice(doc.layers.indexOf(l), 1); for (const g of [R, RB, T, PK]) if (g) g.drop(l.id); } if (gone.some(l => l.id === ui.selId)) ui.selId = doc.layers[0] ? doc.layers[0].id : null;
    refreshLayers(); syncInspector(); invalidateThumbs(); updateCardNav(); ui.dirty = true; commit(); crSync(); toast("Bordure et textes effacés, l'illustration est conservée. Ctrl + Z pour annuler");
  }
  { const rs = $("#cr-rarity"); for (const [label] of RARITIES) { const o = document.createElement("option"); o.value = label; o.textContent = label + " (" + (CR_RAR[label] || "") + ")"; rs.append(o); }
    const fs = $("#cr-finish"); for (const [id, label] of CR_FIN) if (PRESET_BY_ID[id]) { const o = document.createElement("option"); o.value = id; o.textContent = label; fs.append(o); }
    /* choices apply at once, typed text after a short pause, sliders while they move (one undo step when released) */
    for (const k of Object.keys(CR)) { const el = $("#cr-" + k); if (!el) continue; const kind = el.type === "checkbox" ? "check" : el.type === "range" ? "range" : el.type === "color" ? "color" : (el.tagName === "TEXTAREA" || el.type === "text") ? "text" : "select";
      if (kind === "range") { el.addEventListener("input", () => { CR[k] = +el.value; crUi(); if (!ui.crLiveT) ui.crLiveT = setTimeout(() => { ui.crLiveT = 0; ui.crLive = true; crCompose(false); ui.crLive = false; }, 90); }); el.addEventListener("change", () => { clearTimeout(ui.crLiveT); ui.crLiveT = 0; CR[k] = +el.value; crCompose(false); commit(); }); continue; }
      el.addEventListener(kind === "select" || kind === "check" ? "change" : "input", () => { CR[k] = kind === "check" ? el.checked : el.value; crUi(); clearTimeout(ui.crT); ui.crT = setTimeout(() => crRun(false), kind === "text" ? 450 : kind === "color" ? 220 : 0); }); }
    $("#crReplace").addEventListener("click", () => { clearTimeout(ui.crT); crRun(2); });
    $("#crClear").addEventListener("click", () => { clearTimeout(ui.crT); crClear(); });
    /* Texts are placed with the mouse, directly on the card: hover shows the box of a text, dragging moves it, a click keeps it selected (cross or Delete key removes it) */
    const [, crMx] = cv(8, 8); const boxEl = document.createElement("div"); boxEl.className = "crbox"; boxEl.hidden = true; const delBtn = document.createElement("button"); delBtn.type = "button"; delBtn.className = "crbox__del"; delBtn.title = "Supprimer ce texte (touche Suppr)"; delBtn.setAttribute("aria-label", "Supprimer ce texte"); delBtn.innerHTML = ICO("close", true); boxEl.append(delBtn); $("#protect").append(boxEl); let drag = null, picked = null;
    const alive = l => l && project.front.layers.includes(l) ? l : null;
    const boxOf = l => { const t = l.text, H = 1000 / aspect(), size = H * t.size / 100; crMx.font = `${t.weight} ${size}px "${t.font}", "Manrope", sans-serif`; if ("letterSpacing" in crMx) crMx.letterSpacing = (t.spacing * size / 100) + "px"; const lines = (t.upper ? t.text.toUpperCase() : t.text).split("\n"); const w = Math.max(...lines.map(q => crMx.measureText(q).width)) / 1000 * l.scale, h = lines.length * size * 1.15 / H * l.scale; const ax = l.x + (t.align === "left" ? -0.43 : t.align === "right" ? 0.43 : 0) * l.scale; return { x: t.align === "left" ? ax : t.align === "right" ? ax - w : ax - w / 2, y: l.y - h / 2, w, h }; };
    const show = l => { l = alive(l); if (!l || ui.page !== "creation") { boxEl.hidden = true; return; } const b = boxOf(l); boxEl.hidden = false; boxEl.classList.toggle("is-picked", l === picked); boxEl.style.left = (b.x - 0.012) * 100 + "%"; boxEl.style.top = (b.y - 0.008) * 100 + "%"; boxEl.style.width = (b.w + 0.024) * 100 + "%"; boxEl.style.height = (b.h + 0.016) * 100 + "%"; };
    const onDel = e => e.target === delBtn || delBtn.contains(e.target);
    const hit = e => { if (ui.page !== "creation" || ui.face !== "front") return null; const r = card.getBoundingClientRect(); const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; const ls = project.front.layers; for (let i = ls.length - 1; i >= 0; i--) { const l = ls[i]; if (l.kind !== "text" || !l.visible || !l.text.text) continue; const b = boxOf(l); if (u >= b.x - 0.02 && u <= b.x + b.w + 0.02 && v >= b.y - 0.014 && v <= b.y + b.h + 0.014) return { l, u, v, r }; } return null; };
    bench.addEventListener("pointermove", e => { if (drag) { e.stopPropagation(); const u = (e.clientX - drag.r.left) / drag.r.width, v = (e.clientY - drag.r.top) / drag.r.height; drag.l.x = Math.min(1.4, Math.max(-0.4, drag.x0 + u - drag.u)); drag.l.y = Math.min(drag.img ? 1.5 : 1.05, Math.max(drag.img ? -0.5 : -0.05, drag.y0 + v - drag.v)); drag.moved = true; if (drag.img) imgSync(); else show(drag.l); ui.dirty = true; return; } if (onDel(e)) { e.stopPropagation(); return; } const h = hit(e); show(h ? h.l : picked); if (!ui.imgMove) bench.style.cursor = h ? "move" : ""; if (h) e.stopPropagation(); }, true);
    bench.addEventListener("pointerdown", e => { if (e.button !== 0 || onDel(e)) return; const h = hit(e); if (!h) { if (picked) { picked = null; show(null); } const im = null; if (im) { e.stopPropagation(); e.preventDefault(); const r = card.getBoundingClientRect(); drag = { l: im, img: true, u: (e.clientX - r.left) / r.width, v: (e.clientY - r.top) / r.height, r, x0: im.x, y0: im.y, moved: false }; try { bench.setPointerCapture(e.pointerId); } catch (err) {} } return; } e.stopPropagation(); e.preventDefault(); drag = { l: h.l, u: h.u, v: h.v, r: h.r, x0: h.l.x, y0: h.l.y, moved: false }; picked = h.l; show(picked); try { bench.setPointerCapture(e.pointerId); } catch (err) {} ui.selDoc = project.front.id; ui.selId = h.l.id; }, true);
    const endDrag = e => { if (!drag) return; e.stopPropagation(); const d = drag; drag = null; if (d.moved) { refreshLayers(); if (d.img) syncInspector(); invalidateThumbs(); commit(); } }; bench.addEventListener("pointerup", endDrag, true); bench.addEventListener("pointercancel", endDrag, true);
    bench.addEventListener("pointerleave", () => { if (!drag) show(picked); });
    /* while framing, the wheel over the card sizes the illustration around the pointer; outside the card it zooms the view. The step follows the size of the
       wheel event, so a trackpad (many small events) and a mouse (few large ones) feel the same */
    bench.addEventListener("wheel", e => { if (!ui.imgMove || ui.panMode || ui.space || e.target.closest(".stage__zoom, .stage__mode")) return; const r = card.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; const im = imgTarget(); if (!im) return; e.preventDefault(); e.stopPropagation(); const k = Math.min(1.2, Math.max(0.83, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.03 : 0.0008)))); imgScaleAt(im, k, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); ui.dirty = true; imgSync(); clearTimeout(ui.imgT); ui.imgT = setTimeout(() => { invalidateThumbs(); syncInspector(); commit(); }, 400); }, { capture: true, passive: false });
    delBtn.addEventListener("pointerdown", e => e.stopPropagation());
    delBtn.addEventListener("click", e => { e.stopPropagation(); const l = alive(picked); picked = null; show(null); if (l) crDelete(l); });
    document.addEventListener("keydown", e => { if (ui.page !== "creation" || !alive(picked) || /input|textarea|select/i.test((document.activeElement && document.activeElement.tagName) || "")) return; if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); const l = picked; picked = null; show(null); crDelete(l); } else if (e.key === "Escape") { picked = null; show(null); } });
    for (const b of $$("[data-go]")) b.addEventListener("click", () => { setPage(b.dataset.go); const m = $(".main .page:not([hidden])"); if (m) m.scrollTop = 0; });
    setTimeout(() => { const root = document.documentElement; if (!root.dataset.off) root.classList.remove("is-loading"); /* a file is missing (build.py): the page says so and stays closed */ const h = (location.hash || "").slice(1); setPage(PAGE_TEXT[h] ? h : "accueil"); }, 0);
  }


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


  /* ---- Studio (v70): the cards filmed on the 3D stage the mock-ups use. The movements are described in moves.js, in millimetres, and checked for collisions by tools/collide.js;
     here are the choices of the user, the camera, the light, the effects, the timeline, the recording. ---- */
  const ST_CATS = [["all", "Tous"], ["in", "Entrées et sorties"], ["rot", "Rotations"], ["light", "Lumière et détails"], ["loop", "Boucles"], ["hit", "Chocs et rebonds"], ["trio", "Trois cartes"], ["multi", "Plusieurs cartes"], ["deck", "Deck"], ["custom", "Personnalisé"]];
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
    ["lens", "Depuis l'objectif", "Tout contre la caméra, elle recule à sa place", 6, "in"],
    ["peek", "Coucou", "Elle pointe un coin, se cache, puis entre", 8, "in"],
    ["seed", "Hélice", "Elle descend en tournoyant comme une graine d'érable", 8, "in"],
    ["swoop", "Piqué", "Elle plonge, rase la table et se redresse", 7, "in"],
    ["spin", "Rotation complète", "Un tour entier, recto puis verso", 8, "rot"],
    ["flip", "Recto verso", "Demi-tour net, une pause sur chaque face", 8, "rot"],
    ["table", "Retournée sur la table", "Soulevée par un bord, puis reposée", 8, "rot"],
    ["spiral", "Spirale", "Deux tours en descendant vers la caméra", 7, "rot"],
    ["salto", "Salto", "Deux culbutes avant, avec une impulsion", 7, "rot"],
    ["diag", "Tour en diagonale", "Elle pivote autour de ses deux coins", 8, "rot"],
    ["boomerang", "Boomerang", "Un grand cercle vers le fond, et retour", 7, "rot"],
    ["barrel", "Tonneau", "Un tour sur elle-même dans chaque sens", 8, "rot"],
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
    ["sign", "Enseigne", "Suspendue par le haut, elle se balance", 7, "loop"],
    ["yoyo", "Yo-yo", "Elle descend, tourne vite en bas et remonte", 7, "loop"],
    ["eight", "Grand huit", "Elle dessine un huit dans l'espace", 8, "loop"],
    ["breeze", "Brise", "Elle ondule comme sous un souffle d'air", 6, "loop"],
    ["hover", "Lévitation à plat", "Couchée au-dessus de la table, elle tourne", 9, "loop"],
    ["rock", "Équilibre", "Posée sur sa tranche, elle oscille et se stabilise", 7, "loop"],
    ["slam", "Impact", "Elle s'abat sur la tranche, vibre, puis remonte", 6, "hit"],
    ["tap", "Sur le coin", "Elle tombe sur un coin et bascule jusqu'à l'équilibre", 6, "hit"],
    ["bounce", "Rebonds", "Lâchée debout, elle rebondit cinq fois sur sa tranche", 7, "hit"],
    ["slap", "Claquée sur la table", "Rabattue d'un coup, elle ploie et s'aplatit", 6, "hit"],
    ["skim", "Ricochets", "Trois rebonds au ras de la table, puis elle se dresse", 6, "hit"],
    ["clash", "Choc frontal", "Deux cartes se percutent par la tranche", 6, "hit"],
    ["dominos", "Dominos", "La première tombe et entraîne toutes les autres", 7, "hit"],
    ["crash", "Carambolage", "Une carte lancée disperse celles qui sont posées", 6, "hit"],
    ["crater", "Onde au sol", "Une carte s'écrase au milieu, les autres sautent", 6, "hit"],
    ["newton", "Pendule de Newton", "Le choc traverse la rangée, la dernière s'envole", 7, "hit"],
    ["magnet", "Aimants", "Les cartes s'attirent et claquent bord à bord", 7, "hit"],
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
    ["curtain3", "Lever de rideau", "Deux dos s'écartent et découvrent la carte du milieu", 9, "trio"],
    ["step3", "Un pas en avant", "Chacune s'avance, salue et reprend sa place", 10, "trio"],
    ["bounce3", "Trois rebonds", "Elles tombent debout, rebondissent et s'alignent", 8, "trio"],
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
    ["dial", "Cadran", "Un cercle de cartes qui tourne et se retourne", 10, "multi"],
    ["expo", "Visite guidée", "La caméra s'arrête devant chaque carte, puis recule", 12, "multi"],
    ["flock", "Vol en formation", "Elles arrivent en V, planent et repartent", 9, "multi"],
    ["wave", "Vague", "Une ondulation traverse la rangée", 8, "multi"],
    ["bellows", "Accordéon", "La rangée s'étire et se referme", 8, "multi"],
    ["drum", "Rouleau", "Les cartes défilent sur un tambour", 9, "multi"],
    ["rain", "Pluie de cartes", "Elles tombent en tournoyant et se posent", 9, "multi"],
    ["shuffle", "Mélange américain", "Deux paquets s'imbriquent, forment un pont et retombent", 10, "deck"],
    ["ribbon", "Ruban", "Le deck s'étale, puis se retourne comme des dominos", 10, "deck"],
    ["deck", "Tourbillon du deck", "Éparpillées, les cartes s'élèvent et retombent en pile", 9, "deck"],
    ["deal", "Distribution", "Trois cartes glissent sur la table, puis se retournent", 10, "deck"],
    ["tfan", "Éventail sur table", "Le deck s'ouvre en cercle, tourne et se referme", 9, "deck"],
    ["twist", "Colonne torsadée", "Le deck s'étire vers le haut et se vrille", 9, "deck"],
    ["rising", "La carte qui monte", "Une carte sort du deck, se retourne et passe devant", 9, "deck"],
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
  const ST_FXG = [["Autour de la carte", [["shadow", "Ombre portée"], ["halo", "Halo derrière la carte"], ["rim", "Aura de rareté"], ["glint", "Étincelles sur la finition"], ["trail", "Traînée de mouvement"], ["orbit", "Lumières en orbite"], ["rings", "Anneaux de lumière"], ["bolts", "Arcs électriques"], ["sweep", "Reflet qui balaie la carte"]]],
    ["Quand ça tape", [["puff", "Poussière au choc"], ["shock", "Onde de choc"], ["sparks", "Étincelles au choc"], ["shake", "Secousse au choc"]]],
    ["Dans l'air", [["dust", "Poussières lumineuses"], ["confetti", "Confettis"], ["embers", "Braises"], ["snow", "Neige"], ["petals", "Pétales"], ["fireworks", "Feu d'artifice"]]],
    ["Lumière et décor", [["spot", "Projecteur"], ["rays", "Rayons de lumière"], ["laser", "Faisceaux laser"], ["bokeh", "Lumières floues au fond"], ["mist", "Brume au sol"], ["smoke", "Fumée colorée"]]],
    ["Image", [["title", "Titre"], ["frame", "Filet d'encadrement"], ["bars", "Bandes cinéma"], ["vignette", "Vignettage"], ["grain", "Grain de film"], ["leak", "Fuite de lumière"]]]], ST_FX = ST_FXG.flatMap(g => g[1]);
  /* what can be set for each effect, besides its strength. n, size, speed: [name] from 25 to 300 %, 100 being as drawn; col: a colour of one's own; the others are lists */
  const ST_PAL = [["card", "Or et orange"], ["multi", "Multicolore"], ["gold", "Or"], ["silver", "Argent"], ["pastel", "Pastel"], ["back", "Couleurs du décor"]], ST_FXO = {
    halo: { size: "Étendue", col: 1 }, rim: { col: 1 }, glint: { n: "Quantité", size: "Taille", col: 1 }, trail: { size: "Longueur", mode: [["strands", "Fils de lumière"], ["veil", "Voile"]], col: 1 }, orbit: { n: "Nombre", size: "Distance", speed: "Vitesse", col: 1 }, rings: { n: "Nombre", size: "Diamètre", speed: "Vitesse", col: 1 }, bolts: { n: "Nombre", size: "Ampleur", speed: "Cadence", col: 1 },
    puff: { n: "Densité", size: "Étendue", col: 1 }, shock: { n: "Nombre d'anneaux", size: "Portée", col: 1 }, sparks: { n: "Quantité", size: "Portée", col: 1 },
    dust: { n: "Quantité", size: "Taille", speed: "Vitesse", col: 1 }, confetti: { n: "Quantité", size: "Taille", speed: "Vitesse", when: [["key", "Au moment fort"], ["start", "Dès le début"], ["all", "Pluie continue"]], mode: [["rect", "Papiers"], ["disc", "Ronds"], ["star", "Étoiles"], ["heart", "Cœurs"]], pal: ST_PAL, col: 1 }, embers: { n: "Quantité", size: "Taille", speed: "Vitesse", col: 1 }, snow: { n: "Quantité", size: "Taille", speed: "Vitesse", col: 1 }, petals: { n: "Quantité", size: "Taille", speed: "Vitesse", col: 1 }, fireworks: { n: "Étincelles", size: "Taille", speed: "Vitesse", when: [["key", "Au moment fort"], ["all", "Tout du long"]], pal: [["multi", "Multicolore"], ...ST_PAL.filter(p => p[0] !== "multi")], col: 1 },
    spot: { size: "Largeur", col: 1 }, rays: { size: "Portée", speed: "Vitesse", col: 1 }, laser: { n: "Nombre", size: "Épaisseur", speed: "Vitesse", col: 1 }, bokeh: { n: "Quantité", size: "Taille", speed: "Vitesse", mode: [["round", "Ronds"], ["hexa", "Hexagones"], ["star", "Étoiles"], ["heart", "Cœurs"]], col: 1 }, mist: { size: "Hauteur", speed: "Vitesse", col: 1 }, smoke: { n: "Densité", size: "Taille", speed: "Vitesse", col: 1 },
    frame: { size: "Marge", mode: [["line", "Filet"], ["double", "Double filet"], ["corners", "Coins seulement"]], col: 1 }, leak: { col: 1 } };
  const ST_FXC0 = { halo: "#ff8a3d", rim: "#ffc46b", glint: "#ffe9b0", trail: "#ff7a2f", orbit: "#ffb25c", rings: "#ff8a3d", bolts: "#6fc3ff", puff: "#b9a58e", shock: "#ffb27a", sparks: "#7fd0ff", dust: "#ffd9a0", confetti: "#e2590a", embers: "#ff6a1f", snow: "#ffffff", petals: "#f07fa0", fireworks: "#ffd76b", spot: "#ffe2b8", rays: "#ff9a4d", laser: "#ff2f5e", bokeh: "#ff9a4d", mist: "#b9c6e0", smoke: "#8a3dff", frame: "#ffffff", leak: "#ff7a2f" };
  /* read back from the browser: only what exists, within bounds */
  const stFxo = v => { const out = {}; if (v && typeof v === "object") for (const k in ST_FXO) { const a = v[k], d = ST_FXO[k], o = {}; if (!a || typeof a !== "object") continue; for (const f of ["n", "size", "speed"]) if (d[f] && isFinite(+a[f]) && a[f] !== null && a[f] !== undefined) o[f] = Math.max(25, Math.min(300, Math.round(+a[f]))); for (const f of ["when", "mode", "pal"]) if (d[f] && d[f].some(x => x[0] === a[f])) o[f] = a[f]; if (/^#[0-9a-f]{6}$/i.test(a.col || "")) o.col = a.col; if (Object.keys(o).length) out[k] = o; } return out; };
  /* the settings with a value: [at the start, lowest, highest, unit]. ST.o holds them all, each saved, each put back by the reset link of its group */
  const ST_OPT = { rep: [1, 1, 4, " fois"], turns: [0, 0, 5, ""], lift: [0, 0, 35, " %"], yawO: [0, -60, 60, "°"], pitO: [0, -30, 30, "°"], rolO: [0, -25, 25, "°"], sway: [0, 0, 100, " %"], swayN: [2, 1, 6, " fois"], open: [100, 40, 130, " %"], lag: [100, 40, 160, " %"], cmN: [1, 1, 4, " fois"], punch: [0, 0, 100, " %"], sat: [100, 0, 180, " %"], con: [100, 70, 145, " %"], hold: [0, 0, 4, " s"], amp: [100, 20, 180, " %"], flex: [100, 0, 220, " %"], curl: [18, 0, 100, " %"], mess: [30, 0, 100, " %"], gap: [100, 100, 160, " %"],
    focal: [48, 24, 110, " mm"], side: [0, -70, 70, "°"], roll: [0, -20, 20, "°"], cmA: [100, 20, 200, " %"], offx: [0, -30, 30, " %"], offy: [0, -30, 30, " %"],
    pool: [100, 40, 200, " %"], mir: [100, 0, 250, " %"], shS: [100, 30, 250, " %"],
    lAz: [0, -180, 180, "°"], lEl: [0, -35, 30, "°"], lPow: [100, 40, 180, " %"], lWarm: [0, -100, 100, ""], lFill: [100, 0, 220, " %"], lRim: [100, 0, 300, " %"], lSwing: [100, 0, 250, " %"] };
  const ST_SEL = { rhythm: [["even", "Régulier"], ["soft", "Doux au début et à la fin"], ["slow", "Ralenti au milieu"], ["quick", "Départ vif, arrivée posée"], ["late", "Départ lent, arrivée vive"], ["pulse", "Par à-coups"], ["rush", "Accéléré au milieu"], ["stops", "Arrêts sur image"]], cad: [["full", "Fluide"], ["12", "Image par image, 12 par seconde"], ["8", "Saccadé, 8 par seconde"]], fade: [["cut", "Coupe franche"], ["dark", "Fondu au noir"], ["white", "Fondu au blanc"], ["back", "Fondu sur le décor"]], grade: [["none", "Naturelle"], ["warm", "Chaude"], ["cold", "Froide"], ["film", "Argentique"], ["teal", "Orange et bleu"], ["bw", "Noir et blanc"], ["sepia", "Sépia"], ["dream", "Rêveuse"]], tiAnim: [["fade", "En fondu"], ["rise", "En montant"], ["wipe", "De gauche à droite"], ["zoom", "En s'approchant"], ["none", "Déjà là"]], dir: [["fwd", "À l'endroit"], ["rev", "À l'envers"], ["pp", "Aller et retour"]],
    cm: [["fixed", "Fixe"], ["arc", "Va-et-vient autour de la scène"], ["orbit", "Tour complet"], ["push", "Approche lente"], ["pull", "Recul lent"], ["crane", "Descente de grue"], ["breath", "Respiration"], ["hand", "Caméra à l'épaule"], ["spiral", "Approche en spirale"], ["truck", "Travelling latéral"], ["rise", "Montée de grue"], ["dutch", "Bascule de l'horizon"], ["pend", "Balancier"]], tiPos: [["bottom", "En bas"], ["top", "En haut"], ["center", "Au centre"]], tiFont: [["sora", "Moderne"], ["wide", "Large"], ["serif", "Classique"], ["mono", "Machine"]] };
  const ST_COL = { fc: "#7a4a2a", lc1: "#ff3d9a", lc2: "#23c8ff", tiCol: "#ffffff" }, ST_BOOL = { fcOn: false, lcOn: false, tiOwn: false }, ST_TXT = { tiText: "", tiSub: "" };
  const stDefaults = () => { const o = {}; for (const k in ST_OPT) o[k] = ST_OPT[k][0]; for (const k in ST_SEL) o[k] = ST_SEL[k][0][0]; return Object.assign(o, ST_COL, ST_BOOL, ST_TXT); };
  /* anything read back from the browser is checked: a value out of bounds, a word unknown to the lists, and the setting stays as it was */
  function stSetO(o, v) { if (!v || typeof v !== "object") return; for (const k in ST_OPT) if (v[k] !== undefined && isFinite(+v[k])) o[k] = Math.max(ST_OPT[k][1], Math.min(ST_OPT[k][2], +v[k])); for (const k in ST_SEL) if (ST_SEL[k].some(x => x[0] === v[k])) o[k] = v[k]; for (const k in ST_COL) if (/^#[0-9a-f]{6}$/i.test(v[k] || "")) o[k] = v[k]; for (const k in ST_BOOL) if (typeof v[k] === "boolean") o[k] = v[k]; for (const k in ST_TXT) if (typeof v[k] === "string") o[k] = v[k].slice(0, 60); }
  /* which settings mean something for which movement */
  const ST_AMP = new Set(["sign", "yoyo", "hero", "sweep", "pulse", "float", "tilt", "hand", "pendulum", "gleam", "eight", "breeze", "torch", "corners", "detail", "flick", "boomerang"]), ST_MESS = new Set(["waterfall", "cut", "grid"]);
  /* movements that stay in the air: they can also be turned, raised, given more turns or a sway without anything touching the table */
  const ST_AIR = new Set(["hero", "slide", "whirl", "reveal", "exit", "descend", "edge", "vanish", "leave", "lens", "peek", "seed", "spin", "flip", "spiral", "salto", "diag", "boomerang", "barrel", "sweep", "detail", "pulse", "corners", "torch", "gleam", "flick", "orbit", "dolly", "float", "tilt", "hand", "pendulum", "eight", "breeze", "sign", "yoyo", "frisbee"]);
  const ST_LIGHTS = [["studio", "Studio", {}], ["soft", "Douce", { lEl: 14, lFill: 170, lRim: 60, shS: 220 }], ["hard", "Franche", { lPow: 130, lFill: 45, lRim: 120, shS: 35 }], ["graze", "Rasante", { lAz: -30, lEl: -32, lPow: 125, lFill: 60, shS: 70 }], ["back", "Contre-jour", { lAz: 160, lEl: -8, lFill: 70, lRim: 260 }], ["gold", "Or du soir", { lAz: -28, lEl: -20, lWarm: 75, lPow: 115, lFill: 70 }], ["moon", "Clair de lune", { lWarm: -80, lPow: 80, lFill: 70, lRim: 190 }], ["neon", "Néon", { lcOn: true, lc1: "#ff3d9a", lc2: "#23c8ff", lPow: 75, lFill: 200, lRim: 280 }]];
  /* ready-made looks: backdrop, floor, light, effects and camera together. The movement and the cards stay the ones chosen */
  const ST_LOOKS = [
    ["Studio noir", { back: "dark", floor: "gloss" }, {}, ["halo", "vignette"]],
    ["Vitrine claire", { back: "white", floor: "gloss" }, { lFill: 150, shS: 190, mir: 80 }, []],
    ["Table de jeu", { back: "green", floor: "felt", cam: 12 }, { lEl: 6 }, ["vignette", "spot"]],
    ["Atelier", { back: "sand", floor: "wood", cam: 10 }, { lWarm: 35, lEl: -10, shS: 120 }, ["vignette"]],
    ["Néon", { back: "pink", floor: "gloss" }, { lcOn: true, lc1: "#ff3d9a", lc2: "#23c8ff", lPow: 75, lFill: 200, lRim: 280, mir: 170 }, ["halo", "bokeh", "mist", "vignette"]],
    ["Or du soir", { back: "dusk", floor: "matte" }, { lAz: -28, lEl: -20, lWarm: 75, lPow: 115, focal: 70 }, ["leak", "dust", "vignette"], { grade: "warm" }],
    ["Cinéma", { back: "steel", floor: "stone", zoom: 0.92 }, { focal: 85, cm: "push", lRim: 180, lFill: 60 }, ["bars", "grain", "vignette"], { grade: "teal" }],
    ["Musée", { back: "light", floor: "marble" }, { focal: 70, lEl: 12, shS: 150 }, ["spot", "frame"]],
    ["Fête", { back: "violet", floor: "gloss" }, { lPow: 115 }, ["confetti", "halo", "rays", "vignette"], {}, { confetti: { pal: "multi" } }],
    ["Épuré", { back: "blush", floor: "matte" }, { lFill: 160, shS: 230 }, []],
    ["Forge", { back: "black", floor: "slate" }, { lWarm: 60, lPow: 95, lRim: 170, lFill: 60 }, ["embers", "halo", "vignette"], {}, { halo: { col: "#ff6a1f" } }],
    ["Hiver", { back: "blue", floor: "gloss" }, { lWarm: -55, lRim: 180, mir: 130 }, ["snow", "mist", "vignette"], { grade: "cold" }],
    ["Printemps", { back: "blush", floor: "matte" }, { lFill: 150, shS: 190, lWarm: 15 }, ["petals"]],
    ["Orage", { back: "steel", floor: "slate" }, { lWarm: -40, lPow: 80, lRim: 260, lFill: 60 }, ["bolts", "smoke", "vignette"], {}, { smoke: { col: "#4a6a9a" } }],
    ["Concert", { back: "black", floor: "gloss" }, { lcOn: true, lc1: "#7a3dff", lc2: "#23c8ff", lPow: 85, lRim: 260, mir: 160 }, ["laser", "mist", "halo", "vignette"]],
    ["Noir et blanc", { back: "steel", floor: "matte" }, { lPow: 115, lFill: 70, shS: 80 }, ["grain", "vignette"], { grade: "bw", con: 112 }],
  ];
  const ST_FMT = { "1:1": [1080, 1080], "4:5": [1080, 1350], "9:16": [1080, 1920], "16:9": [1920, 1080] };
  const ST_RARE = { "Commune": [0.8, 0.82, 0.86], "Peu commune": [0.42, 0.9, 0.58], "Rare": [0.4, 0.66, 1], "Super rare": [0.72, 0.5, 1], "Ultra rare": [1, 0.8, 0.34], "Secrète": null, "Hyper rare": null };
  const ST = { g: null, t: 0, clock: 0, last: 0, raf: 0, playing: true, rec: null, anim: "hero", cat: "all", seqOn: false, seq: [], back: "dark", floor: "gloss", fmt: "4:5", dur: 8, loop: true, zoom: 1, cam: 4, flip: false, fxAmt: 1, count: 5, cards: [], fps: 30, rotate: false, lap: 0, kSel: 0, kLoop: true,
    keys: [{ yaw: -38, pitch: 6, roll: -3, x: -0.05, y: 0, z: -0.1 }, { yaw: 24, pitch: -5, roll: 2, x: 0.04, y: 0.02, z: 0.3 }, { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0 }],
    fx: { shadow: true, spot: false, halo: true, rim: false, sweep: false, glint: false, trail: false, dust: false, rays: false, title: false, grain: false, vignette: true, bokeh: false, confetti: false, mist: false, leak: false, frame: false, bars: false, puff: true, shock: false, sparks: false, shake: false, embers: false, snow: false, petals: false, fireworks: false, bolts: false, laser: false, orbit: false, rings: false, smoke: false }, fxv: {}, fxo: {}, fxOpen: "", o: stDefaults(), looks: [], c1: "#3b1d4a", c2: "#0c0612", fh: 0 };
  const ST_TABLE = new Set(["bounce", "bounce3", "throw3", "lift3", "podium3", "rail3", "tap", "slam", "slap", "skim", "dominos", "crash", "crater"]); /* cards lying on the table, or blocks standing on it: they need a floor */
  const stAnim = id => ST_ANIMS.find(a => a[0] === id) || ST_ANIMS[0], stMulti = id => { const c = stAnim(id)[4]; return c === "trio" || c === "multi" || c === "deck" || (c === "hit" && !!Moves.SCENES[id]); };
  try { const s = JSON.parse(localStorage.getItem("layrys-studio") || "null"); if (s) { if (s.fps === 60 || s.fps === 24) ST.fps = s.fps; stSetO(ST.o, s.o); if (s.fxv) for (const [k] of ST_FX) if (isFinite(+s.fxv[k]) && s.fxv[k] !== null) ST.fxv[k] = Math.max(20, Math.min(200, +s.fxv[k])); for (const k of ["anim", "back", "floor", "fmt", "dur", "loop", "c1", "c2", "zoom", "cam", "flip", "fxAmt", "seqOn", "count", "rotate", "kLoop"]) if (s[k] !== undefined) ST[k] = s[k]; if (Array.isArray(s.keys) && s.keys.length) ST.keys = s.keys.slice(0, 8).map(k => ({ yaw: +k.yaw || 0, pitch: +k.pitch || 0, roll: +k.roll || 0, x: +k.x || 0, y: +k.y || 0, z: +k.z || 0 })); if (Array.isArray(s.cards)) ST.cards = s.cards.filter(x => typeof x === "string").slice(0, 40); for (const [k] of ST_FX) if (s.fx && typeof s.fx[k] === "boolean") ST.fx[k] = s.fx[k]; ST.fxo = stFxo(s.fxo); if (!(s.v >= 81)) ST.fx.sweep = ST.fx.shake = false; /* the white band and the shaking frame used to be on from the start: now they are asked for */ if (s.fx && s.fx.floor === false && s.floor === undefined) ST.floor = "matte"; if (Array.isArray(s.seq)) ST.seq = s.seq.filter(id => ST_ANIMS.some(a => a[0] === id) && !stMulti(id)).slice(0, 6); if (!ST_FMT[ST.fmt]) ST.fmt = "4:5"; if (!ST_ANIMS.some(a => a[0] === ST.anim)) ST.anim = "hero"; if (!ST_BACKS.some(a => a[0] === ST.back)) ST.back = "dark"; if (!ST_FLOORS.some(a => a[0] === ST.floor)) ST.floor = "gloss"; ST.count = Math.max(2, Math.min(24, Math.round(+ST.count) || 5)); } } catch (e) {}
  const stState = () => ({ v: 81, anim: ST.anim, back: ST.back, floor: ST.floor, fmt: ST.fmt, dur: ST.dur, fps: ST.fps, loop: ST.loop, c1: ST.c1, c2: ST.c2, zoom: ST.zoom, cam: ST.cam, flip: ST.flip, fxAmt: ST.fxAmt, seqOn: ST.seqOn, seq: ST.seq, count: ST.count, cards: ST.cards, rotate: ST.rotate, keys: ST.keys, kLoop: ST.kLoop, fx: ST.fx, fxv: ST.fxv, fxo: ST.fxo, o: ST.o });
  const stSave = () => { try { localStorage.setItem("layrys-studio", JSON.stringify(stState())); } catch (e) {} };
  try { const l = JSON.parse(localStorage.getItem("layrys-studio-looks") || "null"); if (Array.isArray(l)) ST.looks = l.filter(x => x && typeof x.name === "string" && x.v).slice(0, 12); } catch (e) {}
  /* a look, taken from the present settings or put back: everything that is seen, not the movement nor the cards */
  const ST_LOOKO = ["focal", "side", "roll", "cm", "cmA", "offx", "offy", "pool", "mir", "shS", "lAz", "lEl", "lPow", "lWarm", "lFill", "lRim", "lSwing", "lcOn", "lc1", "lc2", "fcOn", "fc", "cmN", "punch", "sat", "con", "grade", "fade"];
  const stLookNow = () => { const o = {}; for (const k of ST_LOOKO) o[k] = ST.o[k]; return { back: ST.back, floor: ST.floor, c1: ST.c1, c2: ST.c2, zoom: ST.zoom, cam: ST.cam, fxAmt: ST.fxAmt, fx: { ...ST.fx }, fxv: { ...ST.fxv }, fxo: JSON.parse(JSON.stringify(ST.fxo)), o }; };
  function stLookPut(v) { const d = stDefaults(), o = {}; for (const k of ST_LOOKO) o[k] = d[k]; Object.assign(ST.o, o); stSetO(ST.o, v.o || {}); if (ST_BACKS.some(b => b[0] === v.back)) ST.back = v.back; if (ST_FLOORS.some(f => f[0] === v.floor)) ST.floor = v.floor; for (const k of ["c1", "c2"]) if (/^#[0-9a-f]{6}$/i.test(v[k] || "")) ST[k] = v[k]; ST.zoom = Math.max(0.65, Math.min(1.5, +v.zoom || 1)); ST.cam = Math.max(-12, Math.min(60, v.cam === undefined ? 4 : +v.cam || 0)); ST.fxAmt = Math.max(0.4, Math.min(1.7, +v.fxAmt || 1)); for (const [k] of ST_FX) ST.fx[k] = !!(v.fx && v.fx[k]); ST.fxo = stFxo(v.fxo); ST.fxv = {}; if (v.fxv) for (const [k] of ST_FX) if (+v.fxv[k]) ST.fxv[k] = Math.max(20, Math.min(200, +v.fxv[k])); stSave(); stUi(); stWake(600); }
  const stSeg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), TAU = Math.PI * 2;
  /* pose of the card on stage at time t. A sequence plays several movements back to back; each one starts from where the previous one ended, over a short blend */
  const stPose = (id, u) => { const o = ST.o, p = Moves.pose(id, u, ST.keys, ST.kLoop), a = o.amp / 100; if (a !== 1 && ST_AMP.has(id)) for (const f of ["yaw", "pitch", "roll", "x", "y", "z", "k"]) p[f] *= a;
    /* more turns: made while it arrives, while it leaves, or all along, so that it always ends facing the way it should */
    if (ST_AIR.has(id)) { const n = Math.round(o.turns) * TAU, c = stAnim(id)[4], w = o.sway / 100, m = Math.round(o.swayN); if (n) p.yaw += ["exit", "vanish", "leave"].includes(id) ? n * u * u * u : c === "in" ? -n * Math.pow(1 - Math.min(1, u / 0.6), 3) : n * (0.6 * u + 0.4 * Moves.sm(u));
      if (w) { p.yaw += 0.3 * w * Math.sin(u * TAU * m); p.pitch += 0.1 * w * Math.sin(u * TAU * m + 1.2); p.roll += 0.045 * w * Math.sin(u * TAU * m + 2.4); p.y += 0.025 * w * (1 + Math.sin(u * TAU * m * 2)); } p.yaw += o.yawO * Math.PI / 180; p.pitch += o.pitO * Math.PI / 180; p.roll += o.rolO * Math.PI / 180; p.y += o.lift / 100; } return p; };
  /* the rhythm: which moment of the movement is shown at which moment of the film. Each curve goes from 0 to 1; those meant for a loop leave as fast as they arrive */
  const ST_BEND = { even: t => t, soft: t => t + (Moves.sm(t) - t) * 0.75, slow: t => t + 0.13 * Math.sin(t * TAU), quick: t => 1 - Math.pow(1 - t, 1.7), late: t => Math.pow(t, 1.7), pulse: t => t - 0.035 * Math.sin(t * TAU * 4), rush: t => t - 0.13 * Math.sin(t * TAU), stops: t => { const n = 5, q = t * n, i = Math.min(n - 1, Math.floor(q)); return (i + Moves.sm(Math.min(1, (q - i) / 0.62))) / n; } };
  /* the movement can be played several times in one film: which of them, and where in it */
  const stRep = t => { const n = Math.round(ST.o.rep); if (n < 2) return [0, 1, t]; const i = Math.min(n - 1, Math.floor(t * n + 1e-9)); return [i, n, Math.min(1, t * n - i)]; };
  function stWarp(t0) { const o = ST.o, [, n, t] = stRep(t0), D0 = ST.dur / n, h = Math.min(o.hold, D0 * 0.6), u = Math.min(1, t * D0 / (D0 - h)), v = Math.max(0, Math.min(1, ST_BEND[o.rhythm](o.dir === "pp" ? 1 - Math.abs(1 - 2 * u) : u))); return o.dir === "rev" ? 1 - v : v; }
  const stWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function stSeqSteps() { const ids = ST.seq.length ? ST.seq : [ST.anim]; const tot = ids.reduce((s, id) => s + stAnim(id)[3], 0); let a = 0; return ids.map(id => { const w = stAnim(id)[3] / tot, o = { id, a, b: a + w }; a += w; return o; }); }
  function stPoseAt(t) {
    let p; if (ST.seqOn && ST.seq.length) { const steps = stSeqSteps(); let i = steps.findIndex(s => t < s.b); if (i < 0) i = steps.length - 1; const s = steps[i], u = stSeg(t, s.a, s.b); p = stPose(s.id, u);
      if (i > 0 && u < 0.2) { const q = stPose(steps[i - 1].id, 1), k = Moves.sm(u / 0.2); for (const f of ["x", "y", "z", "roll", "cp", "cd", "cy"]) p[f] = q[f] + (p[f] - q[f]) * k; p.k *= k; p.yaw = p.yaw + stWrap(q.yaw - p.yaw) * (1 - k); p.pitch = p.pitch + stWrap(q.pitch - p.pitch) * (1 - k); } }
    else p = stPose(ST.anim, t);
    if (ST.anim === "peek" && !ST.seqOn) { const [w, h] = ST_FMT[ST.fmt], r = w / h; p.x *= r / (2 * (r > 1.2 ? 0.7 : r < 0.7 ? 0.5 : r < 0.9 ? 0.6 : 0.64)) / 0.667; } if (ST.anim === "slide" || ST.seqOn) { const [w, h] = ST_FMT[ST.fmt]; if (Math.abs(p.x) > 0.1 && ST.anim !== "custom") p.x *= Math.min(1, 0.36 + 0.46 * w / h); } /* it comes in from the edge of the picture, whatever its width: something is visible from the first frame */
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
  function stCamMove(t) { const m = ST.o.cm, a = ST.o.cmA / 100, r = { yaw: 0, pitch: 0, dist: 1, x: 0, y: 0, roll: 0 }, e = Moves.sm(t) * 0.7 + t * 0.3, N = Math.round(ST.o.cmN), w = t * TAU * N; if (m === "arc") r.yaw = 24 * a * Math.sin(w); else if (m === "orbit") r.yaw = 360 * t * N; else if (m === "spiral") { r.yaw = -70 * a * N * (1 - e); r.dist = 1 + 0.34 * a * (1 - e); r.pitch = 9 * a * (1 - e); } else if (m === "truck") { r.x = 0.13 * a * (N > 1 ? Math.cos(w / 2) : 1 - 2 * e); r.yaw = -9 * a * (N > 1 ? Math.cos(w / 2) : 1 - 2 * e); } else if (m === "rise") { r.pitch = 32 * a * Moves.sm(t); r.dist = 1 + 0.14 * a * Moves.sm(t); } else if (m === "dutch") { r.roll = 13 * a * Math.sin(w); r.dist = 1 + 0.07 * a * Math.abs(Math.sin(w)); } else if (m === "pend") { r.yaw = 15 * a * Math.sin(w); r.roll = -5 * a * Math.sin(w); r.y = 0.012 * a * Math.cos(w * 2); } else if (m === "push") r.dist = 1 + 0.26 * a * (1 - 2 * e) + 0.04 * a; else if (m === "pull") r.dist = 1 - 0.26 * a * (1 - 2 * e) + 0.04 * a; else if (m === "crane") { r.pitch = 30 * a * (1 - Moves.sm(t)); r.dist = 1 + 0.12 * a * (1 - Moves.sm(t)); } else if (m === "breath") { r.dist = 1 + 0.045 * a * Math.sin(w); r.y = 0.006 * a * Math.sin(w * 2); }
    else if (m === "hand") { const c = t * ST.dur, n = (f, p) => Math.sin(c * f + p) * 0.6 + Math.sin(c * f * 2.13 + p * 1.7) * 0.4; r.yaw = 1.1 * a * n(0.9, 0.3); r.pitch = 0.7 * a * n(1.1, 2); r.roll = 0.55 * a * n(0.7, 4); r.x = 0.007 * a * n(1.3, 1); r.y = 0.006 * a * n(1.6, 5); r.dist = 1 + 0.008 * a * n(0.6, 3); } return r; }
  /* the dimensions the movements are worked out with. "Espacement" works them out for larger cards: the real ones, smaller, have more room and still cannot meet */
  function stDims(id, tall) { const d = fmtDims(); return { ...Moves.room({ W: d.w, H: d.h }, id, ST.o.gap / 100), R: d.r, T: ST_T, N: ST.count, flip: ST.flip, tall, mess: ST.o.mess / 100, open: ST.o.open / 100, lag: ST.o.lag / 100 }; }
  function stScene(t) {
    /* stop motion: the pictures change eight or twelve times a second. What the effects are timed on stays continuous */
    if (ST.o.cad !== "full" && !ST.walking) { const f = +ST.o.cad * ST.dur; t = Math.min(1, Math.floor(t * f + 1e-6) / f); }
    const d = fmtDims(), id = ST.seqOn && ST.seq.length ? "" : ST.anim, ch = stChosen(), lead = ST.cards.length ? ch[0] : project.cardIndex, u = stWarp(t);
    if (id && stMulti(id)) { const s = Moves.group(id, u, stDims(id, ST_FMT[ST.fmt][0] < ST_FMT[ST.fmt][1])); for (const c of s.cards) c.ci = id === "duo" ? lead : ch[c.i % ch.length]; return { cards: s.cards, solids: s.solids, cam: s.cam, u, marks: s.marks, single: false, n: s.n, lx: 0.5 * Math.sin(u * TAU), dk: 0 }; }
    /* a card is supple: it gives way when it speeds up, and it never is perfectly flat */
    const [ri, rn] = stRep(t), p = stPoseAt(u), at = v => stPoseAt(stWarp(Math.max(ri / rn + 1e-6, Math.min((ri + 1) / rn - (rn > 1 ? 1e-6 : 0), v)))) /* never across the moment it starts again */, fx = ST.o.flex / 100, cap = k => Math.max(-0.0078, Math.min(0.0078, k)); let auto = Moves.flexOf(at, t, ST.dur); if (auto && fx !== 1) auto = { ...auto, k: cap(auto.k * fx) }; if (p.k) p.k = cap(p.k * (0.35 + 0.65 * fx));
    const s = Moves.single(p, { W: d.w, H: d.h, R: d.r, curl: ST.o.curl / 100 * 0.0016 }, auto);
    return { cards: [{ i: 0, ci: ST.rotate && ch.length > 1 ? ch[(ST.lap * rn + ri + stStep(u)) % ch.length] : lead, f: s.f, bend: s.bend, sw: p.sw, burst: p.burst }], cam: { yaw: p.cy, pitch: p.cp, dist: p.cd }, u, marks: id && ST.o.amp === 100 ? Moves.MARKS[id] : null, single: true, n: 1, lx: p.lx, dk: p.dk || 0 };
  }
  /* The camera. One card: a fixed frame, so that arrivals and exits read as such. Several cards: the view that holds them all, worked out along the whole movement beforehand, then smoothed */
  /* a looped movement whose cards come back to where they began: the camera comes back too, over the last fifth, so that the restart is not seen */
  function stView(sc, t, asp) {
    const r = stView0(sc, t, asp), P = ST.planOk; if (!ST.loop || t < 0.78 || !P || !P.cyclic) return r;
    const sig = [ST.anim, ST.seqOn ? ST.seq.join() : "", ST.count, ST.cards.length, ST.fmt, asp.toFixed(3), ST.zoom, ST.cam, ST.fx.title, ST.floor, P.sig, JSON.stringify(ST.o)].join("|"); let c = ST.back0; if (!c || c.sig !== sig) { const a = stView0(stScene(0), 0, asp).v, b = stView0(stScene(1), 1, asp).v; c = ST.back0 = { sig, yaw: ((a.yaw - b.yaw + 540) % 360 + 360) % 360 - 180, dist: Math.log(a.dist / b.dist) }; for (const k of ["pitch", "tx", "ty", "tz", "roll"]) c[k] = a[k] - b[k]; c.cut = Math.abs(c.dist) > 0.5; /* a travel that ends on a wide view keeps it to the last picture, and starts again with a plain cut */ }
    if (c.cut) return r;
    const k = Moves.sm(Math.min(1, (t - 0.78) / 0.22)), v = r.v; v.dist *= Math.exp(c.dist * k); for (const q of ["yaw", "pitch", "tx", "ty", "tz", "roll"]) v[q] += c[q] * k; return r;
  }
  function stView0(sc, t, asp) {
    const d = fmtDims(), FOV = stFov(), th = Math.tan(FOV * Math.PI / 360), extra = ST.cam - 4, o = ST.o, m = stCamMove(t), titled = ST.fx.title && o.tiPos !== "center", roomT = titled ? 1.13 : 1, sgT = o.tiPos === "top" ? -1 : 1, floorOn = ST.floor !== "none";
    /* last touches, whatever the scene: distance, shift of the frame, tilted horizon, and the camera always stays above the floor */
    const done = (v, c, r) => { v.dist *= m.dist; const y = v.yaw * Math.PI / 180, sx = (o.offx / 100 + m.x) * 2 * v.dist * th * asp, sy = (o.offy / 100 + m.y) * 2 * v.dist * th; v.tx -= Math.cos(y) * sx; v.tz += Math.sin(y) * sx; v.ty -= sy; v.roll = o.roll + m.roll; v.fov = FOV; if (floorOn) { const lo = Math.asin(Math.max(-1, Math.min(1, (5 - v.ty) / v.dist))) * 180 / Math.PI; if (v.pitch < lo) v.pitch = lo; } return { v, c, r }; };
    if (sc.single) { const frac = (asp > 1.2 ? 0.7 : asp < 0.7 ? 0.5 : asp < 0.9 ? 0.6 : 0.64) / roomT, k = Math.max(0, Math.min(1, sc.cam.pitch / 40)), pitch = Math.min(86, Math.max(floorOn ? -2 : -30, sc.cam.pitch + ST.cam + m.pitch)), dist = d.h / (2 * frac * th) * sc.cam.dist * (1 - 0.1 * k) / ST.zoom, up = Math.max(0, sc.cards[0].f.o[1] - 3) * 0.72, hi = o.lift && (ST.seqOn || ST_AIR.has(ST.anim)) ? d.h * o.lift / 100 * 0.6 : 0;
      return done({ yaw: sc.cam.yaw + o.side + m.yaw, pitch, dist, tx: 0, ty: d.h * (Moves.LIFT * (1 - k) + 0.03 * k - sgT * (roomT - 1) * 0.5) + up * k + hi, tz: 0 }, [0, d.h * 0.45 * (1 - k) + hi, 0], d.h * (1.45 - 0.2 * k)); }
    const E = stDims(ST.anim, asp < 1), sig = [ST.anim, sc.n, asp.toFixed(3), JSON.stringify(E), d.w, d.h, ST.cam, roomT, FOV, o.side, o.cm, o.cmA, o.cmN, o.rep, o.rhythm, o.dir, o.hold, ST.dur, floorOn].join(); let trk = ST.trk;
    if (!trk || trk.sig !== sig) { const n = 24 * Math.round(o.rep), raw = []; let whole = null; /* a movement can ask for one frame throughout: around where everything ends, or around every place it goes through */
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
  /* the settings of one effect, ready to use: factors, and the colour in linear light when one was chosen */
  function stOpt(k) { const a = ST.fxo[k] || {}, d = ST_FXO[k] || {}, f = v => (v === undefined ? 100 : v) / 100, key = a.col || "", M = ST.colM || (ST.colM = {}); return { n: f(a.n), size: f(a.size), speed: f(a.speed), when: a.when || (d.when && d.when[0][0]), mode: a.mode || (d.mode && d.mode[0][0]), pal: a.pal || (d.pal && d.pal[0][0]), col: key ? M[key] || (M[key] = stRgb(key).map(v => Math.pow(v, 2.2))) : null }; }
  const stPal = (n, h) => ({ multi: [[0.85, 0.05, 0.08], [0.03, 0.3, 0.85], [0.97, 0.55, 0.03], [0.05, 0.5, 0.18], [0.45, 0.08, 0.7]], gold: [[0.93, 0.55, 0.1], [0.97, 0.74, 0.3], [0.75, 0.38, 0.05], [1, 0.88, 0.6]], silver: [[0.75, 0.78, 0.82], [0.5, 0.53, 0.58], [0.95, 0.96, 0.98]], pastel: [[0.93, 0.6, 0.68], [0.55, 0.75, 0.95], [0.97, 0.85, 0.55], [0.6, 0.88, 0.7], [0.78, 0.66, 0.95]], back: [h, h.map(v => Math.min(1, 0.4 + 0.6 * v)), h.map(v => v * 0.55), [0.92, 0.9, 0.86]] })[n] || [[0.93, 0.55, 0.07], [0.88, 0.2, 0.02], [0.86, 0.84, 0.78], h.map(v => Math.min(1, v * 1.5 + 0.04)), [0.97, 0.72, 0.28]];
  /* the colours of the whole picture: [saturation, contrast, lift of the blacks], gain of the lights, tint of the darks */
  function stGrade() { const o = ST.o, G = { none: [1, 1, 0, [1, 1, 1], [0, 0, 0]], warm: [1.04, 1.02, 0, [1.05, 1, 0.9], [0.012, 0.003, 0]], cold: [0.94, 1.03, 0, [0.93, 0.99, 1.07], [0, 0.004, 0.016]], film: [0.86, 0.94, 0.035, [1.03, 1, 0.94], [0.012, 0.012, 0.022]], teal: [1.06, 1.06, 0, [1.07, 1, 0.9], [-0.008, 0.014, 0.026]], bw: [0, 1.08, 0, [1, 1, 1], [0, 0, 0]], sepia: [0, 0.98, 0.02, [1.07, 0.97, 0.8], [0.02, 0.01, 0]], dream: [0.92, 0.9, 0.05, [1.04, 1, 1.05], [0.02, 0.008, 0.028]] }[o.grade] || null; if (!G || (o.grade === "none" && o.sat === 100 && o.con === 100)) return null; return { k: [G[0] * o.sat / 100, G[1] * o.con / 100, G[2], 1], gain: G[3], low: G[4] }; }
  /* where the shocks, the reveals and the calm moments are: worked out once per movement and setting, a few milliseconds per picture, all at once for a film */
  /* While the plan of a changed setting is being worked out, the effects go on with the one before, stretched to the new length: they do not go out and come back at every touch of a slider */
  function stPlan(all) { const p = stPlanNew(all); if (p.done) return ST.planOk = p; const q = ST.planOk; if (!q || q.of !== p.of) return p; if (q.dur === ST.dur) return q; if (ST.planFit && ST.planFit.q === q && ST.planFit.dur === ST.dur) return ST.planFit; const r = ST.dur / q.dur, m = l => l.map(h => ({ ...h, t: h.t * r })); return ST.planFit = { ...q, q, dur: ST.dur, hits: m(q.hits), reveals: m(q.reveals), calm: q.calm.map(c => ({ ...c, a: c.a * r, b: c.b * r })), key: q.key * r }; }
  function stPlanNew(all) {
    const d = fmtDims(), o = ST.o, seq = ST.seqOn && ST.seq.length, fl = ST.floor !== "none", asp = ST_FMT[ST.fmt][0] / ST_FMT[ST.fmt][1], sig = [seq ? ST.seq.join() : ST.anim, ST.count, ST.dur, ST.flip, asp.toFixed(2), d.w, d.h, d.r, o.rhythm, o.dir, o.hold, o.amp, o.flex, o.curl, o.mess, o.gap, o.open, o.lag, o.rep, o.turns, o.lift, o.yawO, o.pitO, o.rolO, o.sway, o.swayN, o.side, ST.cam, fl, ST.anim === "custom" ? JSON.stringify(ST.keys) + ST.kLoop : ""].join("|");
    if (!ST.plan || ST.plan.sig !== sig) { ST.plan = StageFx.walk(stScene, (t, sc) => { const y = (sc.cam.yaw + o.side) * Math.PI / 180, p = Math.max(-0.5, Math.min(1.4, ((sc.cam.pitch || 0) + ST.cam) * Math.PI / 180)); return [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)]; }, { W: d.w, H: d.h, dur: ST.dur, floor: fl }); ST.plan.sig = sig; ST.plan.of = (seq ? ST.seq.join() : ST.anim) + "/" + ST.count + "/" + fl; }
    ST.walking = true; try { ST.plan.next(all ? 1e9 : 7); } finally { ST.walking = false; } return ST.plan;
  }
  function stSides() { const out = new Map(), asp = ST.g.cvs.width / ST.g.cvs.height, V = Mock3D.V; for (let i = 0; i < 12; i++) { const t = i / 12, sc = stScene(t), eye = ST.g.k.camera(stView(sc, t, asp).v).eye; for (const c of sc.cards) { const fr = V.dot(V.sub(eye, c.f.o), c.f.z) >= 0; out.set("st" + c.ci + (fr ? "f" : "b"), { k: "st" + c.ci + (fr ? "f" : "b"), c, fr }); } } return [...out.values()].slice(0, 24); }
  function stDraw(t, steps) {
    const g = ST.g; if (!g || !CORE || CORE.lost) return; stResize(); g.tick++; const W = g.cvs.width, H = g.cvs.height, asp = W / H, d = fmtDims(), fx = ST.fx, o = ST.o, fa = k => ST.fxAmt * (ST.fxv[k] === undefined ? 100 : ST.fxv[k]) / 100, sc = stScene(t), L = lightDef(), V = Mock3D.V, kit = MockScenes.kit, items = [], q2 = (v, s = 0.04) => Math.round(v / s) * s;
    const { v: view, c: ctr, r: rad } = stView(sc, t, asp), plan = stPlan(ST.rec || ST.still); if (steps && !ST.plan.done) return false; const sec = t * ST.dur, ids = {}, wrap = !!plan.cyclic && ST.loop && (ST.lap > 0 || !!ST.rec), opt = stOpt, onlySweep = !fx.sweep && (ST.seqOn && ST.seq.length ? ["sweep", "torch"].includes(stSeqSteps()[stStep(sc.u)].id) : ST.anim === "sweep" || ST.anim === "torch"), swOn = fx.sweep || onlySweep; for (const c of sc.cards) c.id = c.i + "#" + (ids[c.i] = (ids[c.i] || 0) + 1);
    if (fx.shake && plan.done) { const k = StageFx.shake(plan, sec, fa("shake"), wrap), y = view.yaw * Math.PI / 180, h = 2 * view.dist * Math.tan(stFov() * Math.PI / 360); view.ty += k.y * h; view.tx += Math.cos(y) * k.x * h; view.tz -= Math.sin(y) * k.x * h; view.roll = (view.roll || 0) + k.r; }
    /* a quick push of the lens at the great moment, that eases back */
    if (o.punch && plan.done) { let a = sec - plan.key; if (a < -0.3 && wrap) a += ST.dur; view.dist *= 1 - 0.0024 * o.punch * (a < 0 ? Moves.sm(stSeg(a, -0.14, 0)) : Math.exp(-2.6 * a)); }
    const cam = Object.assign(g.k.camera(view), { yaw0: view.yaw * Math.PI / 180 }), th = Math.tan(stFov() * Math.PI / 360), floorOn = ST.floor !== "none", burst = fx.halo || fx.rays ? Math.max(0, ...sc.cards.map(c => c.burst || 0)) : 0 /* before the first card comes in there is none */;
    const [c1, c2] = stColors(), lum = c1[0] * 0.3 + c1[1] * 0.59 + c1[2] * 0.11, lightBg = lum > 0.5, haloCol = lightBg ? [0.5, 0.48, 0.42] : [Math.min(1, c1[0] * 1.5 + 0.24), Math.min(1, c1[1] * 1.5 + 0.22), Math.min(1, c1[2] * 1.5 + 0.21)], haloOwn = opt("halo").col, rimOwn = ST.fxo.rim && ST.fxo.rim.col ? stRgb(ST.fxo.rim.col) : null;
    /* the light: up and to the left, it swings a little with the movement. The user's own light settings (warmth, strength, softness) apply here too */
    const mf = ST_FLOOR_M[ST.floor], az = (-34 + 46 * sc.lx * o.lSwing / 100 + o.lAz) * Math.PI / 180, el = Math.max(14, Math.min(86, (sc.single && !sc.cam.pitch ? 50 : 60) + o.lEl)) * Math.PI / 180, wm = Math.max(-1.2, Math.min(1.2, (L.warm || 0) + o.lWarm / 100)), pw = o.lPow / 100, tint = (c, v) => o.lcOn ? c.map(q => (0.12 + 0.88 * q) * v) : null, key = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], kc = [1, 0.985 - 0.09 * Math.max(0, wm) + 0.01 * wm, 0.96 - 0.3 * wm].map((v, i) => Math.min(1, wm < 0 && !i ? 1 + 0.22 * wm : v) * 0.6 * pw);
    const lt = { key, keyCol: kc, fillCol: (tint(stRgb(o.lc1), 0.34) || [0.25, 0.26, 0.28]).map(v => v * o.lFill / 100), ambCol: [0.24, 0.24, 0.26].map(v => v * (0.6 + 0.4 * Math.min(1.5, o.lFill / 100))), rimCol: (tint(stRgb(o.lc2), 0.6) || (lightBg ? [0.2, 0.2, 0.2] : [0.42, 0.42, 0.46])).map(v => v * o.lRim / 100), env: lightBg ? 1 : 0.85, exp: 1, dim: [1, 1, 1].map(v => v * (1 - sc.dk)), shadow: fx.shadow ? (lightBg ? 1.2 : 1.6) * Math.min(1.4, (ST.fxv.shadow === undefined ? 100 : ST.fxv.shadow) / 100) : 0, soft: (1.3 + 0.5 * (L.soft || 0)) * o.shS / 100, mirror: Math.min(0.9, (ST.floor === "gloss" ? (lightBg ? 0.2 : 0.34) : ST.floor === "matte" ? 0.05 : mf ? mf[2] : 0) * o.mir / 100), vignette: fx.vignette ? (lightBg ? 0.2 : 0.5) * fa("vignette") : 0, grain: fx.grain ? 0.1 * fa("grain") : 0, time: fx.grain ? ST.clock : 0, calm: (L.power || 1) * (0.55 + 0.45 * pw), wait: !ST.rec && !ST.still, card: { warm: wm, z: L.z, env: L.env || 0, soft: L.soft || 0 } };
    { const w = wm, g = 0.5 + 0.5 * pw, fl = Math.min(1.6, o.lFill / 100), col = (c, v) => stRgb(c).map(q => Math.pow(q, 2.2) * v); lt.mood = { k: [w < 0 ? 1 + 0.3 * w : 1, w > 0 ? 1 - 0.13 * w : 1 + 0.08 * w, w > 0 ? 1 - 0.42 * w : 1].map(v => v * g * (o.lcOn ? 0.5 : 1)), low: Math.min(0.92, 0.5 + 0.24 * fl), c: ctr, r: cam.right.map(v => v / Math.max(d.w * 1.5, rad * 1.05)), a: o.lcOn ? col(o.lc1, 0.42 * fl) : null, b: o.lcOn ? col(o.lc2, 0.24 * Math.min(3, o.lRim / 100)) : null }; }
    /* the cards: which side looks at the camera, and how large it is on screen */
    const ed = mkEdge(), side = { kind: 6, color: [...ed.rgb, 1], p: [ed.metal, 1, ed.core, 0] }, mat = k => ({ kind: 0, tex: g.k.tex(k), p: [1, 0, 0, 0] }); let near = 1e9;
    for (const c of sc.cards) { const e = V.sub(cam.eye, c.f.o), m = c.bend && Math.abs(c.bend.k) > 0.004; c.front = V.dot(e, c.f.z) >= 0; c.both = m || (lt.mirror > 0.06 && c.f.o[1] > 4 && Math.abs(c.f.z[1]) > 0.25) || Math.abs(V.dot(V.norm(e), c.f.z)) < 0.12; c.d = V.dot(e, cam.back); if (c.d > 1) near = Math.min(near, c.d); }
    if (sc.cards.length) { const want = Math.min(ST.rec || ST.still ? 1400 : ui.low ? 640 : 1100, Math.max(230, H * d.h / (2 * th * near) * (sc.n > 12 ? 0.85 : 1))), step = [256, 384, 512, 704, 960, 1232, 1400].find(s => s >= want * 0.94) || 1400; if (!(ST.fh >= want * 0.94 && ST.fh * 0.5 < want)) ST.fh = step; }
    /* faces: any face never drawn is drawn now; beyond that, the two that waited longest are refreshed, so many cards cost no more than two */
    const faces = new Map(); for (const c of sc.cards) for (const fr of c.both ? [true, false] : [c.front]) { const k = "st" + c.ci + (fr ? "f" : "b"); if (!faces.has(k)) faces.set(k, { k, c, fr }); if (fr && swOn) { const w = c.sw > 0 && c.sw < 1 ? c.sw : !onlySweep && (c.sw === undefined || c.sw < 0) ? StageFx.sweepAt(plan, c.id, sec) : -1; if (w > 0) faces.get(k).sw = w; } }
    const stamp = f => g.faces.has(f.k) ? g.faces.get(f.k) : -1, order = [...faces.values()].sort((a, b) => stamp(a) - stamp(b)); let left = ST.rec || ST.still ? 8 : ST.lowOn ? (ui.soft && ST.playing && !steps && (ST.odd = !ST.odd) ? 0 : 1) : 2; /* without a graphics card, the light on the cards is refreshed every other picture */ if (steps) { if (!ST.pre) ST.pre = stSides(); for (const f of ST.pre) if (!faces.has(f.k) && stamp(f) < 0) order.push(f); } const f0 = performance.now(); let late = false;
    for (const f of order) { if (steps) { if (stamp(f) >= 0) continue; if (performance.now() - f0 > 10) { late = true; break; } } else if (stamp(f) >= 0 && left-- <= 0) break; const card = f.c.ci === project.cardIndex ? project : project.cards[f.c.ci]; if (!card) continue; const doc = f.fr ? card.front : card.back; if (!doc) continue; const F = f.c.f; if (faceDraw(g.k, f.fr ? { c: F.o, r: F.x, u: F.y, n: F.z } : { c: F.o, r: V.mul(F.x, -1), u: F.y, n: V.mul(F.z, -1) }, doc, f.k, cam.eye, lt, aspect(), Math.round(ST.fh * aspect() / 4) * 4, ST.fh, swOn && f.fr ? f.sw : 0) === false) { late = !!steps; ST.need = Math.max(ST.need || 0, 2); continue; } g.faces.set(f.k, g.tick); }
    if (late) return false; for (const c of sc.cards) items.push({ leaf: true, W: d.w, H: d.h, R: d.r, T: ST_T, nx: 14, ny: 14, f: c.f, bend: c.bend, front: mat("st" + c.ci + "f"), back: mat("st" + c.ci + "b"), side });
    /* the blocks the cards stand in: pale on a pale backdrop, dark on a dark one, with a touch of its colour */
    if (sc.solids) { const wood = lightBg ? c1.map(v => 0.84 + 0.12 * v) : c1.map(v => 0.075 + 0.2 * v); for (const b of sc.solids) { const key = "blk" + [b.w, b.h, b.d].map(v => v.toFixed(1)).join("_"); g.k.mesh(key, () => b.in ? Mock3D.slabMesh(b.w, b.h, b.d, 0.2, 0) : Mock3D.slabMesh(b.w, b.h, b.d, 1.2, 1)); for (const group of ["front", "back", "side"]) items.push({ mesh: key, group, f: kit.frame(kit.ROOT, b.x, b.y, b.z), size: [b.w, b.h], rad: 1.2, kind: 1, layer: 2, color: [...wood, 1], p: [-0.55, 0, 0, 0] /* dead matt: a satin side would flash white in the floor */ }); } }
    /* the floor: one sheet with the backdrop, or a woven playmat; right under a card that lies on it, a thin dark line of contact */
    const fr0 = kit.frame(kit.ROOT, 0, 0, 0, 0, -90, 0), Rf = Math.max(380, rad * 3), quad = (f, w, h, m) => items.push({ mesh: "quad", group: "all", f, w, h, size: [w, h], ...m });
    if (floorOn) { const mc = mf && o.fcOn ? stRgb(o.fc) : mf && mf[0] ? mf[0] : lightBg ? c1.map(v => v * 0.8) : c1.map(v => v * 0.85 + 0.045); quad(fr0, Rf * 2.4, Rf * 2.4, { kind: 5, layer: 0, clip: 0, color: [...mc, 1], p: [(lightBg ? 0.04 : ST.floor === "matte" ? 0.35 : 0.5) * o.pool / 100, ST.floor === "matte" ? 0.3 : 0, Rf, mf ? mf[1] : 0] });
      if (fx.shadow) { let n = 0; for (const c of sc.cards) { const y = c.f.o[1], flat = Math.abs(c.f.z[1]); if (y > 7 || flat < 0.9 || n > 14 || sc.cards.some(o => o !== c && o.f.o[1] < y - 0.1 && Math.hypot(o.f.o[0] - c.f.o[0], o.f.o[2] - c.f.o[2]) < 12)) continue; n++; const a = 0.75 * (1 - y / 7); quad(kit.frame({ o: [c.f.o[0], 0.05, c.f.o[2]], x: V.norm([c.f.x[0], 0, c.f.x[2]]), y: V.norm([c.f.y[0], 0, c.f.y[2]]), z: [0, 1, 0] }, 0, 0, 0), d.w + 7, d.h + 7, { kind: 3, layer: 1, clip: 1, rad: 5, color: [0, 0, 0, q2(a, 0.1)], p: [2.4, 0, 0, 0] }); } } }
    /* the aura of the rarity follows the outline of the card, bends with it, and lives like a flame */
    const C0 = sc.single && sc.cards.length ? sc.cards[0].f.o : [view.tx, view.ty, view.tz], lin = c => c.map(v => Math.pow(Math.max(0, v), 2.2));
    if (fx.rim) for (const c of sc.cards.slice(0, 16)) { const m = 44, a = q2((lightBg ? 0.4 : 0.85) * fa("rim") / (sc.single ? 1 : 1.5)), M = { kind: 15, color: [...lin(rimOwn || stAura(c.ci, lightBg ? [0.8, 0.5, 0.16] : [1, 0.8, 0.46])), a], p: [d.w, d.h, d.r, 0], size: [d.w + m, d.h + m] }; items.push({ leaf: true, W: d.w + m, H: d.h + m, R: 4, T: 0.02, nx: 16, ny: 18, f: c.f, bend: c.bend, front: M, cast: 0, layer: 5, free: true }); }
    /* the backdrop: dark edges, a pool of the chosen colour, and the halo that follows the subject */
    const px = V.sub(C0, cam.eye), pz = -V.dot(px, cam.back), gx = V.dot(px, cam.right) / (pz * th * asp) / 2, gy = V.dot(px, cam.up) / (pz * th) / 2, ha = (fx.halo ? (lightBg ? 0.1 : 0.3) * fa("halo") : 0) + burst * (lightBg ? 0.14 : 0.42);
    const dim = fx.spot && !lightBg ? 1 - 0.55 * Math.min(1, fa("spot")) : 1; const scene = { items, bg: c2.map(v => v * dim), glow: { x: Math.max(-0.4, Math.min(0.4, gx)), y: Math.max(-0.35, Math.min(0.4, gy + 0.03)), k: 0, w: 2.6 * 100 / o.pool, color: [c1[0] - c2[0], c1[1] - c2[1], c1[2] - c2[2]].map(v => v * dim), a: 1, halo: (haloOwn ? stRgb(ST.fxo.halo.col).map(v => 0.1 + 0.9 * v) : haloCol).map(v => v * ha), haloW: (sc.single ? 7 : 5) / Math.max(0.3, opt("halo").size) }, target: ctr, center: [C0[0], 0, C0[2]], shadowR: rad * 0.95, floorY: floorOn ? 0 : -1e5, plain: !mf };
    /* every other effect: see stagefx.js. They are led by what happens on stage, never by chance */
    if (plan.done) { const haloL = lin(haloCol), warm = [1.0, 0.62, 0.3], P = [warm, [1, 0.86, 0.68], haloL.map(v => v * 1.2), o.lcOn ? lin(stRgb(o.lc1)) : [0.75, 0.85, 1], o.lcOn ? lin(stRgb(o.lc2)) : warm]; scene.clock = ST.clock;
      scene.fx = StageFx.build({ t: sec, dur: ST.dur, clock: ST.clock, loop: ST.loop, wrap, opt, pal: n => stPal(n, haloL), plan, cam, view, ctr, rad, th, asp, floor: floorOn, plain: !mf, light: lightBg, haloL, key, cards: sc.cards, single: sc.single, W: d.w, H0: d.h, sub: C0, burst, px: 2 * view.dist * th / H, low: ui.low && !ST.rec && !ST.still, on: k => !!fx[k], amt: fa, base: [view.tx, floorOn ? 3 : view.ty - view.dist * th * 1.1, view.tz], lampCols: P, trailCol: c => { const a = lin(stAura(c.ci, haloCol)), m = Math.max(...a, 0.2); return a.map(v => 0.35 + 0.9 * v / m); },
        lamps: [[key, 1], [V.norm([-0.75, 0.3, 0.6]), 0.8], [V.norm([0.8, 0.15, 0.6]), 0.8], [V.norm([0.1, 0.75, 0.65]), 0.7], [V.norm([0.3, -0.35, 0.9]), 0.5]] }, stScene); }
    if (fx.leak) { const u = Math.max(-1, Math.min(1, (sec - plan.key) / 0.85)), pulse = plan.done ? Math.cos(u * Math.PI / 2) : 0; lt.leak = [Math.min(1.2, 0.5 * fa("leak")) * (lightBg ? 0.7 : 1), ST.clock, 0.4 * pulse * pulse, u * 1.1]; lt.leakCol = opt("leak").col; }
    lt.grade = stGrade();
    g.k.core.quality(ST.rec || ST.still ? 2 : ui.low ? 0 : 1); if (g.k.core.draw(scene, view, lt, W, H, ST.playing && !ST.still, steps) === false) return false; g.scene = scene; g.view = view;
    const x = g.x; x.globalAlpha = 1; x.globalCompositeOperation = "copy"; x.drawImage(g.k.core.canvas, 0, 0, W, H); x.globalCompositeOperation = "source-over";
    /* what is laid over the picture: bands, thin frame, title */
    const bar = fx.bars ? Math.round(asp > 1 ? Math.max(0, H - W / 2.39) / 2 : H * 0.075 * Math.min(1.6, fa("bars"))) : 0; if (bar) { x.fillStyle = "#000"; x.fillRect(0, 0, W, bar); x.fillRect(0, H - bar, W, bar); }
    if (fx.frame) { const fo = ST.fxo.frame || {}, m2 = Math.min(W, H) * 0.045 * opt("frame").size, lw = Math.max(1, Math.min(W, H) * 0.0024 * Math.min(2, fa("frame"))); x.strokeStyle = fo.col || (o.tiOwn ? o.tiCol : lightBg ? "rgba(23,20,15,.7)" : "rgba(255,255,255,.75)"); x.lineWidth = lw; const X0 = m2, Y0 = bar + m2, X1 = W - m2, Y1 = H - bar - m2; if (fo.mode === "corners") { const l = Math.min(W, H) * 0.09; x.beginPath(); for (const [a, b, s, q] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X1, Y1, -1, -1], [X0, Y1, 1, -1]]) { x.moveTo(a + s * l, b); x.lineTo(a, b); x.lineTo(a, b + q * l); } x.lineWidth = lw * 1.6; x.stroke(); } else { x.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); if (fo.mode === "double") { const g2 = lw * 4.5; x.lineWidth = lw * 0.6; x.strokeRect(X0 + g2, Y0 + g2, X1 - X0 - g2 * 2, Y1 - Y0 - g2 * 2); } } }
    if (fx.title) { const c = stTitle(g, lightBg, sc.cards.length ? sc.cards[0].ci : project.cardIndex, sc.single || ST.anim === "duo" || ST.anim === "evolve" ? 0 : sc.n), zt = (ST.fxv.title === undefined ? 100 : ST.fxv.title) / 100, w = Math.min(W * 0.96, Math.min(W * 0.875, H * 0.125 * 1024 / 220) * zt), h = w * 220 / 1024, cy = o.tiPos === "top" ? Math.max(H * 0.11, bar + h * 0.55) : o.tiPos === "center" ? H * 0.5 : Math.min(H * 0.89, H - bar - h * 0.55); const q = o.tiAnim === "none" || !(ST.rec || ST.playing) ? 1 : stSeg(sec, 0.25, 1.15), e = 1 - Math.pow(1 - q, 3), z = o.tiAnim === "zoom" ? 1.12 - 0.12 * e : 1, dy = o.tiAnim === "rise" ? (1 - e) * h * 0.35 : 0; x.globalAlpha = o.tiAnim === "wipe" ? 1 : e; if (o.tiAnim === "wipe" && e < 1) { x.save(); x.beginPath(); x.rect((W - w) / 2, cy - h, w * e, h * 2); x.clip(); } x.drawImage(c, (W - w * z) / 2, cy - h * z / 2 + dy, w * z, h * z); if (o.tiAnim === "wipe" && e < 1) x.restore(); x.globalAlpha = 1; }
    /* how the film opens and closes */
    if (o.fade !== "cut" && (ST.playing || ST.rec || ST.still)) { const f = Math.min(0.7, ST.dur * 0.14), a = 1 - Moves.sm(Math.min(1, stSeg(sec, 0, f), stSeg(ST.dur - sec, 0, f))); if (a > 0.002) { x.globalAlpha = a; x.fillStyle = o.fade === "dark" ? "#000" : o.fade === "white" ? "#fff" : `rgb(${c2.map(v => Math.round(v * 255)).join()})`; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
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
    const o = ST.o, d = stDefaults(), mine = !multiSel || seq, air = mine && (seq ? ST.seq.some(id => ST_AIR.has(id)) : ST_AIR.has(ST.anim)), hide = { amp: !(seq ? ST.seq.some(id => ST_AMP.has(id)) : ST_AMP.has(ST.anim)), flex: !mine, curl: !mine, mess: mine || !ST_MESS.has(ST.anim), gap: mine || !Moves.GAP[ST.anim], open: mine || !Moves.OPEN.includes(ST.anim), lag: mine || !Moves.LAG.includes(ST.anim), turns: !air, lift: !air, yawO: !air, pitO: !air, rolO: !air, sway: !air, swayN: !air || !o.sway, cmN: ["fixed", "push", "pull", "crane", "rise", "hand"].includes(o.cm), cmA: o.cm === "fixed" || o.cm === "orbit", mir: ST.floor === "none" || ST.floor === "felt" || ST.floor === "mat", shS: ST.floor === "none" || !ST.fx.shadow, pool: false };
    for (const el of $$("[data-sto]")) { const k = el.dataset.sto; if (document.activeElement !== el || el.type === "range") { if (el.type === "checkbox") el.checked = !!o[k]; else if (el.value !== String(o[k])) el.value = o[k]; } const out = $("#o-" + el.id); if (out && ST_OPT[k]) out.value = stFmt(k, o[k]); if (k in hide) (el.closest(".slider") || el.closest("label") || el).hidden = hide[k]; }
    $("#stFcW").hidden = !ST_FLOOR_M[ST.floor]; $("#stFc").hidden = !o.fcOn; $("#stLcW").hidden = !o.lcOn; $("#stPoseMore").hidden = !air; $("#stTiBox").hidden = !ST.fx.title; $("#stTiCol").closest("label").hidden = !o.tiOwn;
    for (const b of $$("[data-strst]")) b.hidden = !stGroup(b.dataset.strst).some(k => o[k] !== d[k]) && !(b.dataset.strst === "fx" && (Object.keys(ST.fxv).length || Object.keys(ST.fxo).length || ST.fxAmt !== 1));
    for (const b of $$("#stLights [data-light]")) { const l = ST_LIGHTS.find(x => x[0] === b.dataset.light)[2]; b.setAttribute("aria-pressed", String(ST_LIGHTK.every(k => o[k] === (l[k] === undefined ? d[k] : l[k]) || ((k === "lc1" || k === "lc2") && !o.lcOn)))); }
    for (const [k] of ST_FX) { const v = ST.fxv[k] === undefined ? 100 : ST.fxv[k], r = $("#stfv-" + k); if (!r) continue; const w = r.closest(".stfxv"); w.hidden = !ST.fx[k] || (k === "shadow" && ST.floor === "none"); if (r.value !== String(v)) r.value = v; w.firstElementChild.value = v + " %"; }
    for (const [k] of ST_FX) { const b = $("#stfo-" + k); if (!b) continue; const on = ST.fx[k], open = on && ST.fxOpen === k, box = $("#stfb-" + k), a = ST.fxo[k] || {}; b.hidden = !on; b.setAttribute("aria-expanded", String(open)); b.classList.toggle("is-set", !!Object.keys(a).length); b.closest(".stfxi").classList.toggle("is-open", open); box.hidden = !open; if (!open) continue;
      for (const el of box.querySelectorAll("[data-fxo]")) { const f = el.dataset.fxo; if (el.type === "range") { el.value = a[f] === undefined ? 100 : a[f]; el.previousElementSibling.value = el.value + " %"; } else if (el.type === "checkbox") el.checked = !!a.col; else if (el.type === "color") { el.hidden = !a.col; el.value = a.col || ST_FXC0[k]; } else el.value = a[f] || ST_FXO[k][f][0][0]; } const pl = box.querySelector('[data-fxo="pal"]'); if (pl) pl.closest("label").hidden = !!a.col; }
    const lk = $("#stLooks"), sig = ST.looks.map(l => l.name).join("|"); if (lk.dataset.sig !== sig) { lk.dataset.sig = sig; for (const b of lk.querySelectorAll(".is-mine")) b.remove(); ST.looks.forEach((l, i) => { const w = document.createElement("span"); w.className = "chip is-mine"; const b = document.createElement("button"), x = document.createElement("button"); b.type = x.type = "button"; b.textContent = l.name; b.title = "Appliquer « " + l.name + " »"; x.innerHTML = ICO("close", 1); x.title = "Supprimer « " + l.name + " »"; x.setAttribute("aria-label", x.title); b.addEventListener("click", () => { stLookPut(l.v); toast("Ambiance « " + l.name + " »"); }); x.addEventListener("click", () => { const gone = ST.looks.splice(i, 1)[0]; stLooksSave(); stUi(); toastUndo("Ambiance « " + gone.name + " » supprimée.", () => { ST.looks.splice(i, 0, gone); stLooksSave(); stUi(); }); }); w.append(b, x); lk.append(w); }); }
  }
  const ST_LIGHTK = ["lAz", "lEl", "lPow", "lWarm", "lFill", "lRim", "shS", "lcOn", "lc1", "lc2"];
  const stGroup = g => ({ move: ["rhythm", "dir", "cad", "rep", "hold", "amp", "flex", "curl", "mess", "gap", "open", "lag", "turns", "lift", "yawO", "pitO", "rolO", "sway", "swayN"], cam: ["focal", "side", "roll", "cm", "cmA", "cmN", "punch", "offx", "offy", "fade"], floor: ["pool", "mir", "shS", "fcOn", "fc"], light: [...ST_LIGHTK.filter(k => k !== "shS"), "lSwing"], fx: ["tiText", "tiSub", "tiPos", "tiFont", "tiAnim", "tiOwn", "tiCol", "grade", "sat", "con"] })[g] || [];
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
  const stFile = ext => `layris-studio-${slugify(curCard().name || "carte")}-${ST.seqOn && ST.seq.length ? "enchainement" : slugify(stAnim(ST.anim)[1])}.${ext}`;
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
      b.addEventListener("click", () => { const seqAdd = ST.seqOn; if (ST.seqOn) { if (stMulti(id)) return; if (ST.seq.length >= 6) { toast("Six mouvements au plus dans un enchaînement"); return; } ST.seq.push(id); ST.dur = stSeqDur(); } else { ST.anim = id; ST.dur = dur; if (stAnim(id)[4] === "hit" && !ST.fx.shock && !ST.fx.sparks) ST.fx.shock = ST.fx.sparks = ST.fx.puff = true; /* a movement made of shocks shows them; each can be switched off in the effects */ if (stAnim(id)[4] === "deck") { if (ST.count < 12) ST.count = 20; if (ST.floor === "none") ST.floor = "mat"; } else if (stAnim(id)[4] === "multi" && ST.count > 9) ST.count = 5; if (ST_TABLE.has(id) && ST.floor === "none") ST.floor = "matte"; } ST.t = 0; ST.playing = true; stSave(); stUi(); if (!seqAdd) stPrep(true); }); an.append(b); }
    const bk = $("#stBacks"); for (const [id, label, c1, c2] of ST_BACKS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.back = id; const sw = document.createElement("i"); sw.className = "stsw"; sw.style.background = c1 ? `radial-gradient(circle at 50% 35%, ${c1}, ${c2})` : id === "auto" ? "conic-gradient(#e2590a, #e8b44a, #2a6fd6, #9b3fd0, #e2590a)" : "linear-gradient(135deg, #888, #222)"; b.append(sw, document.createTextNode(label)); b.addEventListener("click", () => { ST.back = id; stSave(); stUi(); }); bk.append(b); }
    const fl = $("#stFloor"); for (const [id, label] of ST_FLOORS) { const b = document.createElement("button"); b.type = "button"; b.dataset.floor = id; b.className = "chip"; if (ST_FLOOR_M[id] && ST_FLOOR_M[id][0]) { const sw = document.createElement("i"); sw.className = "stsw"; sw.style.background = "rgb(" + ST_FLOOR_M[id][0].map(v => Math.round(v * 255)).join() + ")"; b.append(sw, document.createTextNode(label)); } else b.textContent = label; b.addEventListener("click", () => { ST.floor = id; stSave(); stUi(); }); fl.append(b); }
    /* one line per effect; its strength shows under it once it is on */
    const fxb = $("#stFx"); for (const [head, list] of ST_FXG) { const h = document.createElement("p"); h.className = "q stfxh"; h.textContent = head; fxb.append(h); for (const [k, label] of list) { const box = document.createElement("div"); box.className = "stfxi"; const l = document.createElement("label"); l.className = "check"; const i = document.createElement("input"); i.type = "checkbox"; i.id = "stfx-" + k; i.addEventListener("change", () => { ST.fx[k] = i.checked; stSave(); stUi(); }); l.append(i, document.createTextNode(" " + label)); box.append(l);
      if (k !== "sweep") { const w = document.createElement("div"); w.className = "stfxv"; w.hidden = true; const ou = document.createElement("output"), r = document.createElement("input"); r.type = "range"; r.id = "stfv-" + k; r.min = 20; r.max = 200; r.step = 5; r.value = 100; r.setAttribute("aria-label", (k === "title" ? "Taille : " : "Intensité : ") + label); r.addEventListener("input", () => { const v = +r.value; if (v === 100) delete ST.fxv[k]; else ST.fxv[k] = v; stSave(); stUi(); }); w.append(ou, r); box.append(w); }
      if (ST_FXO[k]) { const d = ST_FXO[k], b = document.createElement("button"), p = document.createElement("div"); b.type = "button"; b.className = "stfxo"; b.id = "stfo-" + k; b.hidden = true; b.innerHTML = ICO("sliders", 1); b.title = "Régler : " + label.toLowerCase(); b.setAttribute("aria-label", b.title); b.setAttribute("aria-controls", "stfb-" + k); b.addEventListener("click", () => { ST.fxOpen = ST.fxOpen === k ? "" : k; stUi(); }); p.className = "stfxb"; p.id = "stfb-" + k; p.hidden = true;
        const put = (f, v) => { const a = ST.fxo[k] || (ST.fxo[k] = {}); if (v === undefined) delete a[f]; else a[f] = v; if (!Object.keys(a).length) delete ST.fxo[k]; stSave(); stUi(); };
        for (const f of ["n", "size", "speed"]) if (d[f]) { const s = document.createElement("div"), t = document.createElement("span"), o2 = document.createElement("output"), r = document.createElement("input"); s.className = "slider small"; t.textContent = d[f]; r.type = "range"; r.min = 25; r.max = 300; r.step = 5; r.dataset.fxo = f; r.id = "stfp-" + k + "-" + f; r.setAttribute("aria-label", label + " : " + d[f].toLowerCase()); r.addEventListener("input", () => put(f, +r.value === 100 ? undefined : +r.value)); s.append(t, o2, r); p.append(s); }
        for (const [f, name] of [["when", "Moment"], ["mode", "Forme"], ["pal", "Couleurs"]]) if (d[f]) { const l2 = document.createElement("label"), s = document.createElement("select"); l2.className = "field"; l2.textContent = name; s.dataset.fxo = f; s.id = "stfp-" + k + "-" + f; for (const [v, t] of d[f]) s.add(new Option(t, v)); s.addEventListener("change", () => put(f, s.value === d[f][0][0] ? undefined : s.value)); l2.append(s); p.append(l2); }
        if (d.col) { const row = document.createElement("div"), l2 = document.createElement("label"), i2 = document.createElement("input"), c = document.createElement("input"); row.className = "row"; l2.className = "check"; i2.type = "checkbox"; i2.dataset.fxo = "own"; i2.id = "stfp-" + k + "-own"; c.type = "color"; c.dataset.fxo = "col"; c.id = "stfp-" + k + "-col"; c.setAttribute("aria-label", "Couleur : " + label.toLowerCase()); i2.addEventListener("change", () => put("col", i2.checked ? ST_FXC0[k] : undefined)); c.addEventListener("input", () => put("col", c.value)); l2.append(i2, document.createTextNode(" Choisir la couleur")); row.append(l2, c); p.append(row); }
        box.append(b, p); } fxb.append(box); } }
    /* the settings of ST.o, all wired the same way */
    for (const el of $$("[data-sto]")) { const k = el.dataset.sto; if (el.tagName === "SELECT") for (const [v, t] of ST_SEL[k]) el.add(new Option(t, v)); el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", () => { stSetO(ST.o, { [k]: el.type === "checkbox" ? el.checked : el.value }); stSave(); stUi(); if (k === "cm" || k === "rhythm" || k === "dir") { if (!ST.playing && !ST.rec) { ST.playing = true; stUi(); } } }); }
    for (const b of $$("[data-strst]")) b.addEventListener("click", () => { const d = stDefaults(); for (const k of stGroup(b.dataset.strst)) ST.o[k] = d[k]; if (b.dataset.strst === "fx") { ST.fxv = {}; ST.fxo = {}; ST.fxAmt = 1; } stSave(); stUi(); });
    { const ll = $("#stLights"); for (const [id, label] of ST_LIGHTS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.light = id; b.textContent = label; b.addEventListener("click", () => { const d = stDefaults(), v = {}; for (const k of ST_LIGHTK) v[k] = d[k]; stSetO(ST.o, Object.assign(v, ST_LIGHTS.find(x => x[0] === id)[2])); stSave(); stUi(); }); ll.append(b); }
      const lk = $("#stLooks"); for (const [name, set, o, on, more, fxo] of ST_LOOKS) { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = name; b.addEventListener("click", () => { const fx = { shadow: true }; for (const k of on) fx[k] = true; stLookPut({ ...set, o: { ...o, ...more }, fx, fxo }); }); lk.append(b); }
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
      { const hit = an2[4] === "hit", set = hit ? pick([["shock", "sparks", "puff"], ["puff", "shock", "shake"], ["sparks", "bolts", "puff"], ["shock", "sparks", "puff", "trail"]]) : pick([["halo"], ["halo", "dust"], ["spot", "dust"], ["mist", "spot"], ["bokeh", "halo"], ["glint", "halo"], ["trail", "halo"], ["confetti", "halo"], ["embers", "halo"], ["snow", "mist"], ["petals"], ["rings", "halo"], ["orbit", "halo"], ["laser", "mist"], ["smoke", "rim"], ["fireworks"], ["rays", "rim"], ["leak", "grain"]]); for (const [k] of ST_FX) ST.fx[k] = set.includes(k); ST.fx.shadow = true; ST.fx.vignette = true; ST.fxv = {}; ST.fxo = {}; }
      { const d = stDefaults(), v = {}; for (const k of [...ST_LIGHTK, "cm", "cmA", "cmN", "side", "roll", "focal", "rhythm", "dir", "cad", "rep", "turns", "lift", "yawO", "pitO", "rolO", "sway", "grade", "sat", "con", "punch"]) v[k] = d[k]; Object.assign(v, pick([ST_LIGHTS[0], ...ST_LIGHTS])[2]); if (!["orbit", "dolly"].includes(ST.anim)) v.cm = pick(["fixed", "fixed", "arc", "push", "hand", "breath", "spiral", "truck", "pend"]); if (Math.random() < 0.3) v.focal = pick([35, 70, 85]); stSetO(ST.o, v); } ST.t = 0; ST.playing = true; ST.cat = "all"; stSave(); stUi(); toast(an2[1] + " · " + ST_BACKS.find(x => x[0] === ST.back)[1]); });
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

})();
