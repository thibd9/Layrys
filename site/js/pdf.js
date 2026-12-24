"use strict";
  /* ================= Print marks and a minimal PDF writer (JPEG and Flate images, vector marks in CMYK, Helvetica slug) ================= */
  const PT = 72 / 25.4;
  const MARK_M = 14;                      // margin around the bleed box for crop marks, registration, colour bar and the marking line (mm)
  /* One convention for the print lines, wherever they are drawn (stage overlay, Format template, Impression sheet, PNG with marks, PDF):
     - fond perdu: the rectangle the file is cut from, square corners, solid magenta;
     - coupe: the finished card with its rounded corners, solid black;
     - zone sûre: dashed green, same rounded shape set in by the safety margin;
     - traits de coupe: 5 mm hairlines in line with the trim, starting 2 mm outside the bleed so they never print on the card;
     - repères de centrage: a target at the middle of each side, 4,5 mm outside the bleed.
     On artwork the three guide lines sit on a light casing so they stay legible on dark and light prints. Distances in mm. */
  const GUIDE = { cut: "#111111", bleed: "#e0115f", safe: "#1a9c4b", fold: "#2457c5", label: "#444444" };
  const PMK = { off: 2, len: 5, reg: 4.5, regR: 1.6, regX: 2.2, slug: 10.5, bar: 8, barSq: 3, legend: 13.2 };
  function markGeom(g) {
    const { tx, ty, tw, th, b, bx, by, bw, bh } = g, o = b + PMK.off, e = o + PMK.len, segs = [];
    for (const [cx, dx] of [[tx, -1], [tx + tw, 1]]) for (const [cy, dy] of [[ty, -1], [ty + th, 1]]) segs.push([cx + dx * o, cy, cx + dx * e, cy], [cx, cy + dy * o, cx, cy + dy * e]);
    const regs = [[tx + tw / 2, by - PMK.reg], [tx + tw / 2, by + bh + PMK.reg], [bx - PMK.reg, ty + th / 2], [bx + bw + PMK.reg, ty + th / 2]];
    const total = COLOR_BAR.length * PMK.barSq; return { segs, regs, bar: { x: Math.max(bx, tx + tw / 2 - total / 2), y: by + bh + PMK.bar, sq: PMK.barSq, total } };
  }
  /* the marking line keeps to its page: first smaller letters, then a cut with an ellipsis. Widths in mm for a size in mm */
  const SLUG = { size: 2.15, x: 4, rows: [11.1, 8.2] }; let slugX = null;
  function slugFit(text, width) { if (!slugX) slugX = document.createElement("canvas").getContext("2d"); slugX.font = "100px Helvetica, Arial, sans-serif"; const w = t => slugX.measureText(t).width / 100 * SLUG.size * 1.03; let k = Math.min(1, width / w(text)); if (k < 0.8) { while (text.length > 8 && w(text + "…") * 0.8 > width) text = text.slice(0, -1).trimEnd(); text += "…"; k = 0.8; } return [text, SLUG.size * k]; }
  const slugRows = slug => Array.isArray(slug) ? slug : [slug];
  const guideNum = v => String(+(+v).toFixed(2)).replace(".", ",");
  const guideLegend = (g, safe) => [["cut", `Coupe ${guideNum(g.tw)} × ${guideNum(g.th)} mm`]].concat(g.b > 0 ? [["bleed", `Fond perdu ${guideNum(g.b)} mm`]] : [], safe > 0 ? [["safe", `Sécurité ${guideNum(safe)} mm`]] : []);
  /* the lines as SVG, in millimetres. o.px: constant screen widths (the drawing may be scaled by CSS); o.ink: colour of the marks outside the card;
     o.marks / o.bars / o.legend: crop and centre marks, colour bar, one-line legend under the sheet */
  function guidesSvg(g, o = {}) {
    const { tx, ty, tw, th, b, bx, by, bw, bh } = g, r = o.r || 0, s = o.safe || 0, px = !!o.px, ink = o.ink || GUIDE.cut, f = v => +(+v).toFixed(3);
    const ne = px ? ' vector-effect="non-scaling-stroke"' : "", crisp = px ? ' shape-rendering="crispEdges"' : "", halo = "rgba(255,255,255,.62)";
    const L = px ? { cut: 1.5, bleed: 1.25, safe: 1.25, mark: 1.1, halo: 3.4 } : { cut: 0.35, bleed: 0.3, safe: 0.3, mark: 0.2, halo: 0.9 }, dash = px ? "6 4" : "1.6 1.2";
    const rect = (x, y, w, h, rx, col, lw, da, extra) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${f(rx)}"` : ""} fill="none" stroke="${col}" stroke-width="${lw}"${da ? ` stroke-dasharray="${da}"` : ""}${ne}${extra || ""}/>`;
    const line = (q, col, lw) => `<line x1="${f(q[0])}" y1="${f(q[1])}" x2="${f(q[2])}" y2="${f(q[3])}" stroke="${col}" stroke-width="${lw}"${ne}${crisp}/>`;
    let out = `<g class="pguides" fill="none">`;
    if (b > 0) out += rect(bx, by, bw, bh, 0, GUIDE.bleed, L.bleed, "", crisp);
    out += rect(tx, ty, tw, th, r, halo, L.halo) + rect(tx, ty, tw, th, r, o.cut || GUIDE.cut, L.cut);
    if (s > 0 && tw > 2 * s && th > 2 * s) out += rect(tx + s, ty + s, tw - 2 * s, th - 2 * s, Math.max(0.5, r - s), halo, L.halo) + rect(tx + s, ty + s, tw - 2 * s, th - 2 * s, Math.max(0.5, r - s), GUIDE.safe, L.safe, dash);
    if (o.marks !== false) {
      const m = markGeom(g); for (const q of m.segs) out += line(q, ink, L.mark);
      for (const [cx, cy] of m.regs) out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${PMK.regR}" stroke="${ink}" stroke-width="${L.mark}"${ne}/><circle cx="${f(cx)}" cy="${f(cy)}" r="0.35" fill="${ink}"/>` + line([cx - PMK.regX, cy, cx + PMK.regX, cy], ink, L.mark) + line([cx, cy - PMK.regX, cx, cy + PMK.regX], ink, L.mark);
      if (o.bars) COLOR_BAR.forEach((c, i) => { out += `<rect x="${f(m.bar.x + i * m.bar.sq)}" y="${f(m.bar.y)}" width="${m.bar.sq}" height="${m.bar.sq}" fill="${cmykRgb(c)}" stroke="${ink}" stroke-width="${px ? 0.5 : 0.1}"${ne}/>`; });
    }
    if (o.legend) { const items = guideLegend(g, s), fs = px ? 2.6 : 2.15, adv = t => 6.2 + t.length * fs * 0.5 + 3.5; let x = bx + bw / 2 - (items.reduce((a, it) => a + adv(it[1]), 0) - 3.5) / 2; const y = by + bh + PMK.legend; for (const [k, t] of items) { out += (k === "cut" ? line([x, y - 0.75, x + 5, y - 0.75], halo, L.halo) : "") + line([x, y - 0.75, x + 5, y - 0.75], k === "cut" ? (o.cut || ink) : GUIDE[k], L[k]).replace("/>", (k === "safe" ? ` stroke-dasharray="${dash}"` : "") + "/>") + `<text x="${f(x + 6.2)}" y="${f(y)}" font-size="${fs}" fill="${ink}" stroke="none">${t}</text>`; x += adv(t); } }
    return out + "</g>";
  }
  const pdfEscape = s => s.replace(/[\\()]/g, m => "\\" + m);
  const latin1 = s => { let out = ""; for (const ch of s.replace(/…/g, "...").replace(/[‘’]/g, "'").replace(/[–—]/g, "-").replace(/œ/g, "oe").replace(/Œ/g, "OE")) { const c = ch.charCodeAt(0); out += c < 256 ? ch : "?"; } return out; };
  async function deflateBytes(bytes) { if (typeof CompressionStream === "undefined") return null; try { const cs = new CompressionStream("deflate"); const w = cs.writable.getWriter(); w.write(bytes); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); } catch (e) { return null; } }
  const COLOR_BAR = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [1, 1, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [1, 1, 1, 0], [0, 0, 0, .75], [0, 0, 0, .5], [0, 0, 0, .25], [0, 0, 0, 0]];
  const cmykRgb = ([c, m, y, k]) => `rgb(${Math.round(255 * (1 - c) * (1 - k))},${Math.round(255 * (1 - m) * (1 - k))},${Math.round(255 * (1 - y) * (1 - k))})`;
  /* geometry of a marked sheet: trim w×h with bleed b, page = bleed box + MARK_M on each side */
  function sheetGeom(w, h, b) { const M = MARK_M; return { M, pw: w + 2 * b + 2 * M, ph: h + 2 * b + 2 * M, bx: M, by: M, bw: w + 2 * b, bh: h + 2 * b, tx: M + b, ty: M + b, tw: w, th: h, b }; }
  /* raster version of the marks (for PNG exports) */
  function drawMarksCanvas(x, g, s, slug, opts = {}) {
    const { tx, ty, tw, th, b, bx, by, bw, bh } = g; const m = markGeom(g), ink = opts.dark ? "#fff" : "#000"; const lw = Math.max(1, Math.round(0.2 * s)), sn = v => Math.round(v * s) + (lw % 2 ? 0.5 : 0);
    x.save(); x.lineWidth = lw; x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = "butt";
    const seg = (x1, y1, x2, y2) => { x.beginPath(); x.moveTo(sn(x1), sn(y1)); x.lineTo(sn(x2), sn(y2)); x.stroke(); };
    for (const q of m.segs) seg(q[0], q[1], q[2], q[3]);
    for (const [cx, cy] of m.regs) { x.beginPath(); x.arc(sn(cx), sn(cy), PMK.regR * s, 0, Math.PI * 2); x.stroke(); seg(cx - PMK.regX, cy, cx + PMK.regX, cy); seg(cx, cy - PMK.regX, cx, cy + PMK.regX); x.beginPath(); x.arc(sn(cx), sn(cy), 0.35 * s, 0, Math.PI * 2); x.fill(); }
    if (!opts.noBars) COLOR_BAR.forEach((c, i) => { const X0 = Math.round((m.bar.x + i * m.bar.sq) * s), X1 = Math.round((m.bar.x + (i + 1) * m.bar.sq) * s), Y0 = Math.round(m.bar.y * s), Y1 = Math.round((m.bar.y + m.bar.sq) * s); x.fillStyle = cmykRgb(c); x.fillRect(X0, Y0, X1 - X0, Y1 - Y0); x.strokeStyle = "#000"; x.lineWidth = 1; x.strokeRect(X0 + 0.5, Y0 + 0.5, X1 - X0, Y1 - Y0); });
    x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = lw; x.font = `${Math.max(6, 2.3 * s)}px Inter, Helvetica, Arial, sans-serif`; x.textBaseline = "alphabetic";
    if (slug) slugRows(slug).forEach((t, i) => { const [q, fs] = slugFit(t, g.pw - 2 * SLUG.x); x.font = `${i ? "" : "bold "}${fs * s}px Helvetica, Arial, sans-serif`; x.fillText(q, SLUG.x * s, (by - SLUG.rows[i]) * s, (g.pw - 2 * SLUG.x) * s); });
    if (opts.guides) {
      /* control lines for the screen: never in a file meant for the press */
      const r = opts.r || 0, sf = opts.safe || 0, gw = Math.max(1, Math.round(0.3 * s)), gs = v => Math.round(v * s) + (gw % 2 ? 0.5 : 0);
      const rr = (X, Y, W, H, rad) => { x.beginPath(); if (rad > 0 && x.roundRect) x.roundRect(gs(X), gs(Y), Math.round(W * s), Math.round(H * s), rad * s); else x.rect(gs(X), gs(Y), Math.round(W * s), Math.round(H * s)); x.stroke(); };
      const two = (X, Y, W, H, rad, col, da) => { x.setLineDash([]); x.strokeStyle = "rgba(255,255,255,.62)"; x.lineWidth = gw * 3; rr(X, Y, W, H, rad); x.strokeStyle = col; x.lineWidth = gw; x.setLineDash(da ? [1.6 * s, 1.2 * s] : []); rr(X, Y, W, H, rad); x.setLineDash([]); };
      if (b > 0) two(bx, by, bw, bh, 0, GUIDE.bleed, false); two(tx, ty, tw, th, r, GUIDE.cut, false); if (sf > 0 && tw > 2 * sf && th > 2 * sf) two(tx + sf, ty + sf, tw - 2 * sf, th - 2 * sf, Math.max(0.5, r - sf), GUIDE.safe, true);
      let lx = bx; const ly = by + bh + PMK.legend; x.font = `${Math.max(6, 2.15 * s)}px Inter, Helvetica, Arial, sans-serif`;
      for (const [k, t] of guideLegend(g, sf)) { x.strokeStyle = k === "cut" ? ink : GUIDE[k]; x.lineWidth = gw; x.setLineDash(k === "safe" ? [1.6 * s, 1.2 * s] : []); x.beginPath(); x.moveTo(Math.round(lx * s), gs(ly - 0.75)); x.lineTo(Math.round((lx + 5) * s), gs(ly - 0.75)); x.stroke(); x.setLineDash([]); x.fillStyle = ink; x.fillText(t, (lx + 6.2) * s, ly * s); lx += 6.2 + x.measureText(t).width / s + 3.5; }
    }
    x.restore();
  }
  /* PDF vector marks in mm (y down); converted to PDF space (y up) */
  function marksOps(g, dark) {
    const { ph } = g; const m = markGeom(g); const Y = y => ((ph - y) * PT).toFixed(3), X = x => (x * PT).toFixed(3);
    let o = `q ${dark ? "1 G 1 g" : "0 0 0 1 K 0 0 0 1 k"} ${(0.2 * PT).toFixed(3)} w\n`;
    const seg = (x1, y1, x2, y2) => { o += `${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S\n`; };
    for (const q of m.segs) seg(q[0], q[1], q[2], q[3]);
    const circle = (cx, cy, r) => { const k = 0.5523 * r; const p = (x, y) => `${X(x)} ${Y(y)}`; o += `${p(cx + r, cy)} m ${p(cx + r, cy + k)} ${p(cx + k, cy + r)} ${p(cx, cy + r)} c ${p(cx - k, cy + r)} ${p(cx - r, cy + k)} ${p(cx - r, cy)} c ${p(cx - r, cy - k)} ${p(cx - k, cy - r)} ${p(cx, cy - r)} c ${p(cx + k, cy - r)} ${p(cx + r, cy - k)} ${p(cx + r, cy)} c `; };
    for (const [cx, cy] of m.regs) { circle(cx, cy, PMK.regR); o += "S\n"; seg(cx - PMK.regX, cy, cx + PMK.regX, cy); seg(cx, cy - PMK.regX, cx, cy + PMK.regX); circle(cx, cy, 0.35); o += "f\n"; }
    const sq = m.bar.sq;
    COLOR_BAR.forEach((c, i) => { o += `${c.map(v => v.toFixed(2)).join(" ")} k ${X(m.bar.x + i * sq)} ${Y(m.bar.y + sq)} ${(sq * PT).toFixed(3)} ${(sq * PT).toFixed(3)} re f\n`; });
    o += `0 0 0 1 K ${(0.1 * PT).toFixed(3)} w ${X(m.bar.x)} ${Y(m.bar.y + sq)} ${(m.bar.total * PT).toFixed(3)} ${(sq * PT).toFixed(3)} re S\n`;
    return o + "Q\n";
  }
  /* low-level document: shared image objects, pages, cross-reference table */
  function pdfDoc() {
    const objs = []; const enc = str => Uint8Array.from(str, c => c.charCodeAt(0) & 255); const add = body => { objs.push(body); return objs.length; };
    const catalogId = add(null), pagesId = add(null), fontId = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const pageIds = []; const imgIds = new Map();
    const image = im => { let id = imgIds.get(im); if (!id) { id = add({ dict: `<< /Type /XObject /Subtype /Image /Width ${im.px} /Height ${im.py} /ColorSpace /${im.cs} /BitsPerComponent 8 /Filter /${im.filter} /Length ${im.data.length} >>`, stream: im.data }); imgIds.set(im, id); } return id; };
    const page = (pw, ph, content, xobjs, boxes) => { const bytes = enc(content); const cid = add({ dict: `<< /Length ${bytes.length} >>`, stream: bytes }); const xo = xobjs && xobjs.length ? `/XObject << ${xobjs.map(([n, id]) => `/${n} ${id} 0 R`).join(" ")} >>` : ""; pageIds.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${(pw * PT).toFixed(3)} ${(ph * PT).toFixed(3)}] ${boxes || ""} /Resources << /Font << /F1 ${fontId} 0 R >> ${xo} >> /Contents ${cid} 0 R >>`)); };
    const finish = meta => {
      objs[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
      objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => id + " 0 R").join(" ")}] /Count ${pageIds.length} >>`;
      const infoId = add(`<< /Producer (Layris Studio) /Title (${pdfEscape(latin1((meta && meta.title) || "Carte"))}) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)}) >>`);
      const parts = []; let offset = 0; const offsets = []; const push = chunk => { const bb = typeof chunk === "string" ? enc(chunk) : chunk; parts.push(bb); offset += bb.length; };
      push("%PDF-1.4\n"); push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
      objs.forEach((o, i) => { offsets.push(offset); push(`${i + 1} 0 obj\n`); if (typeof o === "string") push(o + "\n"); else { push(o.dict + "\nstream\n"); push(o.stream); push("\nendstream\n"); } push("endobj\n"); });
      const xref = offset; let xr = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`; for (const off of offsets) xr += String(off).padStart(10, "0") + " 00000 n \n"; push(xr);
      push(`trailer\n<< /Size ${objs.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
      return new Blob(parts, { type: "application/pdf" });
    };
    return { image, page, finish };
  }
  /* one card per page: [{ g, image, slug, dark }] with TrimBox and BleedBox */
  function buildPdf(pages, meta) {
    const doc = pdfDoc();
    for (const p of pages) {
      const g = p.g; let content = ""; const xo = [];
      if (p.image) { xo.push(["Im0", doc.image(p.image)]); content += `q ${(g.bw * PT).toFixed(3)} 0 0 ${(g.bh * PT).toFixed(3)} ${(g.bx * PT).toFixed(3)} ${((g.ph - g.by - g.bh) * PT).toFixed(3)} cm /Im0 Do Q\n`; }
      content += marksOps(g, p.dark);
      if (p.slug) slugRows(p.slug).forEach((t, i) => { const [q, fs] = slugFit(t, g.pw - 2 * SLUG.x); content += `BT ${p.dark ? "1 g" : "0 0 0 1 k"} /F1 ${(fs * PT).toFixed(2)} Tf ${(SLUG.x * PT).toFixed(2)} ${((g.ph - g.by + SLUG.rows[i]) * PT).toFixed(2)} Td (${pdfEscape(latin1(q))}) Tj ET\n`; });
      const box = (x, y, w, h) => `[${(x * PT).toFixed(3)} ${((g.ph - y - h) * PT).toFixed(3)} ${((x + w) * PT).toFixed(3)} ${((g.ph - y) * PT).toFixed(3)}]`;
      doc.page(g.pw, g.ph, content, xo, `/TrimBox ${box(g.tx, g.ty, g.tw, g.th)} /BleedBox ${box(g.bx, g.by, g.bw, g.bh)}`);
    }
    return doc.finish(meta);
  }
  /* imposition: several cards per press sheet, crop marks for every cut line */
  const SHEETS = { A4: [210, 297], A3: [297, 420], SRA3: [320, 450], LETTER: [215.9, 279.4] };
  function imposeLayout(key, w, h, b) {
    const [sw, sh] = SHEETS[key] || SHEETS.A3; const M = 12; const cw = w + 2 * b, ch = h + 2 * b;
    const fit = (W, H) => [Math.max(0, Math.floor((W - 2 * M) / cw)), Math.max(0, Math.floor((H - 2 * M) / ch))];
    const p = fit(sw, sh), l = fit(sh, sw); const land = l[0] * l[1] > p[0] * p[1]; const [cols, rows] = land ? l : p; const pw = land ? sh : sw, ph = land ? sw : sh;
    return { key, pw, ph, cols, rows, per: cols * rows, cw, ch, x0: (pw - cols * cw) / 2, y0: (ph - rows * ch) / 2, b, w, h };
  }
  function cropLines(L) {
    const out = []; const gx0 = L.x0, gy0 = L.y0, gx1 = L.x0 + L.cols * L.cw, gy1 = L.y0 + L.rows * L.ch; const len = 5, gap = 1.5;
    for (let c = 0; c < L.cols; c++) for (const x of [gx0 + c * L.cw + L.b, gx0 + c * L.cw + L.b + L.w]) { out.push([x, gy0 - gap - len, x, gy0 - gap]); out.push([x, gy1 + gap, x, gy1 + gap + len]); }
    for (let r = 0; r < L.rows; r++) for (const y of [gy0 + r * L.ch + L.b, gy0 + r * L.ch + L.b + L.h]) { out.push([gx0 - gap - len, y, gx0 - gap, y]); out.push([gx1 + gap, y, gx1 + gap + len, y]); }
    return out;
  }
  /* slots: [{ front, back }] of PDF images; the back sheet mirrors the columns so both sides register after a long-edge flip */
  function buildImposition(L, slots, withBack, slugBase) {
    const sheets = []; let n = 0;
    for (let s = 0; s < slots.length; s += L.per) {
      const chunk = slots.slice(s, s + L.per); n++;
      const items = side => { const out = []; chunk.forEach((sl, k) => { const col = k % L.cols, row = Math.floor(k / L.cols); const c2 = side === "back" ? L.cols - 1 - col : col; const im = side === "back" ? sl.back : sl.front; if (im) out.push({ img: im, x: L.x0 + c2 * L.cw, y: L.y0 + row * L.ch, w: L.cw, h: L.ch }); }); return out; };
      sheets.push({ pw: L.pw, ph: L.ph, items: items("front"), lines: cropLines(L), slug: `${slugBase} · feuille ${n} recto · ${chunk.length} cartes` });
      if (withBack && chunk.some(sl => sl.back)) sheets.push({ pw: L.pw, ph: L.ph, items: items("back"), lines: cropLines(L), slug: `${slugBase} · feuille ${n} verso (colonnes inversées, retournement bord long)` });
    }
    return sheets;
  }
  function buildSheetsPdf(sheets, meta) {
    const doc = pdfDoc();
    for (const sh of sheets) {
      let content = ""; const names = new Map();
      for (const it of sh.items) { const id = doc.image(it.img); let nm = names.get(id); if (!nm) { nm = "Im" + names.size; names.set(id, nm); } content += `q ${(it.w * PT).toFixed(3)} 0 0 ${(it.h * PT).toFixed(3)} ${(it.x * PT).toFixed(3)} ${((sh.ph - it.y - it.h) * PT).toFixed(3)} cm /${nm} Do Q\n`; }
      content += `q 0 0 0 1 K ${(0.2 * PT).toFixed(3)} w\n` + sh.lines.map(([x1, y1, x2, y2]) => `${(x1 * PT).toFixed(3)} ${((sh.ph - y1) * PT).toFixed(3)} m ${(x2 * PT).toFixed(3)} ${((sh.ph - y2) * PT).toFixed(3)} l S`).join("\n") + "\nQ\n";
      if (sh.slug) content += `BT 0 0 0 1 k /F1 7 Tf ${(8 * PT).toFixed(2)} ${(4 * PT).toFixed(2)} Td (${pdfEscape(latin1(sh.slug))}) Tj ET\n`;
      doc.page(sh.pw, sh.ph, content, [...names].map(([id, nm]) => [nm, id]));
    }
    return doc.finish(meta);
  }
  async function canvasToPdfImage(canvas, gray) {
    if (gray) { const x = canvas.getContext("2d"); const d = x.getImageData(0, 0, canvas.width, canvas.height).data; const g = new Uint8Array(canvas.width * canvas.height); for (let i = 0, j = 0; i < d.length; i += 4, j++) g[j] = d[i]; const z = await deflateBytes(g); if (z) return { data: z, filter: "FlateDecode", cs: "DeviceGray", px: canvas.width, py: canvas.height }; }
    const blob = await new Promise(res => canvas.toBlob(res, "image/jpeg", 0.95)); return { data: new Uint8Array(await blob.arrayBuffer()), filter: "DCTDecode", cs: "DeviceRGB", px: canvas.width, py: canvas.height };
  }
  /* a raster sheet: artwork with bleed centred on a white page with marks (for PNG) */
  function markedSheet(artCanvas, w, h, b, dpi, slug, opts = {}) {
    const g = sheetGeom(w, h, b); const s = dpi / 25.4; const [c, x] = cv(Math.round(g.pw * s), Math.round(g.ph * s));
    x.fillStyle = opts.dark ? "#000" : "#fff"; x.fillRect(0, 0, c.width, c.height);
    if (artCanvas) x.drawImage(artCanvas, g.bx * s, g.by * s, g.bw * s, g.bh * s);
    drawMarksCanvas(x, g, s, slug, { dark: opts.dark, guides: !!opts.guides, safe: opts.safe, r: opts.r });
    return c;
  }
