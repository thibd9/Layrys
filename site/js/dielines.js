"use strict";
  /* ================= Dielines (gabarits de découpe) — all dimensions in millimetres ================= */
  const DL = { cut: "#111111", bleed: "#e0115f", safe: "#1a9c4b", fold: "#2457c5", perf: "#e8590c", label: "#444" };   /* same colours as GUIDE in pdf.js */
  function svgDoc(wmm, hmm, inner, title) {
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${wmm}mm" height="${hmm}mm" viewBox="0 0 ${wmm} ${hmm}" font-family="Manrope, Arial, sans-serif">
<title>${title}</title>
<rect x="0" y="0" width="${wmm}" height="${hmm}" fill="#ffffff"/>
${inner}
</svg>`;
  }
  const fmtMM = v => (Math.round(v * 100) / 100).toString().replace(".", ",");
  function legend(x, y, perf) {
    const row = (dy, col, dash, txt) => `<line x1="${x}" y1="${y + dy}" x2="${x + 10}" y2="${y + dy}" stroke="${col}" stroke-width="0.35"${dash ? ` stroke-dasharray="${dash}"` : ""}/><text x="${x + 12}" y="${y + dy + 1.1}" font-size="3" fill="${DL.label}">${txt}</text>`;
    return `<g>${row(0, DL.cut, "", "Coupe : le bord de la pièce finie")}${row(5, DL.bleed, "", "Fond perdu : le visuel doit aller jusqu'ici")}${row(10, DL.safe, "1.6 1.2", "Zone de sécurité : textes et éléments importants")}${row(15, DL.fold, "2 1", "Pli / rainage")}${perf ? row(20, DL.perf, "3 0.8", perf) : ""}</g>`;
  }
  function dimLabel(x1, y1, x2, y2, txt) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; const vert = Math.abs(x2 - x1) < 0.01;
    return `<g stroke="${DL.label}" stroke-width="0.25"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g><text x="${mx + (vert ? 1.5 : 0)}" y="${my + (vert ? 0 : -1)}" font-size="2.8" fill="${DL.label}" text-anchor="${vert ? "start" : "middle"}"${vert ? ` transform="rotate(90 ${mx + 1.5} ${my})"` : ""}>${txt}</text>`;
  }
  function roundedRect(x, y, w, h, r, stroke, dash, extra = "") {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="none" stroke="${stroke}" stroke-width="0.35"${dash ? ` stroke-dasharray="${dash}"` : ""}${extra}/>`;
  }
  /* --- card: trim, bleed, safe, corner radius --- */
  function cardDieline(W, H, r, bleed, safe, opts = {}) {
    const M = 22; const wmm = W + 2 * bleed + 2 * M, hmm = H + 2 * bleed + 2 * M + 26;
    const ox = M + bleed, oy = M + bleed, g0 = { tx: ox, ty: oy, tw: W, th: H, b: bleed, bx: M, by: M, bw: W + 2 * bleed, bh: H + 2 * bleed };
    let g = "";
    if (opts.image) g += `<image href="${opts.image}" x="${M}" y="${M}" width="${W + 2 * bleed}" height="${H + 2 * bleed}" preserveAspectRatio="none"/>`;
    g += guidesSvg(g0, { r, safe, px: !!opts.screen });
    const dy = M - 12, dx = M - 12;
    g += dimLabel(ox, dy, ox + W, dy, `${fmtMM(W)} mm`) + dimLabel(dx, oy, dx, oy + H, `${fmtMM(H)} mm`);
    g += `<text x="${M}" y="${oy + H + bleed + 36.5}" font-size="2.6" fill="${DL.label}">Fond perdu ${fmtMM(bleed)} mm · zone de sécurité ${fmtMM(safe)} mm · angles r = ${fmtMM(r)} mm</text>`;
    const ly = oy + H + bleed + 14, row = (i, col, dash, txt) => `<line x1="${M}" y1="${ly + i * 5}" x2="${M + 10}" y2="${ly + i * 5}" stroke="${col}" stroke-width="0.35"${dash ? ` stroke-dasharray="${dash}"` : ""}/><text x="${M + 12}" y="${ly + i * 5 + 1.1}" font-size="3" fill="${DL.label}">${txt}</text>`;
    g += `<g>${row(0, DL.cut, "", "Coupe : le bord de la carte finie, angles arrondis")}${row(1, DL.bleed, "", "Fond perdu : le visuel doit aller jusqu'ici")}${row(2, DL.safe, "1.6 1.2", "Zone de sécurité : textes et éléments importants")}<path d="M${M} ${ly + 13.5}v3M${M + 1.5} ${ly + 15}h3.5" fill="none" stroke="${DL.cut}" stroke-width="0.25"/><text x="${M + 12}" y="${ly + 16.1}" font-size="3" fill="${DL.label}">Traits de coupe et repères de centrage, hors du visuel</text></g>`;
    return { svg: svgDoc(wmm, hmm, g, `Plan de découpe carte ${fmtMM(W)} × ${fmtMM(H)} mm`), wmm, hmm, panels: [{ name: "recto", x: M, y: M, w: W + 2 * bleed, h: H + 2 * bleed }] };
  }
  /* --- booster: flow-wrap pouch, flat film: half back | front | half back | fin seal; crimps top and bottom --- */
  function boosterDieline(W, H, crimp, fin, bleed, safe, opts = {}) {
    const M = 20; const Wf = 2 * W + fin, Hf = H; const wmm = Wf + 2 * bleed + 2 * M + 30, hmm = Hf + 2 * bleed + 2 * M + 26;
    const ox = M + bleed, oy = M + bleed; const half = W / 2;
    const panels = [{ name: "dos gauche", x: ox, y: oy, w: half, h: Hf }, { name: "recto", x: ox + half, y: oy, w: W, h: Hf }, { name: "dos droit", x: ox + half + W, y: oy, w: half, h: Hf }, { name: "soudure", x: ox + 2 * W, y: oy, w: fin, h: Hf }];
    let g = "";
    if (opts.image) g += `<image href="${opts.image}" x="${ox + half}" y="${oy + crimp}" width="${W}" height="${Hf - 2 * crimp}" preserveAspectRatio="none"/>`;
    if (opts.back) g += `<image href="${opts.back}" x="${ox}" y="${oy + crimp}" width="${half}" height="${Hf - 2 * crimp}" preserveAspectRatio="xMaxYMid slice"/><image href="${opts.back}" x="${ox + half + W}" y="${oy + crimp}" width="${half}" height="${Hf - 2 * crimp}" preserveAspectRatio="xMinYMid slice"/>`;
    g += `<rect x="${M}" y="${M}" width="${Wf + 2 * bleed}" height="${Hf + 2 * bleed}" fill="none" stroke="${DL.bleed}" stroke-width="0.35"/>`;
    g += `<rect x="${ox}" y="${oy}" width="${Wf}" height="${Hf}" fill="none" stroke="${DL.cut}" stroke-width="0.35"/>`;
    g += `<rect x="${ox}" y="${oy}" width="${Wf}" height="${crimp}" fill="${DL.fold}" fill-opacity="0.08" stroke="none"/><rect x="${ox}" y="${oy + Hf - crimp}" width="${Wf}" height="${crimp}" fill="${DL.fold}" fill-opacity="0.08" stroke="none"/>`;
    g += `<rect x="${ox + 2 * W}" y="${oy}" width="${fin}" height="${Hf}" fill="${DL.fold}" fill-opacity="0.12" stroke="none"/>`;
    for (const x of [ox + half, ox + half + W, ox + 2 * W]) g += `<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy + Hf}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/>`;
    for (const y of [oy + crimp, oy + Hf - crimp]) g += `<line x1="${ox}" y1="${y}" x2="${ox + Wf}" y2="${y}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/>`;
    g += `<rect x="${ox + half + safe}" y="${oy + crimp + safe}" width="${W - 2 * safe}" height="${Hf - 2 * crimp - 2 * safe}" fill="none" stroke="${DL.safe}" stroke-width="0.35" stroke-dasharray="1.5 1"/>`;
    const lab = (x, y, t) => `<text x="${x}" y="${y}" font-size="3" fill="${DL.label}" text-anchor="middle">${t}</text>`;
    g += lab(ox + half / 2, oy + Hf / 2, "dos (½)") + lab(ox + half + W / 2, oy + crimp + 6, "RECTO") + lab(ox + half + W + half / 2, oy + Hf / 2, "dos (½)") + lab(ox + 2 * W + fin / 2, oy + Hf / 2 - 4, "soudure") + lab(ox + Wf / 2, oy + crimp / 2 + 1, "sertissage haut (non imprimé)") + lab(ox + Wf / 2, oy + Hf - crimp / 2 + 1, "sertissage bas (non imprimé)");
    g += dimLabel(ox, oy - 8, ox + Wf, oy - 8, `film ${fmtMM(Wf)} mm`) + dimLabel(ox - 8, oy, ox - 8, oy + Hf, `${fmtMM(Hf)} mm`) + dimLabel(ox + half, oy + Hf + 6, ox + half + W, oy + Hf + 6, `recto ${fmtMM(W)} mm`);
    g += legend(M, oy + Hf + bleed + 12);
    return { svg: svgDoc(wmm, hmm, g, `Plan de découpe booster ${fmtMM(W)} × ${fmtMM(H)} mm`), wmm, hmm, panels };
  }
  /* a line through corners [x, y, rounding], as an SVG path */
  function cornerPath(P, open) {
    const n = P.length, f = v => +v.toFixed(3), un = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l]; }; let s = "";
    P.forEach((p, i) => { const c = i ? "L" : "M", q = P[(i + n - 1) % n], z = P[(i + 1) % n], r = open && (!i || i === n - 1) ? 0 : p[2] || 0; if (!r) { s += `${c}${f(p[0])} ${f(p[1])}`; return; }
      const u = un(p, q), v = un(p, z), h = Math.tan(Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2), t = Math.min(r / h, u[2] * 0.49, v[2] * 0.49), k = f(t * h);
      s += `${c}${f(p[0] + u[0] * t)} ${f(p[1] + u[1] * t)}A${k} ${k} 0 0 ${u[1] * v[0] - u[0] * v[1] > 0 ? 1 : 0} ${f(p[0] + v[0] * t)} ${f(p[1] + v[1] * t)}`; });
    return s + (open ? "" : "Z");
  }
  /* --- display lying flat, cut from one sheet and glued at its four corners. Seen from its printed side, from top to bottom: front | bottom | back | top with its tongue; the sides stand on either side of the bottom, each with the flap that holds the boosters.
     The top is cut in advance: raised, then folded in two, it is the header, its tab standing above the fold. D: the shape given by MockScenes.displayShape. Millimetres from the corner of the sheet --- */
  function displayBlank(D) {
    const W = D.TW, L = D.hb, H = D.TD, x1 = D.fw, x2 = x1 + H, x3 = x2 + W, x4 = x3 + H, x5 = x4 + D.fw, y1 = H, y2 = H + L, y3 = y2 + H, y4 = y3 + L, y5 = y4 + D.tg, g = Math.min(14, (D.fw + H) * 0.7), k = Math.min(4, H * 0.25), cx = (x2 + x3) / 2, yf = y3 + D.a, yt = yf - D.tab;
    const f0 = y1 + 1.6, f1 = y2 - 6.4, half = [[x3, 0], [x3 + g, k * 0.7, 1], [x3 + g, y1 - k, 1], [x3, y1], [x4, y1], [x4, f0], [x5, f0 + Math.min(15.4, L * 0.13), 5], [x5, f1 - 8, 5], [x5 - 3, f1, 2.5], [x4, f1], [x4, y2], [x3, y2], [x3 + g, y2 + k, 1], [x3 + g, y3 - k * 0.7, 1], [x3, y3], [x3, y4], [x3 - 3, y4], [x3 - 5, y5, 5]];
    const mir = half.map(([x, y, r]) => [2 * cx - x, y, r]).reverse(), h = (y, a, b) => [a, y, b, y], v = (x, a, b) => [x, a, x, b];
    return { w: x5, h: y5, W, L, H, x1, x2, x3, x4, x5, y1, y2, y3, y4, y5, g, cx, yf, yt, f0, f1, tw: D.tw, tr: D.tr,
      cut: cornerPath([...half, ...mir]), perf: cornerPath([[cx - D.tw, yf], [cx - D.tw, yt, D.tr], [cx + D.tw, yt, D.tr], [cx + D.tw, yf]], true),
      folds: [h(y1, x2, x3), h(y2, x2, x3), h(y3, x2, x3), h(y4, x2 + 3, x3 - 3), v(x2, 0, y3), v(x3, 0, y3), v(x1, f0, f1), v(x4, f0, f1), h(yf, x2, cx - D.tw), h(yf, cx + D.tw, x3)],
      panels: [["face avant", x2, 0, W, H], ["fond", x2, y1, W, L], ["arrière", x2, y2, W, H], ["dessus", x2, y3, W, L], ["côté", x1, y1, H, L], ["côté", x3, y1, H, L]].map(([name, x, y, w, h]) => ({ name, x, y, w, h })) };
  }
  /* where the print must reach: every part a little larger than its cut */
  const blankBleed = (B, b) => { const s = [[B.x3 + B.g + b, -b], [B.x3 + B.g + b, B.y1 - b], [B.x5 + b, B.y1 - b], [B.x5 + b, B.y2 + b], [B.x3 + B.g + b, B.y2 + b], [B.x3 + B.g + b, B.y3 + b], [B.x3 + b, B.y3 + b], [B.x3 + b, B.y5 + b]]; return cornerPath([...s, ...s.map(([x, y]) => [2 * B.cx - x, y]).reverse()]); };
  function displayDieline(D, bleed, safe, opts = {}) {
    const B = displayBlank(D), M = 24, ox = M + bleed, oy = M + bleed, wmm = B.w + 2 * bleed + 2 * M, hmm = B.h + 2 * bleed + 2 * M + 26, perf = "Prédécoupe : se détache à la main et forme le fronton", { W, L, H } = B;
    const line = ([a, b, c, d]) => `<line x1="${+a.toFixed(3)}" y1="${+b.toFixed(3)}" x2="${+c.toFixed(3)}" y2="${+d.toFixed(3)}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/>`, text = (x, y, t, turn) => `<text x="${x}" y="${y}" font-size="3" fill="${DL.label}" text-anchor="middle"${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ""}>${t}</text>`;
    let g = opts.image ? `<image href="${opts.image}" x="${-bleed}" y="${-bleed}" width="${B.w + 2 * bleed}" height="${B.h + 2 * bleed}" preserveAspectRatio="none"/><g fill="none" stroke="#fff" stroke-opacity="0.65" stroke-width="0.9" stroke-linejoin="round"><path d="${B.cut}"/><path d="${B.perf}"/>${B.folds.map(f => `<path d="M${f[0]} ${f[1]}L${f[2]} ${f[3]}"/>`).join("")}</g>` : ""; /* over the visuals, a pale edge keeps every line readable, whatever the colour under it */
    g += `<path d="${blankBleed(B, bleed)}" fill="none" stroke="${DL.bleed}" stroke-width="0.35"/><path d="${B.cut}" fill="none" stroke="${DL.cut}" stroke-width="0.4" stroke-linejoin="round"/>` + B.folds.map(line).join("");
    for (const p of B.panels) if (/avant|côté|dessus/.test(p.name) && Math.min(p.w, p.h) > 2 * safe + 2) g += `<rect x="${p.x + safe}" y="${p.y + safe}" width="${p.w - 2 * safe}" height="${p.h - 2 * safe}" fill="none" stroke="${DL.safe}" stroke-width="0.3" stroke-dasharray="1.5 1"/>`;
    if (B.tw > safe + 2) g += `<path d="${cornerPath([[B.cx - B.tw + safe, B.yf], [B.cx - B.tw + safe, B.yt + safe, Math.max(1, B.tr - safe)], [B.cx + B.tw - safe, B.yt + safe, Math.max(1, B.tr - safe)], [B.cx + B.tw - safe, B.yf]], true)}" fill="none" stroke="${DL.safe}" stroke-width="0.3" stroke-dasharray="1.5 1"/>`;
    g += `<path d="${B.perf}" fill="none" stroke="${DL.perf}" stroke-width="${opts.image ? 0.7 : 0.45}" stroke-dasharray="3 0.8"/>`;
    /* the names: on the bare sheet everywhere, over the visuals only where nothing is printed */
    if (!opts.image) { for (const p of B.panels) { if (Math.min(p.w, p.h) < 8) continue; const turn = p.name === "côté" ? (p.x < B.x2 ? -90 : 90) : 0; g += text(p.x + p.w / 2, p.name === "dessus" ? B.y4 - 14 : p.y + p.h / 2 + 1, p.name.toUpperCase(), turn); } g += text(B.cx, (B.yt + B.yf) / 2 + 1, "FRONTON") + text(B.cx, (B.y4 + B.y5) / 2 + 1, "languette") + text(B.x1 / 2, B.y1 + L / 2, "rabat", -90) + text(B.x4 + B.x1 / 2, B.y1 + L / 2, "rabat", 90); }
    if (H >= 16) for (const [x, y] of [[B.x2 - B.g / 2, H / 2], [B.x3 + B.g / 2, H / 2], [B.x2 - B.g / 2, B.y2 + H / 2], [B.x3 + B.g / 2, B.y2 + H / 2]]) g += text(x, y, "collage", x < B.cx ? -90 : 90);
    const e = bleed + 6; g += dimLabel(B.x2, -e, B.x3, -e, `L ${fmtMM(W)} mm`) + dimLabel(B.x3 + B.g + e, 0, B.x3 + B.g + e, H, `H ${fmtMM(H)} mm`) + dimLabel(B.x5 + e, B.y1, B.x5 + e, B.y2, `P ${fmtMM(L)} mm`) + dimLabel(B.x3 + e, B.y3, B.x3 + e, B.yf, `pli à ${fmtMM(D.a)} mm`) + dimLabel(B.x2 - e, B.yt, B.x2 - e, B.yf, `fronton ${fmtMM(D.tab)} mm`);
    return { svg: svgDoc(+wmm.toFixed(2), +hmm.toFixed(2), `<g transform="translate(${ox} ${oy})">${g}</g>${legend(M, oy + B.h + bleed + 10, perf)}`, `Plan de découpe display ${fmtMM(W)} × ${fmtMM(L)} × ${fmtMM(H)} mm, fronton prédécoupé`), wmm, hmm, panels: B.panels };
  }
  /* --- straight tuck end box: glue | side | front | side | back ; tuck on front (top) and back (bottom); dust flaps on sides --- */
  function tuckBoxDieline(W, H, D, bleed, safe, opts = {}) {
    const glue = Math.min(15, W * 0.2), tuck = Math.min(15, D * 0.6), dust = D * 0.85; const M = 20;
    const cols = [glue, D, W, D, W]; const totalW = cols.reduce((a, b) => a + b, 0); const topH = D + tuck, botH = D + tuck;
    const wmm = totalW + 2 * bleed + 2 * M + 30, hmm = H + topH + botH + 2 * bleed + 2 * M + 26;
    const ox = M + bleed, oy = M + bleed + topH; const xs = [ox]; for (const c of cols) xs.push(xs[xs.length - 1] + c);
    const panels = [{ name: "collage", x: xs[0], y: oy, w: glue, h: H }, { name: "côté gauche", x: xs[1], y: oy, w: D, h: H }, { name: "recto", x: xs[2], y: oy, w: W, h: H }, { name: "côté droit", x: xs[3], y: oy, w: D, h: H }, { name: "dos", x: xs[4], y: oy, w: W, h: H }, { name: "dessus", x: xs[2], y: oy - D, w: W, h: D }, { name: "dessous", x: xs[4], y: oy + H, w: W, h: D }];
    let g = "";
    if (opts.image) g += `<image href="${opts.image}" x="${xs[2]}" y="${oy}" width="${W}" height="${H}" preserveAspectRatio="none"/><image href="${opts.image}" x="${xs[4]}" y="${oy}" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
    if (opts.sideColor) { for (const [x, w] of [[xs[1], D], [xs[3], D]]) g += `<rect x="${x}" y="${oy}" width="${w}" height="${H}" fill="${opts.sideColor}"/>`; g += `<rect x="${xs[2]}" y="${oy - D}" width="${W}" height="${D}" fill="${opts.sideColor}"/><rect x="${xs[4]}" y="${oy + H}" width="${W}" height="${D}" fill="${opts.sideColor}"/>`; }
    if (opts.title) { g += `<text x="${xs[1] + D / 2}" y="${oy + H / 2}" font-size="${Math.min(D * 0.45, 9)}" fill="#fff" text-anchor="middle" transform="rotate(-90 ${xs[1] + D / 2} ${oy + H / 2})" font-weight="700">${opts.title}</text><text x="${xs[3] + D / 2}" y="${oy + H / 2}" font-size="${Math.min(D * 0.45, 9)}" fill="#fff" text-anchor="middle" transform="rotate(90 ${xs[3] + D / 2} ${oy + H / 2})" font-weight="700">${opts.title}</text><text x="${xs[2] + W / 2}" y="${oy - D / 2 + 2}" font-size="${Math.min(D * 0.4, 8)}" fill="#fff" text-anchor="middle" font-weight="700">${opts.title}</text>`; }
    // outline (cut) as one path
    const rT = Math.min(4, tuck * 0.5);
    const path = [
      `M ${xs[0]} ${oy + 3}`, `L ${xs[0] + 3} ${oy}`, `L ${xs[1]} ${oy}`, /* glue flap top */
      `L ${xs[1] + 2} ${oy - dust}`, `L ${xs[2] - 2} ${oy - dust}`, `L ${xs[2]} ${oy}`, /* dust flap left */
      `L ${xs[2]} ${oy - D}`, `L ${xs[2] + 2} ${oy - D - tuck + rT}`, `Q ${xs[2] + 2} ${oy - D - tuck} ${xs[2] + 2 + rT} ${oy - D - tuck}`, `L ${xs[3] - 2 - rT} ${oy - D - tuck}`, `Q ${xs[3] - 2} ${oy - D - tuck} ${xs[3] - 2} ${oy - D - tuck + rT}`, `L ${xs[3]} ${oy - D}`, `L ${xs[3]} ${oy}`, /* top tuck on front */
      `L ${xs[3] + 2} ${oy - dust}`, `L ${xs[4] - 2} ${oy - dust}`, `L ${xs[4]} ${oy}`, /* dust flap right */
      `L ${xs[5]} ${oy}`, `L ${xs[5]} ${oy + H}`, /* back panel right edge */
      `L ${xs[4]} ${oy + H}`, `L ${xs[4]} ${oy + H + D}`, `L ${xs[4] + 2} ${oy + H + D + tuck - rT}`, `Q ${xs[4] + 2} ${oy + H + D + tuck} ${xs[4] + 2 + rT} ${oy + H + D + tuck}`, `L ${xs[5] - 2 - rT} ${oy + H + D + tuck}`, `Q ${xs[5] - 2} ${oy + H + D + tuck} ${xs[5] - 2} ${oy + H + D + tuck - rT}`, `L ${xs[5]} ${oy + H + D}`, `L ${xs[5]} ${oy + H}`, /* bottom tuck on back */
      `L ${xs[4]} ${oy + H}`, `L ${xs[4] - 2} ${oy + H + dust}`, `L ${xs[3] + 2} ${oy + H + dust}`, `L ${xs[3]} ${oy + H}`, /* dust flap right bottom */
      `L ${xs[2]} ${oy + H}`, `L ${xs[2] - 2} ${oy + H + dust}`, `L ${xs[1] + 2} ${oy + H + dust}`, `L ${xs[1]} ${oy + H}`, /* dust flap left bottom */
      `L ${xs[0] + 3} ${oy + H}`, `L ${xs[0]} ${oy + H - 3}`, `Z`,
    ].join(" ");
    g += `<path d="${path}" fill="none" stroke="${DL.cut}" stroke-width="0.4" stroke-linejoin="round"/>`;
    // bleed outline (offset) approximated as rectangle around whole dieline
    g += `<rect x="${M}" y="${M}" width="${totalW + 2 * bleed}" height="${H + topH + botH + 2 * bleed}" fill="none" stroke="${DL.bleed}" stroke-width="0.3" stroke-dasharray="3 1.5"/>`;
    // folds
    for (let i = 1; i < 5; i++) g += `<line x1="${xs[i]}" y1="${oy}" x2="${xs[i]}" y2="${oy + H}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/>`;
    g += `<line x1="${xs[1]}" y1="${oy}" x2="${xs[5]}" y2="${oy}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/><line x1="${xs[1]}" y1="${oy + H}" x2="${xs[5]}" y2="${oy + H}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/>`;
    g += `<line x1="${xs[2]}" y1="${oy - D}" x2="${xs[3]}" y2="${oy - D}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/><line x1="${xs[4]}" y1="${oy + H + D}" x2="${xs[5]}" y2="${oy + H + D}" stroke="${DL.fold}" stroke-width="0.35" stroke-dasharray="2 1"/>`;
    // safe areas on printed panels
    for (const pn of panels.filter(p => p.name !== "collage")) g += `<rect x="${pn.x + safe}" y="${pn.y + safe}" width="${pn.w - 2 * safe}" height="${pn.h - 2 * safe}" fill="none" stroke="${DL.safe}" stroke-width="0.3" stroke-dasharray="1.5 1"/>`;
    const lab = (x, y, t) => `<text x="${x}" y="${y}" font-size="3" fill="${DL.label}" text-anchor="middle">${t}</text>`;
    for (const pn of panels) lab(pn.x + pn.w / 2, pn.y + pn.h / 2, pn.name) && (g += lab(pn.x + pn.w / 2, pn.y + pn.h / 2 + 1, pn.name.toUpperCase()));
    g += lab(xs[2] + W / 2, oy - D - tuck / 2 + 1, "languette") + lab(xs[4] + W / 2, oy + H + D + tuck / 2 + 1, "languette");
    g += dimLabel(xs[2], oy - D - tuck - 6, xs[3], oy - D - tuck - 6, `L ${fmtMM(W)} mm`) + dimLabel(xs[1], oy - D - tuck - 11, xs[2], oy - D - tuck - 11, `P ${fmtMM(D)} mm`) + dimLabel(xs[5] + 6, oy, xs[5] + 6, oy + H, `H ${fmtMM(H)} mm`);
    g += legend(M, oy + H + botH + bleed + 10);
    return { svg: svgDoc(wmm, hmm, g, `Plan de découpe boîte à rabats ${fmtMM(W)} × ${fmtMM(H)} × ${fmtMM(D)} mm`), wmm, hmm, panels };
  }
