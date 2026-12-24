"use strict";
  /* ================= Pictures, prepared beside the page =================
     Decoding a picture, reducing it and analysing it take from a few tenths of a second to several seconds. None of it runs in the page any more:
     the browser decodes and reduces the file in its own threads (createImageBitmap), the analysis runs in a worker, and the page only receives the result.
     Where a worker is refused, the analysis falls back to short steps between two frames. */
  /* the file behind each picture: it is what is decoded again, analysed and saved, never a copy made by the page */
  const BLOBS = new WeakMap(), canBitmap = typeof createImageBitmap === "function";
  function dataBlob(url) { const i = url.indexOf(","), head = url.slice(5, i), b64 = /;base64/i.test(head), bin = b64 ? atob(url.slice(i + 1)) : decodeURIComponent(url.slice(i + 1)), n = bin.length, a = new Uint8Array(n); for (let k = 0; k < n; k++) a[k] = bin.charCodeAt(k); return new Blob([a], { type: head.split(";")[0] || "image/png" }); }
  /* the file of a picture, whatever it came from: an import, a saved project, an example of the library. null for a picture drawn by the app */
  function blobOf(src) { let b = BLOBS.get(src); if (b) return b; const u = src && src.src; if (typeof u !== "string" || u.slice(0, 5) !== "data:") return null; try { b = dataBlob(u); BLOBS.set(src, b); } catch (e) { return null; } return b; }
  /* the same, for an example of the library or the official back: their file is inside the page when the app is a single file, beside it when it is in several (build.py). Asked for twice before giving up */
  function fileOf(o) {
    const b = blobOf(o); if (b) return Promise.resolve(b); const get = () => fetch(o.src).then(r => { if (!r.ok) throw new Error("image absente"); return r.blob(); });
    return get().catch(() => new Promise(res => setTimeout(res, 700)).then(get)).then(f => { BLOBS.set(o, f); return f; });
  }
  /* a picture drawn by the app (card back, text, frame) is only drawn when something shows it: until then it is an empty sheet of the right size */
  function sheetLater(make, w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; c._make = make; return c; }
  function paint(src) { const f = src && src._make; if (!f) return; src._make = null; const c = f(); if (src.width !== c.width || src.height !== c.height) { src.width = c.width; src.height = c.height; } src.getContext("2d").drawImage(c, 0, 0); }
  const blobUrl = blob => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
  /* a picture element for a file, without holding the page: nothing is decoded until something shows it */
  function pictureOf(blob) { return /svg/.test(blob.type || "") ? svgSheet(blob).then(plainPicture) : plainPicture(blob); }
  /* a drawing without a size of its own cannot be read by the graphics engine: it is drawn once, 2000 px on its long side, and becomes an ordinary picture */
  async function svgSheet(blob) {
    const d = new DOMParser().parseFromString(await blob.text(), "image/svg+xml"), r = d.documentElement; if (!r || r.nodeName.toLowerCase() !== "svg") throw new Error("dessin illisible");
    const vb = (r.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number), ok = vb.length === 4 && vb[2] > 0 && vb[3] > 0, num = a => { const v = r.getAttribute(a) || ""; return /%\s*$/.test(v) ? 0 : parseFloat(v) || 0; };
    let w = num("width"), h = num("height"); if (ok) { if (!w && !h) { w = vb[2]; h = vb[3]; } else if (!w) w = h * vb[2] / vb[3]; else if (!h) h = w * vb[3] / vb[2]; } if (!(w > 0 && h > 0)) { w = 630; h = 880; } if (!ok) r.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const k = 2000 / Math.max(w, h), W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)); r.setAttribute("width", W); r.setAttribute("height", H); if (!r.getAttribute("xmlns")) r.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const im = await plainPicture(new Blob([new XMLSerializer().serializeToString(d)], { type: "image/svg+xml" })); const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(im, 0, 0, W, H);
    return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("dessin illisible")), "image/png"));
  }
  function plainPicture(blob) {
    return new Promise((res, rej) => { const im = new Image(); im.decoding = "async"; BLOBS.set(im, blob); let again = false; im.onload = () => res(im);
      im.onerror = () => { if (again) return rej(new Error("image illisible")); again = true; blobUrl(blob).then(u => { im.src = u; }, rej); }; im.src = URL.createObjectURL(blob); });
  }
  /* the pixels of a picture at a given size, decoded beside the page. null when this browser cannot: the caller then uses the picture itself */
  async function bitmapOf(src, w, h) {
    if (!canBitmap) return null; const nw = src.naturalWidth || src.width, nh = src.naturalHeight || src.height, o = { premultiplyAlpha: "none" }; if (w && h && (w !== nw || h !== nh)) Object.assign(o, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
    try { return await createImageBitmap(blobOf(src) || src, o); } catch (e) { try { return await createImageBitmap(src, o); } catch (e2) { return null; } }
  }
  /* a small picture of an image (tiles, rows, menus), cut to w by h. Returns it when it is known; otherwise "" now, and done(url) as soon as it is ready */
  const PICS = new WeakMap(); let picBusy = Promise.resolve();
  function smallPic(src, w, h, done) {
    const k = w + "x" + h; let m = PICS.get(src); if (!m) { m = {}; PICS.set(src, m); } const r = m[k]; if (typeof r === "string") return r; if (r) { if (done) r.push(done); return ""; }
    const q = m[k] = done ? [done] : []; picBusy = picBusy.then(() => picMake(src, w, h)).catch(() => "").then(u => { m[k] = u; for (const f of q) try { f(u); } catch (e) { console.error(e); } }); return "";
  }
  async function picMake(src, w, h) {
    let im = src; const file = blobOf(src) || (src.tagName ? null : await fileOf(src)); /* an entry of the library is { src }: its file is read from its address */
    const nw = src.naturalWidth || src.width || src.w, nh = src.naturalHeight || src.height || src.h; if (!nw || !nh) im = await pictureOf(file);
    const W = nw || im.naturalWidth, H = nh || im.naturalHeight, s = Math.max(w / W, h / H), pw = Math.max(1, Math.round(W * s)), ph = Math.max(1, Math.round(H * s)); let b = null;
    if (canBitmap) try { b = await createImageBitmap(file || im, { resizeWidth: pw, resizeHeight: ph, resizeQuality: "high" }); } catch (e) { b = null; } if (!b && !im.tagName) im = await pictureOf(file);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#17171a"; x.fillRect(0, 0, w, h); x.drawImage(b || im, Math.round((w - pw) / 2), Math.round((h - ph) * (ph > h ? 0.3 : 0.5)), pw, ph); if (b && b.close) b.close(); return canvasPic(c, 0.86);
  }
  /* a small canvas turned into an address, by the asynchronous encoder of the browser */
  const canvasPic = (c, q) => new Promise(res => { try { c.toBlob(b => { if (!b) return res(""); blobUrl(b).then(res, () => res("")); }, "image/webp", q || 0.86); } catch (e) { res(""); } });

  /* ---- the worker: the same analysis functions as the page, given as text ---- */
  function workerMain() {
    const srcs = new Map(), subs = new Map();
    self.onmessage = async e => {
      const q = e.data; try {
        let K = srcs.get(q.id); if (K) srcs.delete(q.id); else K = { width: q.sw, height: q.sh, bmp: null }; srcs.set(q.id, K); if (srcs.size > 12) srcs.delete(srcs.keys().next().value);
        let S; if (q.sid) { S = subs.get(q.sid); if (!S) { S = { bmp: q.sub }; subs.set(q.sid, S); if (subs.size > 12) subs.delete(subs.keys().next().value); } }
        const t0 = performance.now(); if (!analyzeLight(K, S, q.lite)) K.bmp = q.bmp || await createImageBitmap(q.blob);
        const r = runSync(analyzeG(K, q.blur, S, q.lite)); if (K.bmp) { K.bmp.close(); K.bmp = null; }
        const c1 = r.canvas.transferToImageBitmap(), c2 = q.first ? await createImageBitmap(r.canvas2) : null, data = q.first ? new Uint8ClampedArray(r.data) : null, tr = [c1]; if (c2) tr.push(c2, data.buffer);
        self.postMessage({ k: "an", n: q.n, c1, c2, data, w: r.w, h: r.h, hasAlpha: r.hasAlpha, ms: performance.now() - t0 }, tr);
      } catch (err) { self.postMessage({ k: "err", n: q.n, m: String(err && err.message || err) }); }
    };
    self.postMessage({ k: "hi" });
  }
  const workerText = () => "\"use strict\";\nconst cv = (w, h) => { const c = new OffscreenCanvas(w, h); return [c, c.getContext(\"2d\", { willReadFrequently: true })]; }, baseKeep = new Map(), baseLite = new Map();\n" +
    [anSize, flatten, lumOf, boxBlur, tap3, gaussLum, gaussLumG, shrink, guidedFast, guided, sobel, runSync, segChan, segmentRegions, segmentRegionsG, subjectSaliencyG, subjectFromColor, subjOf, analyzeBaseG, analyzeLight, analyzeG].map(f => f.toString()).join("\n") + "\n(" + workerMain.toString() + ")();\n";
