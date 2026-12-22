/* The swatches of the finishes, drawn once with the app's own renderer: node tools/gen_fx.js index.html [preview.png]
   Every finish and every ready-made combination is laid on the same small artwork, seen at the same angle, so two swatches can be compared.
   Writes src/fxthumbs.js (one sheet, one list of names); build.py must run again afterwards. */
const fs = require("fs"), path = require("path"), W = 148, H = 108, COLS = 10;
const { chromium } = require("playwright"), html = path.resolve(process.argv[2] || "index.html"), prev = process.argv[3];
const PARTS = 3;
const part = async k => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await b.newPage({ viewport: { width: 1000, height: 760 } }); page.on("pageerror", e => console.log("PAGEERR", e.message));
  await page.goto("file://" + html + "?perf=low&fresh=1"); await page.waitForFunction(() => window.Layrys); await page.waitForTimeout(500);
  const out = await page.evaluate(async ({ W, H, COLS, k, PARTS }) => {
    const c = document.createElement("canvas"); c.width = 900; c.height = 1257; const x = c.getContext("2d");
    /* an evening sky, from dark to light so that films, varnishes and textures all have something to act on; a cut stone as the subject, a few drawn lines for the foils */
    let g = x.createLinearGradient(0, 300, 0, 900); g.addColorStop(0, "#1e2350"); g.addColorStop(0.4, "#5b3f8c"); g.addColorStop(0.72, "#c2607f"); g.addColorStop(1, "#f0a868"); x.fillStyle = g; x.fillRect(0, 0, 900, 1257);
    x.fillStyle = "#33255f"; x.beginPath(); x.moveTo(0, 800); x.lineTo(230, 690); x.lineTo(400, 790); x.lineTo(640, 660); x.lineTo(900, 780); x.lineTo(900, 1257); x.lineTo(0, 1257); x.fill(); x.strokeStyle = "#150f33"; x.lineWidth = 9; for (const r of [212]) { x.beginPath(); x.arc(450, 612, r, 0, 7); x.stroke(); }
    const P = [[450, 466], [548, 564], [450, 762], [352, 564]], K = [450, 588], F = ["#ffe2b8", "#e39a86", "#8f5590", "#c98aa8"];
    P.forEach((p, i) => { const q = P[(i + 1) % 4]; x.fillStyle = F[i]; x.beginPath(); x.moveTo(...K); x.lineTo(...p); x.lineTo(...q); x.fill(); }); x.strokeStyle = "#150f33"; x.lineWidth = 11; x.lineJoin = "round"; x.beginPath(); P.forEach((p, i) => x[i ? "lineTo" : "moveTo"](...p)); x.closePath(); x.stroke();
    const im = new Image(); im.src = c.toDataURL("image/png"); await im.decode();
    const L = await Layrys.addImageLayer(Layrys.project.front, im, "Nuancier"), t0 = performance.now(); Layrys.setPage("atelier");
    while ((!L.analysis || L.analysis.pending) && performance.now() - t0 < 30000) { Layrys.anFlush(); await new Promise(r => setTimeout(r, 60)); }
    const list = Layrys.PRESETS.map(p => ({ id: p.id, cat: p.cat, go: () => Layrys.applyPreset(L, p.id) })).concat(Layrys.RECIPES.map(r => ({ id: "combo:" + r[0], cat: "combo", go: () => Layrys.applyRecipe(L, r[2], r[0], r[1]) })));
    const rows = Math.ceil(list.length / COLS), s = document.createElement("canvas"); s.width = COLS * W; s.height = rows * H; const y = s.getContext("2d"); y.imageSmoothingQuality = "high";
    for (let i = k; i < list.length; i += PARTS) {
      list[i].go(); if (list[i].cat !== "combo" && (L.fx.mask === 7 || L.fx.mask === 1 || L.fx.mask === 5 || L.fx.mask === 6)) { L.fx.mask = 0; L.fx.maskInvert = 0; }
      const u = Layrys.snapshotDoc(Layrys.project.front, 520, [0.42, 0.5], [0.06, -0.1], { grain: 0, beams: 0 }), q = new Image(); q.src = u; await q.decode();
      const cw = q.width * 0.6, ch = cw * H / W, cx = (q.width - cw) / 2, cy = q.height * 0.489 - ch / 2; y.drawImage(q, cx, cy, cw, ch, (i % COLS) * W, Math.floor(i / COLS) * H, W, H);
    }
    return { ids: list.map(q => q.id), rows, png: s.toDataURL("image/png") };
  }, { W, H, COLS, k, PARTS });
  return { b, page, out };
};
(async () => {
  const all = await Promise.all([...Array(PARTS).keys()].map(part)), { ids, rows } = all[0].out;
  const res = await all[0].page.evaluate(async pngs => { let s = null, y; for (const p of pngs) { const q = new Image(); q.src = p; await q.decode(); if (!s) { s = document.createElement("canvas"); s.width = q.width; s.height = q.height; y = s.getContext("2d"); } y.drawImage(q, 0, 0); } return { src: s.toDataURL("image/webp", 0.74), png: s.toDataURL("image/png") }; }, all.map(a => a.out.png));
  for (const a of all) await a.b.close(); if (prev) fs.writeFileSync(prev, Buffer.from(res.png.split(",")[1], "base64"));
  fs.writeFileSync(path.join(__dirname, "..", "src", "fxthumbs.js"), "  /* made by tools/gen_fx.js */\n  const FXS = " + JSON.stringify({ w: W, h: H, cols: COLS, rows, ids, src: res.src }) + ";\n"); console.log(ids.length + " finitions", Math.round(res.src.length / 1024) + " Ko");
})().catch(e => { console.log("STOP", e.message.slice(0, 300)); process.exit(1); });
