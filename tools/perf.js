// node tools/perf.js [path/to/index.html] [label]   (PERF_MODE=quality|fluid forces the fluidity setting, PERF_JSON=file writes the rows,
// PERF_ONLY=Maquettes,Studio measures these pages only: the others are just crossed)
// Fluidity benchmark through the real controls. One row per page: time until the page is usable, long tasks while it opens (sum / longest),
// frame times during its typical gesture (median / 95th centile / worst), long tasks during the gesture, draws per second at rest, JS heap.
// SwiftShader draws on the CPU, so the figures are pessimistic: read them as a comparison between versions, not as what a GPU gives.
const { chromium } = require('playwright'); const path = require('path');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html')), label = process.argv[3] || path.basename(path.dirname(file));
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 1290, height: 800 } }); const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 160)));
  await page.addInitScript(() => {
    const S = window.__P = { draws: 0, longs: [], frames: [], rec: false, last: 0 };
    for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) { if (!C) continue; const P = C.prototype; for (const k of ['drawArrays', 'drawElements']) { const f = P[k]; P[k] = function (...a) { S.draws++; return f.apply(this, a); }; } }
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) S.longs.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    S.start = () => { S.frames = []; S.last = 0; S.rec = true; const loop = now => { if (!S.rec) return; if (S.last) S.frames.push(now - S.last); S.last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
    S.stop = () => { S.rec = false; return S.frames.slice(); };
  });
  const T0 = Date.now(); /* PERF_MODE=quality or fluid forces the fluidity setting (versions that have it); without it the app decides by itself, as it does for a user */
  const mode = process.env.PERF_MODE === 'quality' ? '&perf=high' : process.env.PERF_MODE === 'fluid' ? '&perf=low' : '';
  await page.goto('file://' + file + '?fresh=1' + mode + '#accueil');
  await page.waitForFunction(() => window.Layrys && Layrys.project && Layrys.project.cards.length > 0, null, { timeout: 60000 }); const boot = Date.now() - T0;
  const rows = []; const sleep = ms => page.waitForTimeout(ms);
  const now = () => page.evaluate(() => performance.now());
  const longs = (a, b) => page.evaluate(([a, b]) => { const l = __P.longs.filter(e => e[0] + e[1] > a && e[0] < b); return { sum: l.reduce((s, e) => s + e[1], 0), max: l.reduce((s, e) => Math.max(s, e[1]), 0), end: l.reduce((s, e) => Math.max(s, e[0] + e[1]), 0) }; }, [a, b]);
  /* at rest: the pointer leaves, the springs of the card settle (up to 3 s), then the draw calls of four seconds are counted */
  const idle = async () => { await page.mouse.move(1285, 795); await sleep(3200); const a = await page.evaluate(() => __P.draws); await sleep(4000); const b = await page.evaluate(() => __P.draws); return (b - a) / 4; };
  const heap = () => page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0);
  const stat = f => { if (!f.length) return [0, 0, 0]; const s = f.slice().sort((a, b) => a - b); return [s[s.length >> 1], s[Math.min(s.length - 1, Math.floor(s.length * 0.95))], s[s.length - 1]]; };
  const box = sel => page.evaluate(sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : null; if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; }, sel);
  const first = async sels => { for (const s of sels) if (await box(s)) return s; return null; };
  // one measured page: open it, wait until quiet, run its gesture, then look at it at rest
  const only = (process.env.PERF_ONLY || '').split(',').filter(Boolean), skip = n => only.length > 0 && !only.includes(n);
  async function measure(name, open, gesture, settle = 5000) {
    if (skip(name)) { if (name !== 'Série 8 cartes') { await open(); await sleep(900); } return; } console.error('… ' + name);
    const a = await now(); await open(); await sleep(settle); const b = await now(); const L = await longs(a, b); const usable = Math.max(L.end - a, 0) || 50;
    let g = [0, 0, 0], gl = { sum: 0 };
    if (gesture) { const c = await now(); await page.evaluate(() => __P.start()); try { await gesture(); } catch (e) { errors.push(name + ' gesture: ' + e.message.slice(0, 120)); } const f = await page.evaluate(() => __P.stop()); const d = await now(); g = stat(f); gl = await longs(c, d); }
    const dps = await idle(); rows.push({ name, usable: Math.round(usable), lsum: Math.round(L.sum), lmax: Math.round(L.max), med: g[0], p95: g[1], worst: g[2], glong: Math.round(gl.sum), dps, heap: await heap() });
  }
  const go = p => page.evaluate(p => Layrys.setPage(p), p);
  const sweep = async (b, n = 60, dx = 0.35, dy = 0.25) => { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 4; await page.mouse.move(cx + Math.cos(t) * b.w * dx, cy + Math.sin(t) * b.h * dy); await sleep(16); } };
  const drag = async (b, n = 50) => { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; await page.mouse.move(cx, cy); await page.mouse.down(); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; await page.mouse.move(cx + Math.sin(t) * 60, cy + Math.sin(t * 2) * 30); await sleep(16); } await page.mouse.up(); };

  await sleep(only.length ? 1500 : 6000); if (!skip('Ouverture')) { const L = await longs(0, await now()); rows.push({ name: 'Ouverture', usable: boot, lsum: Math.round(L.sum), lmax: Math.round(L.max), med: 0, p95: 0, worst: 0, glong: 0, dps: await idle(), heap: await heap() }); }
  await measure('Accueil', () => go('accueil'), async () => { const b = await box('#homeView'); if (b) await sweep(b, 60, 0.4, 0.3); });
  await measure('Format', () => go('format'), async () => { for (const id of ['jp', 'tarot', 'square', 'tcg']) { await page.evaluate(id => Layrys.selectFormat(id), id); await sleep(500); } });
  // an illustration: the library tile when the card is empty (v67 and later), nothing to do before
  await measure('Illustration', async () => { await go('image'); await sleep(1500); if (await page.evaluate(() => !Layrys.project.front.layers.some(l => l.kind === 'image' && l.src))) { const t = await first(['#imgGrid .gtile', '#crGrid .gtile', '#libStrip button']); if (t) await page.locator(t).first().click({ noWaitAfter: true }); } },
    async () => { const b = await box('#gl'); if (b) await drag(b); });
  await measure('Finitions', async () => { await go('atelier'); await sleep(1200); const fx = page.locator('#effects .fx', { hasText: 'Holo arc-en-ciel' }).first(); if (await fx.count()) await fx.click({ noWaitAfter: true }); },
    async () => { const b = await box('#gl'); if (b) await sweep(b, 70); });
  if (!skip('Finitions survol')) { const c0 = await now(); await page.evaluate(() => __P.start()); const fx = page.locator('#effects .fx'); const n = Math.min(await fx.count(), 12); for (let i = 0; i < n; i++) { try { await fx.nth(i).hover({ timeout: 1500 }); } catch (e) {} await sleep(180); }
    const f = await page.evaluate(() => __P.stop()), g = stat(f), gl = await longs(c0, await now()); rows.push({ name: 'Finitions survol', usable: 0, lsum: 0, lmax: 0, med: g[0], p95: g[1], worst: g[2], glong: Math.round(gl.sum), dps: await idle(), heap: await heap() }); }
  const typeIn = async () => { const s = await first(['#contact input[type="text"]', '#cardName', '#serieTitle', '#title']); if (!s) return; const el = page.locator(s).first(); await el.click({ noWaitAfter: true }); for (const ch of 'Dragon solaire') { await page.keyboard.type(ch); await sleep(60); } };
  await measure('Série 1 carte', () => go('serie'), typeIn);
  await measure('Série 8 cartes', async () => { for (let i = 0; i < 7; i++) { await page.evaluate(() => Layrys.newCard()); await sleep(350); } await page.evaluate(() => Layrys.setCard(0)); await go('serie'); }, typeIn, 9000);
  await measure('Impression', () => go('plans'), async () => { const s = await first(['#plLayers input[type="checkbox"]', '#bleed']); if (s && s !== '#bleed') { const c = page.locator(s).first(); await c.click({ noWaitAfter: true }); await sleep(900); await c.click({ noWaitAfter: true }); await sleep(900); } }, 7000);
  await measure('Maquettes', () => go('maquettes'), async () => { const b = await page.evaluate(() => { const r = Layrys.mock.r.canvas.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }); await drag(b, 60); }, 12000);
  await measure('Studio', () => go('studio'), async () => { if (await page.evaluate(() => !Layrys.studio.playing)) await page.locator('#stPlay').click({ noWaitAfter: true }); await sleep(4000); if (await page.evaluate(() => Layrys.studio.playing)) await page.locator('#stPlay').click({ noWaitAfter: true }); }, 7000);
  await measure('Retour Finitions', () => go('atelier'), null, 4000);

  const f1 = v => v ? v.toFixed(0) : '-'; const pad = (s, n) => String(s).padEnd(n), padl = (s, n) => String(s).padStart(n);
  console.log(`\n${label}  (SwiftShader, 1290x800)`);
  console.log(pad('page', 18) + padl('utilisable', 11) + padl('longs', 8) + padl('max', 7) + padl('img méd', 9) + padl('p95', 6) + padl('pire', 7) + padl('longs geste', 12) + padl('dessins/s', 10) + padl('tas Mo', 8));
  for (const r of rows) console.log(pad(r.name, 18) + padl(r.usable, 11) + padl(r.lsum, 8) + padl(r.lmax, 7) + padl(f1(r.med), 9) + padl(f1(r.p95), 6) + padl(f1(r.worst), 7) + padl(r.glong, 12) + padl(r.dps.toFixed(1), 10) + padl(r.heap, 8));
  { const t = await page.evaluate(() => window.Layrys && Layrys.ui ? { perf: Layrys.ui.perf, low: Layrys.ui.low, an: Layrys.ui.anMax } : null); if (t && t.perf) console.log('fluidité', t.perf, t.low ? '(forme légère)' : '(forme complète)', '· analyse la plus longue', Math.round(t.an || 0), 'ms'); }
  console.log('erreurs', errors.length, errors.slice(0, 4).join(' | '));
  if (process.env.PERF_JSON) require('fs').writeFileSync(process.env.PERF_JSON, JSON.stringify({ label, rows, errors }));
  await browser.close();
})();
