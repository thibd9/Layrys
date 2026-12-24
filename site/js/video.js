"use strict";
  /* Video files, picture by picture. Recording the screen gives a video as uneven as the computer that plays it: here every picture is drawn in full, given its exact place in
     time and only then the next one is drawn, so a slow computer takes longer but the film is the same. MP4 (H.264) when the browser can make it, WebM otherwise. */
  const Video = (() => {
    const cat = l => { let n = 0; for (const a of l) n += a.length; const o = new Uint8Array(n); n = 0; for (const a of l) { o.set(a, n); n += a.length; } return o; };
    const be = (v, n) => { const o = new Uint8Array(n); for (let i = n - 1; i >= 0; i--) { o[i] = v % 256; v = Math.floor(v / 256); } return o; };
    const str = s => Uint8Array.from(s, c => c.charCodeAt(0)), PRI = { bt709: 1, bt470bg: 5, smpte170m: 6 }, TRC = { bt709: 1, smpte170m: 6, "iec61966-2-1": 13 }, MTX = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };
    const colours = cs => [PRI[cs && cs.primaries] || 1, TRC[cs && cs.transfer] || 1, cs && cs.matrix in MTX ? MTX[cs.matrix] : 1, cs && cs.fullRange ? 1 : 0];
    /* ---- MP4: the index comes first, so the film starts playing before it is fully loaded ---- */
    const box = (t, ...p) => { const b = cat(p); return cat([be(b.length + 8, 4), str(t), b]); }, fbox = (t, v, f, ...p) => box(t, be(v, 1), be(f, 3), ...p), z = n => new Uint8Array(n);
    function mp4({ w, h, fps, chunks, desc, color }) {
      const TS = fps * 512, n = chunks.length, len = n * 512, M = cat([65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824].map(v => be(v, 4))), c = colours(color);
      const off = chunks.map((k, i) => Math.round(k.ts * TS / 1e6) - i * 512), sh = Math.max(0, -Math.min(...off)), late = off.some(v => v), keys = []; chunks.forEach((k, i) => { if (k.key) keys.push(be(i + 1, 4)); });
      const entry = box("avc1", z(6), be(1, 2), z(16), be(w, 2), be(h, 2), be(0x480000, 4), be(0x480000, 4), z(4), be(1, 2), z(32), be(24, 2), be(65535, 2), box("avcC", desc), box("colr", str("nclx"), be(c[0], 2), be(c[1], 2), be(c[2], 2), be(c[3] * 128, 1)));
      const head = box("ftyp", str("isom"), be(512, 4), str("isomiso2avc1mp41"));
      const moov = at => box("moov", fbox("mvhd", 0, 0, z(8), be(TS, 4), be(len, 4), be(65536, 4), be(256, 2), z(10), M, z(24), be(2, 4)),
        box("trak", fbox("tkhd", 0, 3, z(8), be(1, 4), z(4), be(len, 4), z(8), z(8), M, be(w * 65536, 4), be(h * 65536, 4)), box("edts", fbox("elst", 0, 0, be(1, 4), be(len, 4), be(sh, 4), be(65536, 4))),
          box("mdia", fbox("mdhd", 0, 0, z(8), be(TS, 4), be(len, 4), be(0x55c4, 2), z(2)), fbox("hdlr", 0, 0, z(4), str("vide"), z(12), str("LAYRIS\0")),
            box("minf", fbox("vmhd", 0, 1, z(8)), box("dinf", fbox("dref", 0, 0, be(1, 4), fbox("url ", 0, 1))),
              box("stbl", fbox("stsd", 0, 0, be(1, 4), entry), fbox("stts", 0, 0, be(1, 4), be(n, 4), be(512, 4)), fbox("stss", 0, 0, be(keys.length, 4), ...keys), ...(late ? [fbox("ctts", 0, 0, be(n, 4), ...off.map(v => cat([be(1, 4), be(v + sh, 4)])))] : []),
                fbox("stsc", 0, 0, be(1, 4), be(1, 4), be(n, 4), be(1, 4)), fbox("stsz", 0, 0, z(4), be(n, 4), ...chunks.map(k => be(k.data.length, 4))), fbox("stco", 0, 0, be(1, 4), be(at, 4)))))));
      const size = moov(0).length, data = chunks.reduce((s, k) => s + k.data.length, 0); return new Blob([head, moov(head.length + size + 8), be(data + 8, 4), str("mdat"), ...chunks.map(k => k.data)], { type: "video/mp4" });
    }
    /* ---- WebM ---- */
    const el = (id, ...p) => { const b = cat(p), I = be(id, id > 0xffffff ? 4 : id > 0xffff ? 3 : id > 0xff ? 2 : 1); return cat([I, be(1, 1), be(b.length, 7), b]); }, num = (id, v) => el(id, be(v, v > 0xffffff ? 8 : 4)), f64 = v => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v); return b; };
    function webm({ w, h, fps, chunks, codec, color }) {
      const c = colours(color), ms = k => Math.round(k.ts / 1000), groups = []; for (const k of chunks) { if (k.key || !groups.length) groups.push([]); groups[groups.length - 1].push(k); }
      const clusters = groups.map(g => { const t0 = ms(g[0]); return el(0x1f43b675, num(0xe7, t0), ...g.map(k => el(0xa3, be(0x81, 1), be(ms(k) - t0, 2), be(k.key ? 128 : 0, 1), k.data))); });
      const info = el(0x1549a966, num(0x2ad7b1, 1e6), el(0x4489, f64(chunks.length * 1000 / fps)), el(0x4d80, str("LAYRIS")), el(0x5741, str("LAYRIS")));
      const tracks = el(0x1654ae6b, el(0xae, num(0xd7, 1), num(0x73c5, 1), num(0x83, 1), num(0x9c, 0), el(0x86, str(codec)), num(0x23e383, Math.round(1e9 / fps)), el(0xe0, num(0xb0, w), num(0xba, h), el(0x55b0, num(0x55b1, c[2]), num(0x55b9, c[3] ? 2 : 1), num(0x55ba, c[1]), num(0x55bb, c[0])))));
      const cues = at => { let p = at; return el(0x1c53bb6b, ...groups.map((g, i) => { const r = el(0xbb, num(0xb3, ms(g[0])), el(0xb7, num(0xf7, 1), el(0xf1, be(p, 8)))); p += clusters[i].length; return r; })); };
      const top = info.length + tracks.length, body = [info, tracks, cues(top + cues(0).length), ...clusters];
      return new Blob([el(0x1a45dfa3, num(0x4286, 1), num(0x42f7, 1), num(0x42f2, 4), num(0x42f3, 8), el(0x4282, str("webm")), num(0x4287, 4), num(0x4285, 2)), el(0x18538067, ...body)], { type: "video/webm" });
    }
    const KINDS = [["mp4", "avc1.64002a"], ["mp4", "avc1.4d002a"], ["mp4", "avc1.42002a"], ["webm", "vp09.00.41.08", "V_VP9"], ["webm", "vp8", "V_VP8"]];
    async function kinds(w, h, fps) {
      const out = []; if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return out;
      for (const [ext, codec, name] of KINDS) { const c = { codec, width: w, height: h, framerate: fps, bitrate: Math.round(w * h * fps * 0.28), latencyMode: "quality", ...(ext === "mp4" ? { avc: { format: "avc" } } : {}) }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) out.push({ ext, name, c }); } catch (e) {} }
      return out;
    }
    const pause = ms => new Promise(r => setTimeout(r, ms || 0));
    /* draw(i) puts picture i on the canvas; step(part) reports progress and returns false to stop */
    async function make({ canvas, w, h, fps, count, draw, step }) {
      let last = null;
      for (const k of await kinds(w, h, fps)) {
        const chunks = []; let desc = null, color = null, bad = null, enc = null;
        try {
          enc = new VideoEncoder({ output: (ch, meta) => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d); chunks.push({ data: d, ts: ch.timestamp, key: ch.type === "key" }); const dc = meta && meta.decoderConfig; if (dc) { if (dc.description) { const q = dc.description; desc = new Uint8Array(q.buffer ? q.buffer.slice(q.byteOffset, q.byteOffset + q.byteLength) : q.slice(0)); } color = dc.colorSpace || color; } }, error: e => { bad = e; } });
          enc.configure(k.c); let seen = performance.now();
          for (let i = 0; i < count; i++) {
            if (bad) throw bad; if (step && step(i / count) === false) { enc.close(); return null; }
            await draw(i); const f = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps), alpha: "discard" }); enc.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close();
            while (enc.encodeQueueSize > 3 && !bad) await pause(4); if (performance.now() - seen > 30) { await pause(); seen = performance.now(); } /* the page keeps answering */
          }
          await enc.flush(); if (bad) throw bad; enc.close(); if (chunks.length !== count || (k.ext === "mp4" && !desc)) throw new Error("film incomplet");
          const o = { w, h, fps, chunks, desc, color, codec: k.name }; return { ext: k.ext, blob: k.ext === "mp4" ? mp4(o) : webm(o) };
        } catch (e) { last = e; console.warn("Layris : encodeur " + k.c.codec + " refusé", e); try { if (enc && enc.state !== "closed") enc.close(); } catch (e2) {} } /* a driver can say yes and then fail: the next format is tried */
      }
      if (last) throw last; return undefined; /* undefined: this browser cannot make films picture by picture */
    }
    return { make, mp4, webm, kinds };
  })();
