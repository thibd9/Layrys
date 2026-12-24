"use strict";
  /* how much the illustration is sharpened on screen and in the print files (0 = as imported). Set by the Image améliorée switch */
  let IMG_SHARP = 0.7;
  /* grain of the card stock, 0 to 1, already weighted by the film that covers it. Set by the Format step. Only the two faces of a card have it */
  const PAPER = [0.5, 0.6], PAPER_KIND = [0, 0]; /* strength and kind of the texture, recto then verso */
  /* ================= Engine: WebGL contexts, image analysis, procedural layers ================= */
  function cv(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; }
  function rr(x, X, Y, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function hexRgb(h) { const n = parseInt(h.replace("#", ""), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
  function hexA(h, a) { const n = parseInt(h.replace("#", ""), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }

  const UNIFORMS = ["uGrad","uFlip","uExt","uAdj","uBeams","uGl","uGm","uGf","uHalo","uSharp","uGrain","uGrainT","uGrainMM","uMaskGrow","uMaskEdge","uMaskShift","uReliefTex","uReliefZone","uLightSoft","uClipZone","uImage","uMask","uAux","uAux2","uDepthTex","uRes","uPointer","uTilt","uAuxTexel","uCenter","uHalf","uAspect","uIntensity","uSeed","uScale","uAngle","uBands","uSparkle","uSpecPow","uFoilAmt","uSat","uGlare","uBump","uHueShift","uRelief","uInk","uImgRelief","uDepth","uEdgeFoil","uFlatOnly","uPickTol","uMaskInvert","uDetail","uCavity","uLightZ","uWarm","uMaskThr","uMaskSoft","uAccentOn","uAccentAmt","uAccentRelief","uAccentInvert","uAccentWithin","uRot","uOpacity","uProof","uPattern","uMaskMode","uBlend","uView","uReliefSrc","uDepthSrc","uPalette","uAccentMask","uAccentType","uPickN","uCoat","uEnv","uWindow","uTint","uAccentTint","uPicks"];
  /* the switches that become constants, in the order of the key of a program */
  const SPEC = ["uPattern", "uBlend", "uCoat", "uMaskMode", "uAccentMask", "uReliefSrc", "uDepthSrc", "uView", "uReliefZone", "uAccentType", "uEnv"];
  function specialise(vals) {
    const src = FRAG.split("\n").map(l => { if (l.indexOf("uniform int ") !== 0) return l; const names = l.slice(12).replace(/;.*$/, "").split(",").map(x => x.trim()).filter(x => SPEC.indexOf(x) < 0); return names.length ? "uniform int " + names.join(", ") + ";" : ""; }).join("\n");
    const at = src.indexOf("precision highp float;"); return src.slice(0, at) + SPEC.map((n, i) => "#define " + n + " (" + (vals[i] | 0) + ")").join("\n") + "\n" + src.slice(at);
  }
  /* One graphics context draws every card of the app: the editor, its other side, the thumbnails, the print files and the faces used by the 3D pages. It works on a canvas of
     its own, out of the page, and each picture is copied to the canvas that asked for it. Before, each of them had its own context, with its own copy of every illustration and
     its own programs: the same picture could be held four times by the graphics card. */
  let CORE = null;
  function makeGL(canvas) {
    if (!CORE) CORE = makeCore(); const x = canvas.getContext("2d"); if (!x) throw new Error("canvas 2D indisponible");
    let want = null; const put = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } x.globalCompositeOperation = "copy"; x.drawImage(CORE.canvas, 0, 0); x.globalCompositeOperation = "source-over"; };
    const me = { gl: CORE.gl, canvas, drop: CORE.drop, fresh: false,
      /* the size of the next picture. The canvas keeps the picture it shows until that one is there: setting its size at once would empty it */
      size(w, h) { want = [w, h]; },
      renderDoc(doc, o) {
        const w = want ? want[0] : canvas.width, h = want ? want[1] : canvas.height; if (!w || !h) return false;
        if (o.lazy && CORE.fence) return later(doc, o, w, h); if (CORE.render(doc, o, w, h) === false) return false; put(w, h); return true;
      } };
    /* o.lazy, the name of who asks: the picture is drawn, and copied a little later, when the graphics card says it is done. Copied at once, it held the page for as long as it took to draw,
       a tenth of a second or more on a computer without a graphics card. False until the picture asked for is on the canvas; fresh tells that a picture, maybe the one before, has just been copied */
    function later(doc, o, w, h) {
      const now = performance.now(), key = w + "x" + h + sign(doc, o); let H = CORE.hold; if (H && (H.turn !== CORE.turn || now - H.t > 5000)) H = CORE.hold = null;
      if (H && H.who !== o.lazy) { if (now - H.t < 1500) { H.ask = true; return false; } H = CORE.hold = null; }
      if (H) { if (!CORE.done(H.sync)) return false; CORE.hold = null; CORE.took = now - H.t; if (H.w === w && H.h === h) { put(w, h); me.fresh = true; if (H.key === key) return true; } if (H.ask) return false; /* the turn goes to the one who was waiting */ }
      if (CORE.render(doc, o, w, h) === false) return false; CORE.hold = { who: o.lazy, key, w, h, turn: CORE.turn, sync: CORE.fence(), t: now, ask: false }; return false;
    }
    return me;
  }
  /* what a picture of a card depends on, in short */
  const sign = (doc, o) => JSON.stringify([o.pointer, o.tilt, o.aspect, o.intensity, o.view, o.viewAll, o.only, o.selectedId, o.light, o.proof, o.env, o.glare, o.grain, o.noCoat, doc.id, doc.stock, doc.fill, doc.coat, IMG_SHARP, PAPER, PAPER_KIND, doc.layers.map(l => [l.id, l.version, l.maskVersion, l.depthVersion, l.reliefVersion, l.visible, l.x, l.y, l.scale, l.rot, l.opacity, l.blend, l.fx, l.adj, l.picks, l.pickTol, l.win])]);
  /* GLSL ES 1.00 to 3.00 */
  const gl3v = s => "#version 300 es\n#define attribute in\n#define varying out\n" + s;
  const gl3f = s => "#version 300 es\n#define HAS_DERIV 1\n" + (gl3f.grad ? "#define HAS_GRAD 1\n" : "") + "#define varying in\n#define texture2D texture\n#define gl_FragColor lyFrag\n" + s.replace(/#ifdef GL_OES_standard_derivatives[\s\S]*?#endif/, "").replace("precision highp float;", "precision highp float;\nout vec4 lyFrag;");
  function makeCore() {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 2; const at = { antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, premultipliedAlpha: true, alpha: true, powerPreference: "high-performance" };
    const gl2 = canvas.getContext("webgl2", at), gl = gl2 || canvas.getContext("webgl", at);
    if (!gl) throw new Error("WebGL indisponible"); if (!gl2) gl.getExtension("OES_standard_derivatives");
    gl3f.grad = !!(gl2 && (gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))); const core = { gl, canvas, lost: false, onback: [], onpic: [], need: null, soft: false, turn: 0, hold: null, took: 0 };
    /* a browser without its graphics card (hardware acceleration switched off, driver refused) draws everything with the processor: every page is slow, and the user can do something about it */
    try { const dx = gl.getExtension("WEBGL_debug_renderer_info"); core.soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(dx ? dx.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch (e) {}
    /* a context can be taken away by the system (a driver that restarts, a laptop that wakes up): everything it held is prepared again as soon as it is given back */
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); core.lost = true; }); canvas.addEventListener("webglcontextrestored", () => { core.lost = false; init(); for (const f of core.onback) try { f(); } catch (e) { console.error(e); } });
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    /* One program per kind of layer. The card shader holds seventy patterns, every blend, every zone and every view behind integer switches. Compiled whole, it is a very large
       program that some drivers take many seconds to prepare, freezing the page when it opens. Here the switches of a layer become constants: the compiler drops everything
       that layer does not use, and the program is about ten times quicker to prepare. Programs are built when first needed and the least recently used are released. */
    let VS = null, progs = new Map(), U = {}, cur = null, tick = 0, whole = false;
    /* A program is prepared in two steps. It is handed to the driver, which works on it beside the page (KHR_parallel_shader_compile); it is only used once it says it is ready.
       Meanwhile a picture that can wait (async) keeps what it was showing: trying a new finish no longer freezes the page while its program is prepared */
    const par = gl2 && gl.getExtension("KHR_parallel_shader_compile");
    const start = src => { const fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, gl2 ? gl3f(src) : src); gl.compileShader(fs); const prog = gl.createProgram(); gl.attachShader(prog, VS); gl.attachShader(prog, fs); gl.bindAttribLocation(prog, 0, "aPos"); gl.linkProgram(prog); return { prog, fs, U: null, t: ++tick }; };
    const finish = p => { const { prog, fs } = p; if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog) || "programme refusé");
      gl.useProgram(prog); const u = {}; for (const n of UNIFORMS) u[n] = gl.getUniformLocation(prog, n); gl.uniform1i(u.uImage, 0); gl.uniform1i(u.uMask, 1); gl.uniform1i(u.uAux, 2); gl.uniform1i(u.uAux2, 3); gl.uniform1i(u.uDepthTex, 4); gl.uniform1i(u.uReliefTex, 5); if (u.uGrad) gl.uniform1i(u.uGrad, 6); gl.deleteShader(fs); p.fs = null; p.U = u; cur = null; };
    function ask(vals) {
      const key = whole ? "*" : vals.join(","); let p = progs.get(key); if (p) return p; p = start(whole ? FRAG : specialise(vals)); progs.set(key, p);
      if (progs.size > 96) { let old = null, ok = null; for (const [k, q] of progs) if (q !== p && q !== cur && q.U && (!old || q.t < old.t)) { old = q; ok = k; } if (old) { gl.deleteProgram(old.prog); progs.delete(ok); } } return p;
    }
    const ready = p => !!p.U || !par || gl.getProgramParameter(p.prog, par.COMPLETION_STATUS_KHR);
    function use(vals) {
      const p = ask(vals); if (!p.U) try { finish(p); } catch (e) { if (whole) throw e; whole = true; console.warn("Layris : programme de carte complet utilisé", e); return use(vals); } /* a driver that refuses a specialised program gets the whole one */
      p.t = ++tick; if (cur !== p) { gl.useProgram(p.prog); cur = p; U = p.U; }
    }
    const mkTex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    /* one texture per picture, however many layers and cards show it. Before, each layer sent its own copy: a series of eight cards sent the same back eight times */
    const texs = new Map(), preps = new Map(); let blank = null, flat = null, bytes = 0, stamp = 0, sentAt = 0;
    function init() {
      VS = sh(gl.VERTEX_SHADER, gl2 ? gl3v(VERT) : VERT); progs = new Map(); cur = null; gradP = gradF = null; texs.clear(); bytes = 0;
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      blank = mkTex(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128,128,128,255])); /* stands for every channel a layer does not have */ flat = mkTex(); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    }
    /* the slopes of the relief, worked out by the graphics card when the analysis of a picture arrives (height and fine detail, in x and y) */
    let gradP = null, gradF = null;
    function slopes(e) {
      if (!gl3f.grad || e.g) return; const w = e.w, h = e.h; if (!gradP) { const p = gl.createProgram(); gl.attachShader(p, VS); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float; uniform sampler2D t; out vec4 o; vec2 a(vec2 d){ ivec2 s = textureSize(t, 0); return texture(t, (gl_FragCoord.xy + d) / vec2(s)).rb; } void main(){ vec2 x = (a(vec2(1., 0.)) - a(vec2(-1., 0.))) * .62 + (a(vec2(2.5, 0.)) - a(vec2(-2.5, 0.))) * .152, y = (a(vec2(0., 1.)) - a(vec2(0., -1.))) * .62 + (a(vec2(0., 2.5)) - a(vec2(0., -2.5))) * .152; o = vec4(x.x, y.x, x.y, y.y); }")); gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gradP = p; gradF = gl.createFramebuffer(); gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, "t"), 2); }
      e.g = mkTex(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, e.g); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, null);
      gl.useProgram(gradP); cur = null; gl.bindFramebuffer(gl.FRAMEBUFFER, gradF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, e.g, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.bindTexture(gl.TEXTURE_2D, e.g); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      e.gb = w * h * 10.7; bytes += e.gb;
    }
    /* the size a picture is held at. WebGL 2 takes any size: it is kept as it is, up to about four million pixels. WebGL 1 needs powers of two for its reduced copies */
    const AREA = 4.4e6, SIDE = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    function fitSize(source) { const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height; if (!gl2) { const pot = v => Math.min(2048, Math.pow(2, Math.ceil(Math.log2(Math.max(2, v))))); return [pot(w), pot(h)]; } const k = Math.min(1, SIDE / Math.max(w, h), Math.sqrt(AREA / (w * h))); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; }
    function fitted(source) {
      const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height, [W, H] = fitSize(source); if (W === w && H === h) return source;
      const [cc, x] = cv(W, H); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(source, 0, 0, W, H); return cc;
    }
    /* sends a picture to the graphics card. px: its pixels when they were decoded beside the page */
    function send(source, px) {
      let e = texs.get(source); if (!e) { e = { t: mkTex(), w: 0, h: 0, b: 0, g: null, gb: 0, at: ++stamp, seen: new Map() }; texs.set(source, e); } const s = px || fitted(source); e.w = s.naturalWidth || s.width; e.h = s.naturalHeight || s.height;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (e.g) { gl.deleteTexture(e.g); e.g = null; bytes -= e.gb; e.gb = 0; } const n = e.w * e.h * 5.34; bytes += n - e.b; e.b = n; return e;
    }
    const NONE = [null, 0], slotOf = (l, i) => i === 0 ? [l.src, 0] : i === 1 ? (l.maskImg ? [l.maskImg, l.maskVersion | 0] : NONE) : i === 2 ? [l.analysis.canvas, 0] : i === 3 ? [l.analysis.canvas2, 0] : i === 4 ? (l.depthImg ? [l.depthImg, l.depthVersion | 0] : NONE) : (l.reliefImg ? [l.reliefImg, l.reliefVersion | 0] : NONE);
    /* a picture painted in place (a zone under the brush) says so with its version, as this layer last saw it */
    const old = (e, l, v) => { const s = e.seen.get(l.id); if (s === undefined) { e.seen.set(l.id, v); return false; } return s !== v; };
    /* are the pictures of a card on the graphics card? Those that are not are decoded beside the page, then sent one at a time: the caller keeps what it shows and asks again */
    function pictures(doc, o) {
      let ok = true; for (const l of doc.layers) { if (!drawn(l, o)) continue; for (let i = 0; i < 6; i++) {
        const [s] = slotOf(l, i); if (!s || texs.has(s)) continue; const w = s.naturalWidth || s.width, h = s.naturalHeight || s.height; if (w * h < 5e4) continue;
        if (s.tagName === "IMG" && canBitmap) { ok = false; if (preps.has(s)) continue; preps.set(s, 1); const [W, H] = fitSize(s); bitmapOf(s, W, H).then(b => { if (!core.lost && !texs.has(s)) { send(s, b || undefined); sentAt = performance.now(); } if (b) b.close(); }).catch(e => console.warn(e)).then(() => { preps.delete(s); for (const f of core.onpic) f(s); }); continue; }
        const now = performance.now(); if (now - sentAt < 10) { ok = false; continue; } const e = send(s); if (i === 2) slopes(e); sentAt = performance.now(); } } return ok;
    }
    /* a long series does not fill the memory of the graphics card: beyond the budget, the pictures that have not been shown for the longest time give their place back */
    const BUDGET = 260e6; function free(s, e) { gl.deleteTexture(e.t); if (e.g) gl.deleteTexture(e.g); bytes -= e.b + e.gb; texs.delete(s); }
    function trim() { if (bytes < BUDGET || texs.size < 9) return; const was = stamp - 60; for (const [s, e] of [...texs].filter(x => x[1].at < was).sort((a, b) => a[1].at - b[1].at)) { if (bytes < BUDGET * 0.8) break; free(s, e); } }
    function ensure(layer) {
      const on = []; let g = flat; for (let i = 0; i < 6; i++) { const [s, v] = slotOf(layer, i); if (!s) { on.push(blank); continue; } let e = texs.get(s); if (!e || old(e, layer, v)) { e = send(s); e.seen.set(layer.id, v); } e.at = ++stamp; if (i === 2) { slopes(e); g = e.g || flat; } on.push(e.t); }
      for (let i = 0; i < 6; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, on[i]); } gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, g); trim();
    }
    function drop() {}
    function setBlend(mode) {
      gl.enable(gl.BLEND);
      if (mode === "screen") gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      else if (mode === "multiply") gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
      else if (mode === "add") gl.blendFunc(gl.ONE, gl.ONE);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    const f1 = (n, v) => gl.uniform1f(U[n], v), i1 = (n, v) => gl.uniform1i(U[n], v);
    function setLayer(layer, o, view, ca) {
      const m = layer.fx; const la = layer.w / layer.h; let hw = layer.scale * ca / 2, hh = hw / la; let cx = layer.x, cy = 1 - layer.y; let pscale = m.scale, ex = 0, ey = 0;
      /* a printed sheet: ca is then the shape of the sheet with its bleed, and the layer keeps its place and size on the trimmed card */
      if (o.bleed) { const [bx, by] = o.bleed; cx = bx + cx * (1 - 2 * bx); cy = by + cy * (1 - 2 * by); hw = layer.scale * ca * (1 - 2 * bx) / 2; hh = hw / la; pscale = m.scale / (1 - 2 * by);
        if (layer.kind !== "image" && layer.kind !== "text" && layer.kind !== "badge" && !layer.rot && layer.scale > 0.995 && Math.abs(layer.x - 0.5) < 0.002 && Math.abs(layer.y - 0.5) < 0.002) { ex = bx / (1 - 2 * bx) + 0.003; ey = by / (1 - 2 * by) + 0.003; } }
      gl.uniform3f(U.uExt, ex, ey, layer.toEdge ? 1 : 0);
      gl.uniform2f(U.uCenter, cx, cy); gl.uniform2f(U.uHalf, hw, hh); { const A = layer.adj || {}; gl.uniform2f(U.uFlip, A.fx === -1 ? -1 : 1, A.fy === -1 ? -1 : 1); gl.uniform4f(U.uAdj, A.bri || 0, A.con || 0, A.sat || 0, A.temp || 0); f1("uSharp", o.sharp != null ? o.sharp : (A.sharp != null ? A.sharp : IMG_SHARP)); } f1("uRot", layer.rot * Math.PI / 180); f1("uOpacity", layer.opacity); f1("uClipZone", m.clip ? 1 : 0);
      gl.uniform2f(U.uAuxTexel, 1 / layer.analysis.w, 1 / layer.analysis.h);
      f1("uScale", pscale); f1("uAngle", m.angle * Math.PI / 180); f1("uBands", m.bands); f1("uSparkle", m.sparkle); f1("uSpecPow", m.specPow); f1("uFoilAmt", m.foil); f1("uSat", m.sat); f1("uGlare", m.glare); f1("uBump", m.bump); f1("uHueShift", m.hue);
      f1("uRelief", m.relief); f1("uInk", m.ink); f1("uImgRelief", m.imgRelief); f1("uDepth", m.depth); f1("uEdgeFoil", m.edgeFoil); f1("uFlatOnly", m.flatOnly); f1("uPickTol", layer.pickTol); f1("uMaskInvert", m.maskInvert);
      f1("uDetail", m.detail); f1("uCavity", m.cavity); f1("uLightZ", o.light ? m.lightZ * o.light.z : m.lightZ); f1("uLightSoft", o.light ? (o.light.soft || 0) : 0); f1("uWarm", o.light ? Math.max(-1, Math.min(1, m.warm + o.light.warm)) : m.warm); f1("uMaskThr", m.maskThr); f1("uMaskSoft", m.maskSoft); f1("uMaskGrow", m.maskGrow || 0); f1("uMaskEdge", m.maskEdge || 0); f1("uMaskShift", m.maskShift || 0);
      f1("uAccentOn", m.accent); f1("uAccentAmt", m.accentAmt); f1("uAccentRelief", m.accentRelief); f1("uAccentInvert", m.accentInvert); f1("uAccentWithin", m.accentWithin);
      i1("uPattern", m.pattern); i1("uBlend", m.blend); i1("uMaskMode", m.mask); i1("uView", view); i1("uReliefSrc", m.reliefSrc); i1("uReliefZone", (m.reliefZone === 3 && !layer.reliefImg) ? 0 : (m.reliefZone || 0)); i1("uDepthSrc", m.depthSrc); i1("uPalette", m.palette); i1("uAccentMask", m.accentMask); i1("uAccentType", m.accentType); i1("uPickN", layer.picks.length); i1("uCoat", 0);
      const win = layer.win; gl.uniform4f(U.uWindow, win[0], win[1], win[2], win[3]);
      const tn = TINTS[m.tint] || TINTS.silver; gl.uniform3f(U.uTint, tn[0], tn[1], tn[2]);
      const acc = ACCENTS.find(a => a.type === m.accentType); let at = TINTS[acc ? acc.tint : "gold"]; if (m.accentColor) at = hexRgb(m.accentColor); gl.uniform3f(U.uAccentTint, at[0], at[1], at[2]);
      const pk = new Float32Array(12); layer.picks.forEach((c, i) => { pk[i*3] = c[0]; pk[i*3+1] = c[1]; pk[i*3+2] = c[2]; }); gl.uniform3fv(U.uPicks, pk);
    }
    /* draws a card, w by h pixels, on the canvas of the engine. It is read by the caller at once: the browser empties it afterwards */
    const keyOf = (layer, o, env) => { const m = layer.fx, view = (o.viewAll || layer.id === o.selectedId) ? o.view : 0, acc = m.accent > 0.5; return [m.pattern | 0, m.blend | 0, 0, m.mask | 0, acc ? m.accentMask | 0 : 0, m.reliefSrc | 0, m.depthSrc | 0, view | 0, (m.reliefZone === 3 && !layer.reliefImg) ? 0 : (m.reliefZone | 0), acc ? m.accentType | 0 : 0, env]; };
    /* need(): what a layer lacks is asked for when it is first drawn, not when it is created (the back of a card nobody turned over is not made) */
    const drawn = (layer, o) => { if (!layer.visible || (o.only && !o.only.includes(layer.id))) return false; if (core.need) core.need(layer, o); return !!(layer.src && layer.analysis); };
    /* asks for the programs of a card. True when they can all be used at once, without making the page wait */
    function warm(doc, o) { if (core.lost) return false; const env = o.env || 0; let ok = true; for (const l of doc.layers) if (drawn(l, o)) { const p = ask(keyOf(l, o, env)); p.t = ++tick; if (!ready(p)) ok = false; } if (o.view === 0 && !o.noCoat) { const p = ask([0, -1, 1, 0, 0, 0, 0, 0, 0, 0, env]); p.t = ++tick; if (!ready(p)) ok = false; } return ok; }
    function render(doc, o, w, h) {
      if (core.lost) return false; if (o.async) { const a = warm(doc, o), b = pictures(doc, o); if (!a || !b) return false; } core.turn++; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h);
      let st = o.clearColor || hexRgb(doc.fill || doc.stock || "#f6f3ec"); /* doc.fill: a printed colour behind the illustration; without it, the bare stock */ if (o.env === 1 && !o.clearColor) { const wl = Math.pow(0.299 * st[0] + 0.587 * st[1] + 0.114 * st[2], 3); st = [st[0] * 0.15 + 0.03 * wl, st[1] * 0.09 + 0.05 * wl, st[2] * 0.4 + 0.22 * wl]; } else if (o.env === 2 && !o.clearColor) st = [st[0] * 0.03, st[1] * 0.035, st[2] * 0.05];
      gl.disable(gl.BLEND); gl.clearColor(st[0], st[1], st[2], o.clearAlpha === undefined ? 1 : o.clearAlpha); gl.clear(gl.COLOR_BUFFER_BIT);
      const env = o.env || 0, scene = () => { gl.uniform2f(U.uRes, w, h); gl.uniform2f(U.uPointer, o.pointer[0], o.pointer[1]); gl.uniform2f(U.uTilt, o.tilt[0], o.tilt[1]); f1("uAspect", o.aspect); f1("uIntensity", o.intensity); f1("uSeed", o.seed); f1("uProof", o.proof ? 1 : 0); i1("uEnv", env); f1("uSharp", o.sharp != null ? o.sharp : IMG_SHARP);
        f1("uHalo", G ? G.halo : 1); f1("uBeams", gk); f1("uGf", 1); if (gk > 0) { gl.uniform4f(U.uGl, G.kind, G.ang, G.w, G.blur); gl.uniform4f(U.uGm, G.x, G.y, G.move, G.zone); } };
      /* the white reflections (see glareAt in the shader): o.glare is made by glareO(). A matte film spreads them and dims them. Kept behind the subject, they are drawn once, in the highest picture that is not a finish cut to a zone */
      const G = o.glare || null, gk = G && G.k > 0 && !o.noCoat && o.view === 0 ? G.k : 0, matt = 1 - Math.min(1, Math.max(0, ((doc.coat || 0) - 0.05) / 0.4)); let host = null; if (gk && G.zone === 2) for (const l of doc.layers) if (l.kind === "image" && drawn(l, o) && !l.fx.clip) host = l;
      const matte = () => { f1("uBeams", gk * (1 - 0.4 * matt)); gl.uniform4f(U.uGl, G.kind, G.ang, G.w, G.blur + 0.045 * matt); };
      for (const layer of doc.layers) {
        if (!drawn(layer, o)) continue; const view = (o.viewAll || layer.id === o.selectedId) ? o.view : 0;
        ensure(layer); use(keyOf(layer, o, env)); scene();
        setLayer(layer, o, view, o.aspect); if (gk) { f1("uGf", G.zone === 2 ? (layer === host ? 1 : 0) : G.zone === 1 ? (layer.kind === "image" && layer.presetId !== "i-none" ? 1 : 0) : 1); if (layer === host) matte(); } setBlend(o.blendOverride || layer.blend);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      const grain = o.grain != null ? o.grain : doc.id === "front" ? PAPER[0] : doc.id === "back" ? PAPER[1] : 0;
      if (((doc.coat || 0) > 0 || (gk > 0 && G.zone === 0) || grain > 0) && o.view === 0 && !o.noCoat) { use([0, -1, 1, 0, 0, 0, 0, 0, 0, 0, env]); scene(); i1("uCoat", 1); f1("uGlare", doc.coat || 0); f1("uGrain", grain); f1("uGrainT", PAPER_KIND[doc.id === "back" ? 1 : 0]); f1("uGrainMM", o.aspect > 0 ? fmtDims().h : 88); if (gk) matte(); f1("uWarm", o.light ? o.light.warm : 0); f1("uLightZ", o.light ? 0.6 * o.light.z : 0.6); f1("uLightSoft", o.light ? (o.light.soft || 0) : 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); /* light is added (alpha 0); the window bands veil the print (alpha > 0) */ gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    }
    if (gl2) { core.fence = () => { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return f; }; core.done = f => { if (!f || core.lost) return true; if (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(f); return true; }; }
    init(); return Object.assign(core, { render, warm, pictures, drop, bytes: () => bytes, texs });
  }

  /* ---- image analysis: height, edges, saturation, subject, cavity, coarse depth ---- */
  function flatten(src, W, H, blurPx) { const [c, x] = cv(W, H); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); if (blurPx > 0) x.filter = `blur(${blurPx}px)`; x.drawImage(src.bmp || src, 0, 0, W, H); x.filter = "none"; return x.getImageData(0, 0, W, H).data; }
  function lumOf(d, n) { const out = new Float32Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) out[i] = (0.299 * d[j] + 0.587 * d[j+1] + 0.114 * d[j+2]) / 255; return out; }
  /* box blur with running sums: the cost does not grow with the radius */
  function boxBlur(a, W, H, R) {
    R = Math.max(1, Math.round(R)); const tmp = new Float32Array(W * H), out = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { const o = y * W; let s = 0, c = 0; for (let x = 0; x <= Math.min(R, W - 1); x++) { s += a[o + x]; c++; } for (let x = 0; x < W; x++) { tmp[o + x] = s / c; const add = x + R + 1, rem = x - R; if (add < W) { s += a[o + add]; c++; } if (rem >= 0) { s -= a[o + rem]; c--; } } }
    /* the vertical pass keeps one running sum per column and walks the rows in memory order: the same result as a walk down each column, several times faster */
    const col = new Float64Array(W); let c = 0; for (let y = 0; y <= Math.min(R, H - 1); y++) { const o = y * W; for (let x = 0; x < W; x++) col[x] += tmp[o + x]; c++; }
    for (let y = 0; y < H; y++) { const o = y * W, k = 1 / c; for (let x = 0; x < W; x++) out[o + x] = col[x] * k; const add = y + R + 1, rem = y - R; if (add < H) { const oa = add * W; for (let x = 0; x < W; x++) col[x] += tmp[oa + x]; c++; } if (rem >= 0) { const or = rem * W; for (let x = 0; x < W; x++) col[x] -= tmp[or + x]; c--; } }
    return out;
  }
  /* a gaussian blur of a one-channel picture, sigma in pixels: a few passes of a three-tap kernel when it is small, three box blurs otherwise.
     It replaces the blur filter of the 2D canvas, which redrew and read back the whole picture for each blur */
  function tap3(a, W, H, e) {
    const n = W * H, t = new Float32Array(n), o = new Float32Array(n), m = 1 - 2 * e;
    for (let y = 0; y < H; y++) { const r = y * W; t[r] = a[r] * (m + e) + a[r + 1] * e; for (let x = 1; x < W - 1; x++) t[r + x] = a[r + x] * m + (a[r + x - 1] + a[r + x + 1]) * e; t[r + W - 1] = a[r + W - 1] * (m + e) + a[r + W - 2] * e; }
    for (let x = 0; x < W; x++) { o[x] = t[x] * (m + e) + t[x + W] * e; o[n - W + x] = t[n - W + x] * (m + e) + t[n - 2 * W + x] * e; }
    for (let y = 1; y < H - 1; y++) { const r = y * W; for (let x = 0; x < W; x++) o[r + x] = t[r + x] * m + (t[r + x - W] + t[r + x + W]) * e; }
    return o;
  }
  function gaussLum(L, W, H, sg) {
    if (!(sg > 0.05) || W < 3 || H < 3) return L; const v = sg * sg;
    if (sg < 1.35) { const k = Math.max(1, Math.ceil(v / 0.6)); let o = L; for (let i = 0; i < k; i++) o = tap3(o, W, H, v / (2 * k)); return o; }
    /* three boxes of radius r have a variance of r(r+1): the radii are chosen so that the sum comes closest to sigma squared */
    let r = Math.max(1, Math.floor((Math.sqrt(1 + 4 * v) - 1) / 2)); const lo = r * (r + 1), hi = (r + 1) * (r + 2), up = Math.max(0, Math.min(3, Math.round((v - lo) * 3 / (hi - lo))));
    let o = L; for (let i = 0; i < 3; i++) o = boxBlur(o, W, H, i < up ? r + 1 : r); return o;
  }
  /* the same blur, one pass per step */
  function* gaussLumG(L, W, H, sg) {
    if (!(sg >= 1.35) || W < 3 || H < 3) return gaussLum(L, W, H, sg); const v = sg * sg;
    let r = Math.max(1, Math.floor((Math.sqrt(1 + 4 * v) - 1) / 2)); const lo = r * (r + 1), hi = (r + 1) * (r + 2), up = Math.max(0, Math.min(3, Math.round((v - lo) * 3 / (hi - lo))));
    let o = L; for (let i = 0; i < 3; i++) { o = boxBlur(o, W, H, i < up ? r + 1 : r); yield 1; } return o;
  }
  /* the guided filter worked out on a picture s times smaller, its two coefficients brought back to full size: the border still snaps to the contours of the
     full-size guide, for a fraction of the work */
  function shrink(a, W, H, s, w, h) { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) { const y0 = y * s, y1 = Math.min(H, y0 + s); for (let x = 0; x < w; x++) { const x0 = x * s, x1 = Math.min(W, x0 + s); let t = 0; for (let yy = y0; yy < y1; yy++) { const r = yy * W; for (let xx = x0; xx < x1; xx++) t += a[r + xx]; } o[y * w + x] = t / ((y1 - y0) * (x1 - x0)); } } return o; }
  function guidedFast(I, p, W, H, r, eps, s) {
    if (s < 2 || W < 256 || r / s < 2) return guided(I, p, W, H, r, eps);
    const w = Math.ceil(W / s), h = Math.ceil(H / s), n = w * h, Il = shrink(I, W, H, s, w, h), pl = shrink(p, W, H, s, w, h), rr = Math.max(1, Math.round(r / s));
    const Ip = new Float32Array(n), II = new Float32Array(n); for (let i = 0; i < n; i++) { Ip[i] = Il[i] * pl[i]; II[i] = Il[i] * Il[i]; }
    const mI = boxBlur(Il, w, h, rr), mp = boxBlur(pl, w, h, rr), mIp = boxBlur(Ip, w, h, rr), mII = boxBlur(II, w, h, rr), a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { const v = mII[i] - mI[i] * mI[i], c = mIp[i] - mI[i] * mp[i]; a[i] = c / (v + eps); b[i] = mp[i] - a[i] * mI[i]; }
    const ma = boxBlur(a, w, h, rr), mb = boxBlur(b, w, h, rr), q = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { const fy = Math.min(h - 1, Math.max(0, (y + 0.5) / s - 0.5)), y0 = Math.min(h - 2 < 0 ? 0 : h - 2, Math.floor(fy)), ty = h > 1 ? fy - y0 : 0, r0 = y0 * w, r1 = (h > 1 ? y0 + 1 : y0) * w, o = y * W;
      for (let x = 0; x < W; x++) { const fx = Math.min(w - 1, Math.max(0, (x + 0.5) / s - 0.5)), x0 = Math.min(w - 2 < 0 ? 0 : w - 2, Math.floor(fx)), tx = w > 1 ? fx - x0 : 0, x1 = w > 1 ? x0 + 1 : x0;
        const A = (ma[r0 + x0] * (1 - tx) + ma[r0 + x1] * tx) * (1 - ty) + (ma[r1 + x0] * (1 - tx) + ma[r1 + x1] * tx) * ty, B = (mb[r0 + x0] * (1 - tx) + mb[r0 + x1] * tx) * (1 - ty) + (mb[r1 + x0] * (1 - tx) + mb[r1 + x1] * tx) * ty;
        q[o + x] = Math.min(1, Math.max(0, A * I[o + x] + B)); } }
    return q;
  }
  /* guided filter: the mask p is smoothed, but its border snaps to the contours of the guide image I */
  function guided(I, p, W, H, r, eps) {
    const n = W * H, Ip = new Float32Array(n), II = new Float32Array(n); for (let i = 0; i < n; i++) { Ip[i] = I[i] * p[i]; II[i] = I[i] * I[i]; }
    const mI = boxBlur(I, W, H, r), mp = boxBlur(p, W, H, r), mIp = boxBlur(Ip, W, H, r), mII = boxBlur(II, W, H, r), a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { const v = mII[i] - mI[i] * mI[i], c = mIp[i] - mI[i] * mp[i]; a[i] = c / (v + eps); b[i] = mp[i] - a[i] * mI[i]; }
    const ma = boxBlur(a, W, H, r), mb = boxBlur(b, W, H, r), q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = Math.min(1, Math.max(0, ma[i] * I[i] + mb[i])); return q;
  }
  function sobel(A, W, H) { const E = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; const gx = -A[i-W-1] - 2*A[i-1] - A[i+W-1] + A[i-W+1] + 2*A[i+1] + A[i+W+1]; const gy = -A[i-W-1] - 2*A[i-W] - A[i-W+1] + A[i+W-1] + 2*A[i+W] + A[i+W+1]; E[i] = Math.sqrt(gx * gx + gy * gy); } return E; }
  /* The image cut along its own contours into closed regions (labels per pixel). Contour pixels and specks join the nearest region. */
  /* The analysis of a picture is a second of work or more on a modest machine. Its long functions are written as sequences of steps (each "yield" ends a step of a few
     hundredths of a second): the app runs them between two frames, so the page never freezes while a picture is prepared. runSync runs all the steps at once, for the
     few places that need the result right away. */
  function runSync(g) { let r = g.next(); while (!r.done) r = g.next(); return r.value; }
  function segChan(px, n, c, w, h) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = px[i * 4 + c] / 255; return boxBlur(a, w, h, 1); }
  function segmentRegions(px, w, h, tol) { return runSync(segmentRegionsG(px, w, h, tol)); }
  function* segmentRegionsG(px, w, h, tol) {
    const n = w * h, ch = [], G = new Float32Array(n); for (let c = 0; c < 3; c++) { ch.push(segChan(px, n, c, w, h)); yield 2; }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; let g = 0; for (const a of ch) { const gx = a[i + 1] - a[i - 1], gy = a[i + w] - a[i - w], m = gx * gx + gy * gy; if (m > g) g = m; } G[i] = Math.sqrt(g); }
    const smp = new Float32Array(Math.ceil(n / 11)); for (let i = 0, k = 0; i < n; i += 11) smp[k++] = G[i]; smp.sort(); const thr = Math.max(0.012, smp[Math.floor(smp.length * 0.97)] * (0.1 + tol * 1.5));
    yield 3; const lab = new Int32Array(n).fill(-1), q = new Int32Array(n); let count = 0;
    for (let s = 0; s < n; s++) { if (lab[s] !== -1 || G[s] > thr) continue; let qh = 0, qt = 0; q[qt++] = s; lab[s] = count; while (qh < qt) { const i = q[qh++], x = i % w; if (x > 0 && lab[i - 1] === -1 && G[i - 1] <= thr) { lab[i - 1] = count; q[qt++] = i - 1; } if (x < w - 1 && lab[i + 1] === -1 && G[i + 1] <= thr) { lab[i + 1] = count; q[qt++] = i + 1; } if (i >= w && lab[i - w] === -1 && G[i - w] <= thr) { lab[i - w] = count; q[qt++] = i - w; } if (i < n - w && lab[i + w] === -1 && G[i + w] <= thr) { lab[i + w] = count; q[qt++] = i + w; } }
      if (qt < 90) { for (let k = 0; k < qt; k++) lab[q[k]] = -2; } else count++; }
    yield 4; let qh = 0, qt = 0; for (let i = 0; i < n; i++) if (lab[i] >= 0) q[qt++] = i;
    while (qh < qt) { const i = q[qh++], x = i % w, L = lab[i]; if (x > 0 && lab[i - 1] < 0) { lab[i - 1] = L; q[qt++] = i - 1; } if (x < w - 1 && lab[i + 1] < 0) { lab[i + 1] = L; q[qt++] = i + 1; } if (i >= w && lab[i - w] < 0) { lab[i - w] = L; q[qt++] = i - w; } if (i < n - w && lab[i + w] < 0) { lab[i + w] = L; q[qt++] = i + w; } }
    return { lab, count };
  }
  /* Subject of an illustration. Two colour models (subject, background) start from where each usually is: the background along the top and the upper sides,
     the subject around the centre. They are re-estimated a few times from their own result. A figure cut by the bottom edge stays a subject. */
  function* subjectSaliencyG(d0, W, H, L) {
    const w = 168, h = Math.max(32, Math.round(w * H / W)), n = w * h, Q = 12, NB = Q * Q * Q; const bin = new Int16Array(n), lum = new Float32Array(n), prior = new Float32Array(n), seedB = new Uint8Array(n), seedF = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0; for (let k = 0; k < 4; k++) { const sx = Math.min(W - 1, Math.floor((x + 0.25 + 0.5 * (k & 1)) * W / w)), sy = Math.min(H - 1, Math.floor((y + 0.25 + 0.5 * (k >> 1)) * H / h)), j = (sy * W + sx) * 4; r += d0[j]; g += d0[j + 1]; b += d0[j + 2]; }
      r /= 1020; g /= 1020; b /= 1020; const i = y * w + x; bin[i] = (Math.min(Q - 1, Math.floor(r * Q)) * Q + Math.min(Q - 1, Math.floor(g * Q))) * Q + Math.min(Q - 1, Math.floor(b * Q)); lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      const u = x / (w - 1), v = y / (h - 1), dx = (u - 0.5) / 0.34, dy = (v - 0.56) / (v > 0.56 ? 0.75 : 0.4); prior[i] = 0.12 + 0.76 * Math.exp(-0.5 * (dx * dx + dy * dy));
      if (v < 0.07 || ((u < 0.06 || u > 0.94) && v < 0.6)) seedB[i] = 1; const ex = (u - 0.5) / 0.19, ey = (v - 0.55) / 0.27; if (ex * ex + ey * ey < 1) seedF[i] = 1;
    }
    yield 5; let prob = new Float32Array(n); for (let i = 0; i < n; i++) prob[i] = seedB[i] ? 0.06 : seedF[i] ? 0.92 : prior[i];
    const Hf = new Float32Array(NB), Hb = new Float32Array(NB), Sf = new Float32Array(NB), Sb = new Float32Array(NB);
    const smooth = (A, O) => { for (let r = 0; r < Q; r++) for (let g = 0; g < Q; g++) for (let b = 0; b < Q; b++) { const i = (r * Q + g) * Q + b; let s = A[i] * 0.4; if (r > 0) s += A[i - Q * Q] * 0.1; if (r < Q - 1) s += A[i + Q * Q] * 0.1; if (g > 0) s += A[i - Q] * 0.1; if (g < Q - 1) s += A[i + Q] * 0.1; if (b > 0) s += A[i - 1] * 0.1; if (b < Q - 1) s += A[i + 1] * 0.1; O[i] = s; } };
    for (let it = 0; it < 5; it++) {
      Hf.fill(0); Hb.fill(0); let tf = 0, tb = 0; for (let i = 0; i < n; i++) { const pf = prob[i]; Hf[bin[i]] += pf; Hb[bin[i]] += 1 - pf; tf += pf; tb += 1 - pf; } smooth(Hf, Sf); smooth(Hb, Sb);
      const next = new Float32Array(n); for (let i = 0; i < n; i++) { const lf = Sf[bin[i]] / Math.max(1, tf), lb = Sb[bin[i]] / Math.max(1, tb); const pc = Math.min(0.97, Math.max(0.03, (lf + 2e-4) / (lf + lb + 4e-4))); const pr = Math.min(0.95, Math.max(0.05, prior[i] * (seedB[i] ? 0.45 : 1))); const lg = 1.25 * Math.log(pc / (1 - pc)) + Math.log(pr / (1 - pr)); next[i] = 1 / (1 + Math.exp(-lg)); }
      prob = guided(lum, boxBlur(next, w, h, 1), w, h, 4, 0.002);
    }
    /* clean up: keep the large pieces and the one at the centre, close the holes */
    yield 6; const fg = new Uint8Array(n); for (let i = 0; i < n; i++) fg[i] = prob[i] > 0.5 ? 1 : 0; const q = new Int32Array(n), seen = new Uint8Array(n);
    const flood = (start, val) => { let qh = 0, qt = 0; q[qt++] = start; seen[start] = 1; let centre = false, border = false; while (qh < qt) { const i = q[qh++], x = i % w, y = (i / w) | 0; if (seedF[i]) centre = true; if (x === 0 || y === 0 || x === w - 1 || y === h - 1) border = true; const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]; for (const t of nb) if (t >= 0 && !seen[t] && fg[t] === val) { seen[t] = 1; q[qt++] = t; } } return [qt, centre, border]; };
    for (let i = 0; i < n; i++) if (fg[i] && !seen[i]) { const [cnt, centre] = flood(i, 1); if (cnt < n * 0.02 && !centre) for (let k = 0; k < cnt; k++) fg[q[k]] = 0; }
    seen.fill(0); for (let i = 0; i < n; i++) if (!fg[i] && !seen[i]) { const [cnt, , border] = flood(i, 0); if (!border && cnt < n * 0.05) for (let k = 0; k < cnt; k++) fg[q[k]] = 1; }
    let cover = 0; for (let i = 0; i < n; i++) cover += fg[i]; if (cover < n * 0.04 || cover > n * 0.96) return null;
    /* back to full size, then the border is snapped to the contours of the image */
    const soft = boxBlur(Float32Array.from(fg), w, h, 1), up = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { const fy = Math.min(h - 1.001, Math.max(0, (y + 0.5) * h / H - 0.5)), y0 = Math.floor(fy), ty = fy - y0; for (let x = 0; x < W; x++) { const fx = Math.min(w - 1.001, Math.max(0, (x + 0.5) * w / W - 0.5)), x0 = Math.floor(fx), tx = fx - x0, i = y0 * w + x0; up[y * W + x] = (soft[i] * (1 - tx) + soft[i + 1] * tx) * (1 - ty) + (soft[i + w] * (1 - tx) + soft[i + w + 1] * tx) * ty; } }
    yield 7; const N = W * H, g = guidedFast(L, up, W, H, Math.max(5, Math.round(W / 64)), 0.0009, W >= 900 ? 4 : W >= 600 ? 3 : 2), matte = new Uint8Array(N); for (let i = 0; i < N; i++) matte[i] = g[i] > 0.5 ? 1 : 0; yield 8;
    /* Detail. The rough silhouette above only says where the subject is. Its outline comes from the image itself: each closed region goes wholly to the subject
       or to the background, so strands of hair, fingers and folds keep their true edge. A large region the silhouette cuts in two keeps the rough outline. */
    const R = yield* segmentRegionsG(d0, W, H, 0.12), cnt = R.count, sum = new Float32Array(cnt), area = new Float32Array(cnt), edge = new Float32Array(cnt);
    for (let i = 0; i < N; i++) { const l = R.lab[i]; if (l < 0) continue; sum[l] += up[i]; area[l]++; }
    for (let x = 0; x < W; x++) { const l = R.lab[x]; if (l >= 0) edge[l]++; } for (let y = 0; y < H * 0.7; y++) { const a = R.lab[y * W], b = R.lab[y * W + W - 1]; if (a >= 0) edge[a]++; if (b >= 0) edge[b]++; }
    const on = new Uint8Array(cnt), mixed = new Uint8Array(cnt);
    for (let k = 0; k < cnt; k++) { const m = sum[k] / Math.max(1, area[k]), touch = Math.min(1, edge[k] / (2.2 * Math.sqrt(area[k]) + 1)); on[k] = m - 0.3 * touch > 0.5 ? 1 : 0; if (area[k] > N * 0.03 && m > 0.3 && m < 0.7) mixed[k] = 1; }
    const sbj = new Uint8Array(N); for (let i = 0; i < N; i++) { const l = R.lab[i]; sbj[i] = (l < 0 || mixed[l]) ? matte[i] : on[l]; }
    /* enclosed gaps are closed, stray specks removed */
    yield 9; const q2 = new Int32Array(N), seen2 = new Uint8Array(N);
    for (let s = 0; s < N; s++) { if (seen2[s]) continue; const v = sbj[s]; let qh = 0, qt = 0, border = false; q2[qt++] = s; seen2[s] = 1;
      while (qh < qt) { const i = q2[qh++], x = i % W; if (x === 0 || x === W - 1 || i < W || i >= N - W) border = true; if (x > 0 && !seen2[i - 1] && sbj[i - 1] === v) { seen2[i - 1] = 1; q2[qt++] = i - 1; } if (x < W - 1 && !seen2[i + 1] && sbj[i + 1] === v) { seen2[i + 1] = 1; q2[qt++] = i + 1; } if (i >= W && !seen2[i - W] && sbj[i - W] === v) { seen2[i - W] = 1; q2[qt++] = i - W; } if (i < N - W && !seen2[i + W] && sbj[i + W] === v) { seen2[i + W] = 1; q2[qt++] = i + W; } }
      if (v === 0 && !border && qt < N * 0.012) { for (let k = 0; k < qt; k++) sbj[q2[k]] = 1; } else if (v === 1 && qt < N * 0.0012) { for (let k = 0; k < qt; k++) sbj[q2[k]] = 0; } }
    yield 10; return boxBlur(Float32Array.from(sbj), W, H, 1);
  }
  function subjectFromColor(d0, W, H, L) {
    const n = W * H; const bw = Math.max(2, Math.round(W * 0.03)), bh = Math.max(2, Math.round(H * 0.03));
    const bins = new Map();
    const addPx = i => { const j = i * 4; const k = ((d0[j] >> 4) << 8) | ((d0[j+1] >> 4) << 4) | (d0[j+2] >> 4); let b = bins.get(k); if (!b) { b = [0, 0, 0, 0]; bins.set(k, b); } b[0]++; b[1] += d0[j]; b[2] += d0[j+1]; b[3] += d0[j+2]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y < bh || y >= H - bh || x < bw || x >= W - bw) addPx(y * W + x);
    const total = [...bins.values()].reduce((s, b) => s + b[0], 0);
    const cents = [...bins.values()].filter(b => b[0] > total * 0.004).sort((a, b) => b[0] - a[0]).slice(0, 10).map(b => [b[1] / b[0] / 255, b[2] / b[0] / 255, b[3] / b[0] / 255]);
    if (!cents.length) cents.push([0, 0, 0]);
    const dist = new Float32Array(n);
    for (let i = 0; i < n; i++) { const j = i * 4; const r = d0[j] / 255, g = d0[j+1] / 255, b = d0[j+2] / 255; let md = 9; for (const c of cents) { const dd = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2; if (dd < md) md = dd; } dist[i] = Math.sqrt(md) / 1.732; }
    const thr = 0.14; const bg = new Uint8Array(n); const q = new Int32Array(n); let qh = 0, qt = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (y === 0 || y === H - 1 || x === 0 || x === W - 1) { const i = y * W + x; if (dist[i] < thr && !bg[i]) { bg[i] = 1; q[qt++] = i; } } }
    while (qh < qt) { const i = q[qh++]; const x = i % W; const nb = [i - 1, i + 1, i - W, i + W]; for (let k = 0; k < 4; k++) { const t = nb[k]; if (t < 0 || t >= n) continue; if ((k === 0 && x === 0) || (k === 1 && x === W - 1)) continue; if (!bg[t] && dist[t] < thr) { bg[t] = 1; q[qt++] = t; } } }
    const seen = new Uint8Array(n);
    for (let s = 0; s < n; s++) { if (bg[s] || seen[s] || dist[s] >= thr) continue; let h2 = 0, t2 = 0; q[t2++] = s; seen[s] = 1; while (h2 < t2) { const i = q[h2++]; const x = i % W; const nb = [i - 1, i + 1, i - W, i + W]; for (let k = 0; k < 4; k++) { const t = nb[k]; if (t < 0 || t >= n) continue; if ((k === 0 && x === 0) || (k === 1 && x === W - 1)) continue; if (!seen[t] && dist[t] < thr) { seen[t] = 1; q[t2++] = t; } } }
      if (t2 > n * 0.12) for (let k = 0; k < t2; k++) bg[q[k]] = 1; }
    /* specks of foreground lost in the background are dropped */
    const seenF = new Uint8Array(n);
    for (let s = 0; s < n; s++) { if (bg[s] || seenF[s]) continue; let h3 = 0, t3 = 0; q[t3++] = s; seenF[s] = 1; while (h3 < t3) { const i = q[h3++]; const x = i % W; const nb = [i - 1, i + 1, i - W, i + W]; for (let k = 0; k < 4; k++) { const t = nb[k]; if (t < 0 || t >= n) continue; if ((k === 0 && x === 0) || (k === 1 && x === W - 1)) continue; if (!seenF[t] && !bg[t]) { seenF[t] = 1; q[t3++] = t; } } }
      if (t3 < n * 0.0015) for (let k = 0; k < t3; k++) bg[q[k]] = 1; }
    const subj = new Float32Array(n); let fg = 0; for (let i = 0; i < n; i++) { subj[i] = bg[i] ? 0 : 1; fg += subj[i]; }
    if (fg < n * 0.01 || fg > n * 0.99 || !L) return boxBlur(subj, W, H, 3);
    const g = guidedFast(L, subj, W, H, Math.max(4, Math.round(W / 96)), 0.0012, W >= 900 ? 4 : W >= 600 ? 3 : 2), out = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = Math.min(1, Math.max(0, (g[i] - 0.2) / 0.6)); out[i] = t * t * (3 - 2 * t); } return out;
  }
  /* a subject corrected by hand replaces the detection: white is the subject */
  function subjOf(im, W, H) { const [c, x] = cv(W, H); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.drawImage(im.bmp || im, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, o = new Float32Array(W * H); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255; return boxBlur(o, W, H, 1); }
  /* What an analysis keeps for the shader: two card-sized pictures. Their heavy part (contours, subject, wide blurs, about nine tenths of the work) depends on the picture only;
     the blur chosen by the finish changes one channel. The heavy part is kept for the last few pictures: cards that share an illustration, and a card whose finish changes,
     only redo the light part. */
  const baseKeep = new Map();
  /* the size at which a picture is analysed. lite: the example cards, shown small. A quarter of the pixels, a quarter of the work */
  function anSize(src, lite) { const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height, W = lite ? 512 : sw >= 900 ? 1024 : 768; return [W, Math.max(48, Math.min(2048, Math.round(W * sh / sw))), W / (sw >= 900 ? 1024 : 768)]; }
  function* analyzeBaseG(src, subjImg, lite) {
    const [W, H, bk] = anSize(src, lite);
    const [c0, x0] = cv(W, H); x0.drawImage(src.bmp || src, 0, 0, W, H); const d0 = x0.getImageData(0, 0, W, H).data;
    const n = W * H, A = new Float32Array(n), S = new Float32Array(n); let hasAlpha = false;
    for (let i = 0; i < n; i++) { const j = i * 4; A[i] = d0[j+3] / 255; if (A[i] < 0.98) hasAlpha = true; const mx = Math.max(d0[j], d0[j+1], d0[j+2]), mn = Math.min(d0[j], d0[j+1], d0[j+2]); S[i] = mx < 6 ? 0 : (mx - mn) / mx * A[i]; }
    /* the first step hands over what is known at once (size, pixels, transparency): enough to show the picture while the rest is worked out */
    yield { w: W, h: H, data: d0, hasAlpha };
    const dF = hasAlpha ? flatten(src, W, H, 0) : d0, L0 = lumOf(dF, n);
    yield 11; const Ls = gaussLum(L0, W, H, 0.8 * bk); yield 12; const Lm = yield* gaussLumG(L0, W, H, 4 * bk), Lc = yield* gaussLumG(L0, W, H, 12 * bk);
    /* contours: fine and broad gradients together, scaled on the 99th percentile (one stray pixel no longer flattens the rest), noise floor removed */
    const E1 = sobel(Ls, W, H); yield 13; const E2 = sobel(Lm, W, H), E0 = new Float32Array(n); for (let i = 0; i < n; i++) E0[i] = Math.max(E1[i], 0.7 * E2[i]); yield 14;
    const smp = new Float32Array(Math.ceil(n / 7)); for (let i = 0, k = 0; i < n; i += 7) smp[k++] = E0[i]; smp.sort(); const p99 = Math.max(1e-4, smp[Math.floor(smp.length * 0.992)]);
    for (let i = 0; i < n; i++) E0[i] = Math.min(1, Math.max(0, (E0[i] - 0.05 * p99) / (0.9 * p99))); const E = boxBlur(E0, W, H, 1);
    yield 15; const subj = subjImg ? subjOf(subjImg, W, H) : hasAlpha ? boxBlur(A, W, H, 1) : ((yield* subjectSaliencyG(dF, W, H, Ls)) || subjectFromColor(dF, W, H, Ls)); yield 16;
    /* relief: the blurred luminance, slightly lifted where the subject stands, so its outline gets a soft bevel */
    const sculpt = boxBlur(subj, W, H, Math.max(3, Math.round(W / 60))); const norm = 1; yield 17;
    const Eb = new Uint8Array(n), Lsb = new Uint8Array(n); for (let i = 0; i < n; i++) { Eb[i] = Math.round(Math.min(1, E[i] * norm) * 255); Lsb[i] = Math.round(Ls[i] * 255); }
    yield 18; const [c2, x2] = cv(W, H); const out2 = x2.createImageData(W, H); const o2 = out2.data;
    for (let i = 0; i < n; i++) { const j = i * 4; o2[j] = Math.round(subj[i] * 255); o2[j+1] = Math.round(Lc[i] * 255); o2[j+2] = Math.round(Math.max(0, Math.min(1, (Lm[i] - Ls[i] - 0.015) * 3.3)) * 255); o2[j+3] = 255; }
    x2.putImageData(out2, 0, 0);
    return { W, H, n, d0, hasAlpha, sculpt, Eb, Lsb, canvas2: c2, subjImg, bk, L0: hasAlpha ? L0 : null };
  }
  const baseLite = new Map();
  /* true when the heavy part is already known for this picture: what is left is one blur */
  function analyzeLight(src, subjImg, lite) { const B = (lite ? baseLite : baseKeep).get(src); return !!B && B.subjImg === subjImg; }
  function analyze(src, blurPx, subjImg, lite) { return runSync(analyzeG(src, blurPx, subjImg, lite)); }
  function* analyzeG(src, blurPx, subjImg, lite) {
    const keep = lite ? baseLite : baseKeep; let B = keep.get(src); if (B && B.subjImg !== subjImg) B = null;
    if (B) { keep.delete(src); keep.set(src, B); } else { B = yield* analyzeBaseG(src, subjImg, lite); keep.set(src, B); if (keep.size > (lite ? 16 : 6)) keep.delete(keep.keys().next().value); yield 19; }
    const { W, H, n, sculpt, Eb, Lsb } = B, Lb = gaussLum(B.L0 || lumOf(B.d0, n), W, H, blurPx * B.bk);
    const [c, x] = cv(W, H); const out = x.createImageData(W, H); const o = out.data;
    for (let i = 0; i < n; i++) { const j = i * 4; o[j] = Math.round(Math.min(1, Lb[i] * 0.86 + sculpt[i] * 0.14) * 255); o[j+1] = Eb[i]; o[j+2] = Lsb[i]; o[j+3] = 255; }
    x.putImageData(out, 0, 0);
    return { canvas: c, canvas2: B.canvas2, w: W, h: H, data: B.d0, hasAlpha: B.hasAlpha };
  }

  /* ---- procedural layer sources (card-sized canvases with alpha) ---- */
  const DOC_W = 1000;
  function textCanvas(t, ca) {
    const W = DOC_W, H = Math.round(W / ca), [c, x] = cv(W, H); const size = H * t.size / 100;
    x.font = `${t.weight} ${size}px "${t.font}", "Manrope", sans-serif`; x.textAlign = t.align; x.textBaseline = "middle"; x.lineJoin = "round";
    if ("letterSpacing" in x) x.letterSpacing = (t.spacing * size / 100) + "px";
    const txt = t.upper ? t.text.toUpperCase() : t.text; const lines = txt.split("\n"); const lh = size * 1.15;
    const x0 = t.align === "left" ? W * 0.07 : t.align === "right" ? W * 0.93 : W / 2;
    lines.forEach((ln, i) => {
      const y = H / 2 + (i - (lines.length - 1) / 2) * lh;
      if (t.shadow) { x.shadowColor = "rgba(0,0,0,.65)"; x.shadowBlur = size * 0.2; x.shadowOffsetY = size * 0.06; }
      if (t.strokeW > 0) { x.lineWidth = t.strokeW * size / 40; x.strokeStyle = t.stroke; x.strokeText(ln, x0, y); }
      x.shadowBlur = 0; x.shadowOffsetY = 0; x.fillStyle = t.color; x.fillText(ln, x0, y);
    });
    return c;
  }
  function frameCanvas(f, ca) {
    const W = DOC_W, H = Math.round(W / ca), [c, x] = cv(W, H); const bw = W * f.width / 100; const col = f.color; const panel = hexA(f.panel, f.panelA);
    const corner = W * 0.045;
    const ins = W * (f.inset || 0) / 100;
    const stroke = (inset, w) => { if (w <= 0.01) return; if (inset === 0) { const r = Math.max(1, corner - w / 2), X = w, Y = w, ww = W - 2 * w, hh = H - 2 * w; x.fillStyle = col; x.beginPath(); x.rect(0, 0, W, H); x.moveTo(X + r, Y); x.arcTo(X + ww, Y, X + ww, Y + hh, r); x.arcTo(X + ww, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + ww, Y, r); x.closePath(); x.fill("evenodd"); return; } x.lineWidth = w; x.strokeStyle = col; rr(x, inset + w / 2, inset + w / 2, W - inset * 2 - w, H - inset * 2 - w, Math.max(2, corner - inset)); x.stroke(); };
    if (f.style === "thin") stroke(ins, bw);
    else if (f.style === "double") { stroke(ins, bw * 0.6); stroke(ins + bw * 1.4, bw * 0.3); }
    else if (f.style === "classic") {
      const pm = ins + bw * 1.6; if (!f.noEdge) stroke(ins, bw);
      x.fillStyle = panel; rr(x, pm, pm, W - pm * 2, H * 0.085, corner * 0.5); x.fill();
      rr(x, pm, H * 0.64, W - pm * 2, H * 0.3, corner * 0.5); x.fill();
      x.lineWidth = Math.max(2, bw * 0.25); x.strokeStyle = col; rr(x, pm, pm, W - pm * 2, H * 0.085, corner * 0.5); x.stroke(); rr(x, pm, H * 0.64, W - pm * 2, H * 0.3, corner * 0.5); x.stroke();
    } else if (f.style === "fullart") {
      const g = x.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, hexA(f.panel, 0)); g.addColorStop(0.45, hexA(f.panel, f.panelA)); g.addColorStop(1, hexA(f.panel, Math.min(1, f.panelA + 0.2)));
      x.fillStyle = g; x.fillRect(0, H * 0.6, W, H * 0.4); if (!f.noEdge) stroke(ins, bw * 0.7);
      x.fillStyle = col; x.fillRect(ins + bw * 2, H * 0.72, W - ins * 2 - bw * 4, Math.max(2, bw * 0.18));
    } else if (f.style === "ornate") {
      const q = ins + bw * 1.3; stroke(ins, bw * 0.7); stroke(q, bw * 0.25);
      x.fillStyle = col; const s = W * 0.06;
      for (const [cx, cy] of [[q, q], [W - q, q], [q, H - q], [W - q, H - q]]) { x.beginPath(); x.moveTo(cx, cy - s); x.lineTo(cx + s, cy); x.lineTo(cx, cy + s); x.lineTo(cx - s, cy); x.closePath(); x.fill(); x.fillStyle = "rgba(0,0,0,0.35)"; x.beginPath(); x.arc(cx, cy, s * 0.3, 0, Math.PI * 2); x.fill(); x.fillStyle = col; }
      x.fillRect(W * 0.3, q - bw * 0.15, W * 0.4, bw * 0.3); x.fillRect(W * 0.3, H - q - bw * 0.15, W * 0.4, bw * 0.3);
    } else if (f.style === "window") {
      stroke(0, bw);
      const ax = W * 0.08, ay = H * 0.1, aw = W * 0.84, ah = H * 0.37;
      x.fillStyle = panel; x.fillRect(bw, bw, W - bw * 2, H - bw * 2);
      x.clearRect(ax, ay, aw, ah);
      x.lineWidth = Math.max(2, bw * 0.4); x.strokeStyle = col; x.strokeRect(ax, ay, aw, ah);
      x.fillStyle = hexA(f.panel, Math.min(1, f.panelA + 0.15)); rr(x, ax, H * 0.52, aw, H * 0.3, corner * 0.4); x.fill(); x.strokeStyle = col; x.lineWidth = Math.max(2, bw * 0.25); rr(x, ax, H * 0.52, aw, H * 0.3, corner * 0.4); x.stroke();
    }
    return c;
  }
  function bgCanvas(b, ca) {
    const W = DOC_W, H = Math.round(W / ca), [c, x] = cv(W, H);
    if (b.type === "solid") { x.fillStyle = b.c1; x.fillRect(0, 0, W, H); }
    else if (b.type === "radial") { const g = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    else if (b.type === "rays") { x.fillStyle = b.c2; x.fillRect(0, 0, W, H); x.fillStyle = b.c1; const n = 24; for (let i = 0; i < n; i += 2) { const a0 = i / n * Math.PI * 2 + b.angle * Math.PI / 180, a1 = (i + 1) / n * Math.PI * 2 + b.angle * Math.PI / 180; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + Math.cos(a0) * W * 2, H / 2 + Math.sin(a0) * W * 2); x.lineTo(W / 2 + Math.cos(a1) * W * 2, H / 2 + Math.sin(a1) * W * 2); x.closePath(); x.fill(); } }
    else { const a = b.angle * Math.PI / 180; const r = Math.max(W, H) * 0.6; const g = x.createLinearGradient(W / 2 - Math.cos(a) * r, H / 2 - Math.sin(a) * r, W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    return c;
  }
  function badgeCanvas(b, ca) {
    const W = DOC_W, H = Math.round(W / ca), [c, x] = cv(W, H); const s = W * 0.16; const cx = W / 2, cy = H / 2;
    x.fillStyle = b.color; x.strokeStyle = "rgba(0,0,0,0.35)"; x.lineWidth = s * 0.06; x.beginPath();
    if (b.shape === "circle") x.arc(cx, cy, s, 0, Math.PI * 2);
    else if (b.shape === "hex") { for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } x.closePath(); }
    else if (b.shape === "star") { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? s * 0.48 : s; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); }
    else if (b.shape === "diamond") { x.moveTo(cx, cy - s); x.lineTo(cx + s * 0.8, cy); x.lineTo(cx, cy + s); x.lineTo(cx - s * 0.8, cy); x.closePath(); }
    else if (b.shape === "shield") { x.moveTo(cx - s, cy - s * 0.8); x.lineTo(cx + s, cy - s * 0.8); x.lineTo(cx + s, cy + s * 0.2); x.quadraticCurveTo(cx + s, cy + s * 0.9, cx, cy + s * 1.1); x.quadraticCurveTo(cx - s, cy + s * 0.9, cx - s, cy + s * 0.2); x.closePath(); }
    else { rr(x, cx - s * 1.4, cy - s * 0.55, s * 2.8, s * 1.1, s * 0.55); }
    x.fill(); x.stroke();
    x.fillStyle = b.textColor; x.font = `800 ${s * 0.85}px "Unbounded", "Arial Black", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(b.text, cx, cy + s * 0.04);
    return c;
  }
  /* the back of the card, drawn in two colours. o: size of the pattern, border, emblem and second line; without it, the drawing of always */
  function backCanvas(style, c1, c2, text, ca, o = {}) {
    const Z = Math.max(0.5, Math.min(2, (o.scale || 100) / 100)), fr = o.frame || "single", em = o.emblem || "star", sub = o.sub === undefined ? "TRADING CARD" : o.sub; let sd = 7; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; /* the same dots at every drawing: a back does not change on its own */
    const W = DOC_W, H = Math.round(W / ca), [c, x] = cv(W, H); const cx = W / 2, cy = H / 2;
    /* the official back is a picture: it fills the card, centred; until it is decoded the card shows its dark ground */
    if (style === "official") { x.fillStyle = "#0e0f13"; x.fillRect(0, 0, W, H); const im = backCanvas.img; if (im) { const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; x.imageSmoothingQuality = "high"; x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); } return c; }
    x.fillStyle = c1; x.fillRect(0, 0, W, H);
    const edge = W * 0.045; x.strokeStyle = c2; if (fr !== "none") { x.lineWidth = W * (fr === "bold" ? 0.03 : 0.012); rr(x, edge, edge, W - edge * 2, H - edge * 2, W * 0.03); x.stroke(); if (fr === "double") { x.lineWidth = W * 0.004; const e2 = edge * 0.55; rr(x, e2, e2, W - e2 * 2, H - e2 * 2, W * 0.036); x.stroke(); } }
    x.save(); if (fr !== "none") { rr(x, edge * 1.6, edge * 1.6, W - edge * 3.2, H - edge * 3.2, W * 0.02); x.clip(); }
    if (style === "geo") { x.strokeStyle = hexA(c2, 0.35); x.lineWidth = 2; for (let i = -H; i < W + H; i += W * 0.08 * Z) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); } }
    else if (style === "cosmos") { for (let i = 0; i < 500; i++) { x.fillStyle = hexA(c2, rn() * 0.8 + 0.1); x.beginPath(); x.arc(rn() * W, rn() * H, (rn() * 2.5 + 0.5) * Z, 0, Math.PI * 2); x.fill(); } for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, W * (0.2 + i * 0.1)); g.addColorStop(0, hexA(c2, 0)); g.addColorStop(0.9, hexA(c2, 0.12)); g.addColorStop(1, hexA(c2, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); } }
    else if (style === "classic") { x.strokeStyle = hexA(c2, 0.6); x.lineWidth = W * 0.006; for (let r = W * 0.12; r < W * 0.75; r += W * 0.06 * Z) { x.beginPath(); x.ellipse(cx, cy, r, r * 1.3, 0, 0, Math.PI * 2); x.stroke(); } x.fillStyle = hexA(c2, 0.12); for (let i = 0; i < 4; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(0, -H * 0.42); x.lineTo(W * 0.08, -H * 0.25); x.lineTo(0, -H * 0.1); x.lineTo(-W * 0.08, -H * 0.25); x.closePath(); x.fill(); x.restore(); } }
    else if (style === "waves") { x.strokeStyle = hexA(c2, 0.45); x.lineWidth = W * 0.008; for (let y = -W * 0.1; y < H + W * 0.1; y += W * 0.05 * Z) { x.beginPath(); for (let px = 0; px <= W; px += 10) x.lineTo(px, y + Math.sin(px / W * Math.PI * 4 / Z) * W * 0.03 * Z); x.stroke(); } }
    else if (style === "hex") { const R = W * 0.055 * Z, Hh = Math.sqrt(3) * R; x.strokeStyle = hexA(c2, 0.5); x.lineWidth = W * 0.006; for (let row = -1; row < H / Hh + 2; row++) for (let col = -1; col < W / (1.5 * R) + 2; col++) { const hx = col * 1.5 * R, hy = row * Hh + (col % 2 ? Hh / 2 : 0); x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k; x.lineTo(hx + R * 0.88 * Math.cos(a), hy + R * 0.88 * Math.sin(a)); } x.closePath(); x.stroke(); } }
    else if (style === "sun") { x.fillStyle = hexA(c2, 0.18); const n = 2 * Math.max(6, Math.round(18 / Z)); for (let i = 0; i < n; i += 2) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a0) * W * 2, cy + Math.sin(a0) * W * 2); x.lineTo(cx + Math.cos(a1) * W * 2, cy + Math.sin(a1) * W * 2); x.closePath(); x.fill(); } }
    else if (style === "shield") { x.fillStyle = hexA(c2, 0.14); x.beginPath(); x.moveTo(cx - W * 0.32, cy - H * 0.28); x.lineTo(cx + W * 0.32, cy - H * 0.28); x.lineTo(cx + W * 0.32, cy + H * 0.05); x.quadraticCurveTo(cx + W * 0.32, cy + H * 0.28, cx, cy + H * 0.36); x.quadraticCurveTo(cx - W * 0.32, cy + H * 0.28, cx - W * 0.32, cy + H * 0.05); x.closePath(); x.fill(); x.strokeStyle = c2; x.lineWidth = W * 0.01; x.stroke(); }
    else if (style === "deco") { const s = W * 0.17 * Z; x.lineWidth = W * 0.006; for (let row = 0, y = -s; y < H + s * 2; y += s * 0.5, row++) for (let q = -1; q < W / s + 2; q++) { const px = (q + (row % 2 ? 0.5 : 0)) * s; for (let r = 4; r > 0; r--) { x.beginPath(); x.arc(px, y, s * 0.125 * r, Math.PI, 0); x.closePath(); x.fillStyle = c1; x.fill(); x.fillStyle = hexA(c2, r % 2 ? 0.2 : 0.06); x.fill(); x.strokeStyle = hexA(c2, 0.5); x.stroke(); } } }
    else if (style === "checks") { const s = W * 0.075 * Z, ox = cx - Math.ceil(cx / s) * s, oy = cy - Math.ceil(cy / s) * s; x.fillStyle = hexA(c2, 0.2); for (let a = 0; ox + a * s < W; a++) for (let b = 0; oy + b * s < H; b++) if ((a + b) % 2) x.fillRect(ox + a * s, oy + b * s, s, s); }
    else if (style === "scales") { const s = W * 0.1 * Z; x.lineWidth = W * 0.006; for (let row = 0, y = -s; y < H + s; y += s * 0.5, row++) for (let q = -1; q < W / s + 2; q++) { const px = (q + (row % 2 ? 0.5 : 0)) * s, gr = x.createRadialGradient(px, y, 0, px, y, s * 0.55); gr.addColorStop(0, hexA(c2, 0.05)); gr.addColorStop(1, hexA(c2, 0.3)); x.beginPath(); x.arc(px, y, s * 0.55, Math.PI, 0); x.closePath(); x.fillStyle = c1; x.fill(); x.fillStyle = gr; x.fill(); x.strokeStyle = hexA(c2, 0.5); x.beginPath(); x.arc(px, y, s * 0.55, Math.PI, 0); x.stroke(); } }
    else if (style === "diamond") { const s = W * 0.12 * Z, h2 = s * 1.45, ox = cx - Math.ceil(cx / s + 1) * s, oy = cy - Math.ceil(cy / h2 + 1) * h2; for (let row = 0; oy + row * h2 / 2 < H + h2; row++) for (let q = 0; ox + q * s < W + s; q++) { const px = ox + (q + (row % 2 ? 0.5 : 0)) * s, py = oy + row * h2 / 2, d = k => { x.beginPath(); x.moveTo(px, py - h2 / 2 * k); x.lineTo(px + s / 2 * k, py); x.lineTo(px, py + h2 / 2 * k); x.lineTo(px - s / 2 * k, py); x.closePath(); }; d(0.94); x.strokeStyle = hexA(c2, 0.45); x.lineWidth = W * 0.005; x.stroke(); d(0.5); x.fillStyle = hexA(c2, 0.22); x.fill(); } }
    else if (style === "mandala") { x.strokeStyle = hexA(c2, 0.55); x.lineWidth = W * 0.005; for (let ring = 1; ring * W * 0.13 * Z < H * 0.62; ring++) { const n = 8 + ring * 4, r0 = ring * W * 0.13 * Z, len = W * 0.13 * Z, wd = Math.PI * r0 / n; for (let k = 0; k < n; k++) { x.save(); x.translate(cx, cy); x.rotate((k + (ring % 2) * 0.5) / n * Math.PI * 2); x.beginPath(); x.moveTo(0, -r0); x.bezierCurveTo(wd, -r0 - len * 0.3, wd * 0.7, -r0 - len * 0.8, 0, -r0 - len * 1.02); x.bezierCurveTo(-wd * 0.7, -r0 - len * 0.8, -wd, -r0 - len * 0.3, 0, -r0); x.closePath(); x.fillStyle = hexA(c2, ring % 2 ? 0.14 : 0.05); x.fill(); x.stroke(); x.restore(); } x.beginPath(); x.arc(cx, cy, r0, 0, Math.PI * 2); x.stroke(); } }
    else if (style === "circuit") { const s = W * 0.05 * Z; x.strokeStyle = hexA(c2, 0.5); x.fillStyle = hexA(c2, 0.75); x.lineWidth = W * 0.005; for (let k = 0; k < 90 / (Z * Z) + 14; k++) { let px = Math.round(rn() * W / s) * s, py = Math.round(rn() * H / s) * s, dir = Math.floor(rn() * 8); const p0 = [px, py]; x.beginPath(); x.moveTo(px, py); for (let q = 0; q < 3; q++) { const l = (1 + Math.floor(rn() * 4)) * s; px += Math.round(Math.cos(dir * Math.PI / 4)) * l; py += Math.round(Math.sin(dir * Math.PI / 4)) * l; x.lineTo(px, py); dir = (dir + (rn() < 0.5 ? 1 : 7)) % 8; } x.stroke(); for (const [ax, ay] of [p0, [px, py]]) { x.beginPath(); x.arc(ax, ay, s * 0.15, 0, Math.PI * 2); x.fill(); } } }
    else if (style === "rays") { for (let k = 0; k < 64 / Z; k++) { const a = rn() * Math.PI * 2, r0 = W * (0.2 + 0.14 * rn()), r1 = r0 + W * (0.12 + 0.6 * rn()), wd = 0.006 + 0.016 * rn() * Z; x.fillStyle = hexA(c2, 0.12 + 0.35 * rn()); x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a - wd) * (r0 + (r1 - r0) * 0.3), cy + Math.sin(a - wd) * (r0 + (r1 - r0) * 0.3)); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.lineTo(cx + Math.cos(a + wd) * (r0 + (r1 - r0) * 0.3), cy + Math.sin(a + wd) * (r0 + (r1 - r0) * 0.3)); x.closePath(); x.fill(); } }
    else if (style === "dots") { const s = W * 0.05 * Z, far = Math.hypot(cx, cy); for (let row = 0, y = cy % s; y < H + s; y += s * 0.866, row++) for (let px = (cx % s) - s + (row % 2 ? s / 2 : 0); px < W + s; px += s) { const k = Math.hypot(px - cx, y - cy) / far; x.fillStyle = hexA(c2, 0.55); x.beginPath(); x.arc(px, y, s * (0.1 + 0.3 * k), 0, Math.PI * 2); x.fill(); } }
    x.restore();
    const g = x.createRadialGradient(cx, cy, W * 0.05, cx, cy, W * 0.42); g.addColorStop(0, hexA(c2, style === "minimal" ? 0 : 0.35)); g.addColorStop(1, hexA(c2, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (em !== "none") { x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, W * 0.16, 0, Math.PI * 2); x.fill(); x.fillStyle = c1; x.beginPath(); x.arc(cx, cy, W * 0.135, 0, Math.PI * 2); x.fill(); x.fillStyle = c2; const poly = l => { x.beginPath(); for (const [a, b] of l) x.lineTo(cx + a * W, cy + b * W); x.closePath(); x.fill(); };
      if (em === "moon") { x.beginPath(); x.arc(cx, cy, W * 0.095, Math.PI * 0.32, Math.PI * 1.88); x.arc(cx + W * 0.034, cy - W * 0.022, W * 0.076, Math.PI * 1.78, Math.PI * 0.42, true); x.closePath(); x.fill(); }
      else if (em === "gem") { poly([[-0.05, -0.07], [0.05, -0.07], [0.092, -0.02], [0, 0.092], [-0.092, -0.02]]); x.strokeStyle = c1; x.lineWidth = W * 0.006; x.beginPath(); for (const l of [[[-0.092, -0.02], [0.092, -0.02]], [[-0.05, -0.07], [-0.032, -0.02], [0, 0.092], [0.032, -0.02], [0.05, -0.07]], [[-0.032, -0.02], [0, -0.07], [0.032, -0.02]]]) l.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](cx + a * W, cy + b * W)); x.stroke(); }
      else if (em === "flame") { const P = (a, b) => [cx + a * W, cy + b * W]; x.beginPath(); x.moveTo(...P(0.012, -0.108)); x.bezierCurveTo(...P(0.03, -0.05), ...P(0.082, -0.03), ...P(0.07, 0.035)); x.bezierCurveTo(...P(0.06, 0.09), ...P(-0.06, 0.09), ...P(-0.07, 0.03)); x.bezierCurveTo(...P(-0.076, -0.012), ...P(-0.042, -0.03), ...P(-0.036, -0.056)); x.bezierCurveTo(...P(-0.02, -0.04), ...P(-0.014, -0.03), ...P(-0.012, -0.018)); x.bezierCurveTo(...P(0.012, -0.045), ...P(0.018, -0.075), ...P(0.012, -0.108)); x.fill(); x.fillStyle = c1; x.beginPath(); x.moveTo(...P(0.006, 0.0)); x.bezierCurveTo(...P(0.034, 0.03), ...P(0.03, 0.068), ...P(0, 0.068)); x.bezierCurveTo(...P(-0.034, 0.068), ...P(-0.03, 0.03), ...P(0.006, 0.0)); x.fill(); }
      else if (em === "bolt") poly([[0.026, -0.105], [-0.062, 0.018], [-0.008, 0.018], [-0.026, 0.105], [0.062, -0.022], [0.008, -0.022]]);
      else if (em === "crown") { poly([[-0.088, -0.045], [-0.045, 0.0], [0, -0.075], [0.045, 0.0], [0.088, -0.045], [0.068, 0.045], [-0.068, 0.045]]); x.fillRect(cx - W * 0.068, cy + W * 0.056, W * 0.136, W * 0.014); }
      else if (em === "letter" && text) { x.font = `800 ${W * 0.16}px "Unbounded", "Arial Black", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText([...text][0].toUpperCase(), cx, cy + W * 0.008); }
      else { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? W * 0.045 : W * 0.1; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); } }
    if (text) { x.fillStyle = c2; x.font = `700 ${W * 0.065}px "Unbounded", "Arial Black", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; if ("letterSpacing" in x) x.letterSpacing = W * 0.012 + "px"; x.fillText(text, cx, cy + W * 0.3); x.font = `600 ${W * 0.028}px "Manrope", sans-serif`; x.fillStyle = hexA(c2, 0.7); if (sub) x.fillText(sub, cx, cy + W * 0.365); }
    return c;
  }
  /* the printed face of a pack or of a box: the illustration runs to the edges, the two ends are toned down with the colour of the box so that the words stay readable */
  function packCanvas(p, art, ca) {
    const W = DOC_W, H = Math.round(W / ca), [c, x] = cv(W, H), a0 = p.c1 + "00", wide = ca > 0.9;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, p.c1); g.addColorStop(1, p.c2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (art) { const iw = art.naturalWidth || art.width, ih = art.naturalHeight || art.height, k = Math.max(W / iw, H / ih), sw = W / k, sh = H / k; x.imageSmoothingQuality = "high"; x.drawImage(art, (iw - sw) / 2, (ih - sh) * 0.2, sw, sh, 0, 0, W, H); }
    for (const [y0, y1, k] of [[0, wide ? 0.34 : 0.27, "f2"], [1, wide ? 0.6 : 0.68, "fa"]]) { const q = x.createLinearGradient(0, y0 * H, 0, y1 * H); q.addColorStop(0, p.c1 + k); q.addColorStop(0.45, p.c1 + "c0"); q.addColorStop(1, a0); x.fillStyle = q; x.fillRect(0, Math.min(y0, y1) * H, W, Math.abs(y1 - y0) * H); }
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 16;
    x.font = `800 ${W * (wide ? 0.088 : 0.108)}px "Unbounded", "Arial Black", sans-serif`; x.fillText(p.title, W / 2, H * (wide ? 0.132 : 0.176), W * 0.86); /* clear of the weld, and of the line along which the pack is torn */
    x.font = `700 ${W * (wide ? 0.036 : 0.05)}px "Sora", "Figtree", sans-serif`; if ("letterSpacing" in x) x.letterSpacing = W * 0.006 + "px"; x.fillText(p.sub, W / 2, H * 0.845, W * 0.86); x.shadowBlur = 0; if ("letterSpacing" in x) x.letterSpacing = "0px";
    x.fillStyle = "rgba(255,255,255,0.82)"; x.font = `600 ${W * (wide ? 0.026 : 0.036)}px "Figtree", sans-serif`; x.fillText(p.note === undefined ? `${p.cards} cartes` : p.note, W / 2, H * (wide ? 0.9 : 0.886), W * 0.86);
    return c;
  }

  /* ---- sample illustrations ---- */
  function flame(x, bx, by, w, h, col1, col2, blur) {
    x.save(); x.shadowColor = col2; x.shadowBlur = blur;
    const g = x.createLinearGradient(bx, by, bx, by - h); g.addColorStop(0, col1); g.addColorStop(0.6, col2); g.addColorStop(1, "rgba(255,250,210,0.95)");
    x.fillStyle = g; x.beginPath(); x.moveTo(bx - w / 2, by); x.bezierCurveTo(bx - w * 0.7, by - h * 0.35, bx - w * 0.1, by - h * 0.55, bx + w * 0.05, by - h); x.bezierCurveTo(bx + w * 0.25, by - h * 0.55, bx + w * 0.75, by - h * 0.4, bx + w / 2, by); x.closePath(); x.fill(); x.restore();
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function makeFox() {
    const W = 800, H = 1000, [c, x] = cv(W, H);
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#07081c"); sky.addColorStop(0.45, "#1d1446"); sky.addColorStop(0.72, "#5a2a5e"); sky.addColorStop(0.86, "#c9522f"); sky.addColorStop(1, "#ffb36a");
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(255,255,255,${rnd(0.25, 1)})`; x.beginPath(); x.arc(rnd(0, W), rnd(0, H * 0.62), rnd(0.6, 2.4), 0, Math.PI * 2); x.fill(); }
    x.save(); x.globalCompositeOperation = "screen";
    for (const [col, yy, lw] of [["rgba(80,255,200,0.35)", 140, 60], ["rgba(140,120,255,0.3)", 220, 70], ["rgba(255,120,200,0.22)", 300, 50]]) { x.strokeStyle = col; x.lineWidth = lw; x.shadowBlur = 60; x.shadowColor = col; x.beginPath(); x.moveTo(-50, yy + 80); x.bezierCurveTo(220, yy - 90, 420, yy + 150, 860, yy - 40); x.stroke(); }
    x.restore();
    x.save(); const mg = x.createRadialGradient(560, 270, 20, 560, 270, 240); mg.addColorStop(0, "rgba(255,236,190,0.55)"); mg.addColorStop(0.35, "rgba(255,210,150,0.18)"); mg.addColorStop(1, "rgba(255,200,140,0)"); x.fillStyle = mg; x.fillRect(0, 0, W, H);
    const moon = x.createRadialGradient(535, 250, 10, 560, 270, 125); moon.addColorStop(0, "#fffaf0"); moon.addColorStop(0.7, "#ffe4a8"); moon.addColorStop(1, "#f0b86b");
    x.fillStyle = moon; x.shadowColor = "rgba(255,220,160,0.9)"; x.shadowBlur = 50; x.beginPath(); x.arc(560, 270, 122, 0, Math.PI * 2); x.fill();
    x.shadowBlur = 0; x.fillStyle = "rgba(220,170,120,0.25)"; for (const [cx, cy, r] of [[520, 240, 22], [590, 300, 16], [580, 220, 10], [540, 315, 12]]) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
    x.restore();
    const ridge = (yBase, amp, col, seed) => { x.fillStyle = col; x.beginPath(); x.moveTo(-10, H); x.lineTo(-10, yBase); let px = -10, k = 0; while (px < W + 10) { px += rnd(40, 110); x.lineTo(px, yBase - Math.abs(Math.sin(seed + k * 1.7)) * amp - rnd(0, amp * 0.4)); k++; } x.lineTo(W + 10, H); x.closePath(); x.fill(); };
    ridge(690, 150, "rgba(58,34,88,0.85)", 1); ridge(740, 120, "rgba(38,22,58,0.95)", 4); ridge(800, 90, "#160c22", 9);
    const gz = x.createLinearGradient(0, 740, 0, H); gz.addColorStop(0, "rgba(255,150,80,0)"); gz.addColorStop(1, "rgba(255,140,70,0.35)"); x.fillStyle = gz; x.fillRect(0, 740, W, H - 740);
    x.fillStyle = "#120818"; x.fillRect(0, 870, W, H - 870); const gl2 = x.createLinearGradient(0, 870, 0, 960); gl2.addColorStop(0, "rgba(255,120,60,0.35)"); gl2.addColorStop(1, "rgba(255,120,60,0)"); x.fillStyle = gl2; x.fillRect(0, 870, W, 90);
    x.save(); x.fillStyle = "rgba(0,0,0,0.5)"; x.filter = "blur(14px)"; x.beginPath(); x.ellipse(360, 870, 190, 30, 0, 0, Math.PI * 2); x.fill(); x.restore();
    const fur = (cx, cy, r) => { const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r); g.addColorStop(0, "#ffb050"); g.addColorStop(0.55, "#f0742a"); g.addColorStop(1, "#9c2e14"); return g; };
    x.save(); x.shadowColor = "rgba(255,150,60,0.6)"; x.shadowBlur = 30; const tg = x.createLinearGradient(440, 790, 660, 410); tg.addColorStop(0, "#c23c16"); tg.addColorStop(0.55, "#ff8a2a"); tg.addColorStop(1, "#ffe08a");
    x.fillStyle = tg; x.beginPath(); x.moveTo(440, 810); x.bezierCurveTo(540, 780, 620, 670, 630, 550); x.bezierCurveTo(635, 490, 660, 450, 680, 420); x.bezierCurveTo(710, 470, 700, 550, 685, 610); x.bezierCurveTo(660, 730, 580, 840, 450, 852); x.closePath(); x.fill(); x.restore();
    flame(x, 675, 435, 70, 150, "rgba(255,120,40,0.9)", "#ffc24a", 30); flame(x, 660, 460, 40, 90, "rgba(255,170,60,0.9)", "#fff0a0", 20);
    x.fillStyle = fur(280, 790, 110); x.beginPath(); x.ellipse(285, 780, 95, 80, -0.2, 0, Math.PI * 2); x.fill(); x.fillStyle = fur(440, 790, 110); x.beginPath(); x.ellipse(435, 785, 90, 78, 0.2, 0, Math.PI * 2); x.fill();
    x.fillStyle = fur(360, 690, 170); x.beginPath(); x.moveTo(360, 520); x.bezierCurveTo(490, 530, 520, 690, 500, 840); x.lineTo(220, 840); x.bezierCurveTo(200, 690, 230, 530, 360, 520); x.closePath(); x.fill();
    const cg = x.createLinearGradient(0, 590, 0, 840); cg.addColorStop(0, "#fff1d8"); cg.addColorStop(1, "#f7c58f"); x.fillStyle = cg; x.beginPath(); x.moveTo(360, 600); x.bezierCurveTo(430, 620, 440, 750, 420, 840); x.lineTo(300, 840); x.bezierCurveTo(280, 750, 290, 620, 360, 600); x.closePath(); x.fill();
    x.fillStyle = "#ffe5c2"; for (const px of [305, 415]) { x.beginPath(); x.ellipse(px, 842, 42, 18, 0, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = fur(360, 460, 130); x.beginPath(); x.moveTo(360, 350); x.bezierCurveTo(450, 350, 490, 420, 482, 480); x.bezierCurveTo(475, 535, 420, 575, 360, 578); x.bezierCurveTo(300, 575, 245, 535, 238, 480); x.bezierCurveTo(230, 420, 270, 350, 360, 350); x.closePath(); x.fill();
    x.fillStyle = "#f0742a"; x.beginPath(); x.moveTo(248, 490); x.lineTo(198, 538); x.lineTo(270, 550); x.closePath(); x.fill(); x.beginPath(); x.moveTo(472, 490); x.lineTo(522, 538); x.lineTo(450, 550); x.closePath(); x.fill();
    const ear = (ax, ay, bx, by, cx2, cy2, flip) => { x.fillStyle = fur(ax, ay, 90); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(cx2, cy2); x.closePath(); x.fill(); x.fillStyle = "#5a1a24"; x.beginPath(); x.moveTo(ax + 14 * flip, ay - 10); x.lineTo(bx + 4 * flip, by + 40); x.lineTo(cx2 - 18 * flip, cy2 - 6); x.closePath(); x.fill(); };
    ear(282, 410, 238, 280, 342, 368, 1); ear(438, 410, 482, 280, 378, 368, -1);
    flame(x, 242, 288, 40, 80, "rgba(255,120,40,0.85)", "#ffd36a", 22); flame(x, 478, 288, 40, 80, "rgba(255,120,40,0.85)", "#ffd36a", 22);
    const mz = x.createLinearGradient(0, 490, 0, 580); mz.addColorStop(0, "#fff3dc"); mz.addColorStop(1, "#f5c48e"); x.fillStyle = mz; x.beginPath(); x.ellipse(360, 538, 62, 44, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#2b1020"; x.beginPath(); x.moveTo(360, 538); x.lineTo(346, 520); x.lineTo(374, 520); x.closePath(); x.fill(); x.strokeStyle = "#2b1020"; x.lineWidth = 3; x.beginPath(); x.moveTo(360, 538); x.lineTo(360, 552); x.stroke();
    for (const ex of [312, 408]) { x.save(); x.shadowColor = "rgba(120,240,255,0.95)"; x.shadowBlur = 22; const eg = x.createRadialGradient(ex, 482, 2, ex, 482, 18); eg.addColorStop(0, "#ffffff"); eg.addColorStop(0.5, "#9df5ff"); eg.addColorStop(1, "#1aa7c9"); x.fillStyle = eg; x.beginPath(); x.ellipse(ex, 482, 15, 20, 0, 0, Math.PI * 2); x.fill(); x.restore(); x.fillStyle = "#0a1a2a"; x.beginPath(); x.ellipse(ex, 484, 4, 14, 0, 0, Math.PI * 2); x.fill(); }
    x.save(); x.globalCompositeOperation = "screen"; x.strokeStyle = "rgba(255,230,180,0.75)"; x.lineWidth = 6; x.lineCap = "round"; x.shadowColor = "rgba(255,220,160,0.6)"; x.shadowBlur = 12; x.beginPath(); x.moveTo(450, 385); x.bezierCurveTo(490, 430, 488, 490, 465, 530); x.stroke(); x.beginPath(); x.moveTo(475, 590); x.bezierCurveTo(520, 670, 520, 750, 505, 825); x.stroke(); x.restore();
    for (let i = 0; i < 70; i++) { x.save(); x.shadowColor = "#ffb347"; x.shadowBlur = 10; x.fillStyle = `rgba(255,${Math.floor(rnd(150, 220))},80,${rnd(0.4, 1)})`; x.beginPath(); x.arc(rnd(400, 760), rnd(370, 870), rnd(1, 3.2), 0, Math.PI * 2); x.fill(); x.restore(); }
    return c;
  }
  function makeSigil() {
    const W = 800, H = 1000, [c, x] = cv(W, H);
    x.fillStyle = "#07070b"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const r = rnd(80, 280); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${Math.floor(rnd(30, 70))},${Math.floor(rnd(10, 30))},${Math.floor(rnd(50, 90))},${rnd(0.08, 0.22)})`); g.addColorStop(1, "rgba(0,0,0,0)"); x.save(); x.translate(rnd(0, W), rnd(0, H)); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); }
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(200,190,255,${rnd(0.05, 0.5)})`; x.fillRect(rnd(0, W), rnd(0, H), rnd(0.6, 1.8), rnd(0.6, 1.8)); }
    const cx = 400, cy = 500;
    x.save(); x.shadowColor = "rgba(150,120,255,0.55)"; x.shadowBlur = 40; x.strokeStyle = "#8f86c8"; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, 280, 0, Math.PI * 2); x.stroke(); x.restore();
    x.strokeStyle = "#3a3650"; x.lineWidth = 16; x.beginPath(); x.arc(cx, cy, 280, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = "#5c5680"; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, 290, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(cx, cy, 270, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; const r1 = 248, r2 = i % 4 === 0 ? 220 : 236; x.strokeStyle = "#6a6490"; x.lineWidth = i % 4 === 0 ? 3 : 1.5; x.beginPath(); x.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); x.stroke(); }
    const tri = (rt, col) => { x.save(); x.translate(cx, cy); x.rotate(rt); x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 3; x.lineTo(Math.cos(a) * 200, Math.sin(a) * 200); } x.closePath(); x.stroke(); x.restore(); };
    tri(0, "#4a4468"); tri(Math.PI, "#4a4468");
    const eye = x.createRadialGradient(cx, cy, 4, cx, cy, 85); eye.addColorStop(0, "#efe8ff"); eye.addColorStop(0.25, "#9b86ff"); eye.addColorStop(0.6, "#2b1f55"); eye.addColorStop(1, "rgba(10,8,20,0)");
    x.save(); x.shadowColor = "rgba(160,130,255,0.9)"; x.shadowBlur = 50; x.fillStyle = eye; x.beginPath(); x.arc(cx, cy, 85, 0, Math.PI * 2); x.fill(); x.restore();
    x.fillStyle = "#07070b"; x.beginPath(); x.ellipse(cx, cy, 12, 42, 0, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; x.fillStyle = "#2c2840"; x.save(); x.translate(cx + Math.cos(a) * 145, cy + Math.sin(a) * 145); x.rotate(a); x.fillRect(-18, -18, 36, 36); x.restore(); x.strokeStyle = "#7b74a8"; x.lineWidth = 1.5; x.save(); x.translate(cx + Math.cos(a) * 145, cy + Math.sin(a) * 145); x.rotate(a + Math.PI / 4); x.strokeRect(-12, -12, 24, 24); x.restore(); }
    x.fillStyle = "#4b4766"; x.font = "700 22px Manrope, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.save(); x.translate(cx + Math.cos(a) * 330, cy + Math.sin(a) * 330); x.rotate(a + Math.PI / 2); x.fillText("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ"[i], 0, 0); x.restore(); }
    return c;
  }
