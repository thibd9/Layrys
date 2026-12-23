  /* ================= Mock3D v2: a small mesh renderer for product mockups =================
     Units are millimetres, y is up, z points to the viewer. Every item is a mesh (or a unit quad) placed by a frame
     (origin + three axes). Lighting: one key light fixed in the scene, one fill light attached to the camera, a rim light,
     a procedural studio environment, soft shadows projected on the floor and a faint floor reflection.
     The floor is only drawn when the camera is above it, so the object can be examined from below. */
  const Mock3D = (() => {
    const D = Math.PI / 180;
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const persp = (fovy, asp, n, f) => { const t = 1 / Math.tan(fovy / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
    const lookAt = (e, c, up) => { const z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; };
    const mmul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };

    /* ---- meshes: interleaved position, normal, uv; named index groups ---- */
    function builder() {
      const v = [], idx = [], groups = {}; let start = 0;
      return { v, vert(px, py, pz, nx, ny, nz, u, w) { v.push(px, py, pz, nx, ny, nz, u, w); return v.length / 8 - 1; }, tri(a, b, c) { idx.push(a, b, c); }, quad(a, b, c, d) { idx.push(a, b, c, a, c, d); }, group(name) { groups[name] = [start, idx.length - start]; start = idx.length; }, done() { return { v: new Float32Array(v), i: new Uint16Array(idx), groups }; } };
    }
    const quadMesh = () => { const B = builder(); B.quad(B.vert(-0.5, -0.5, 0, 0, 0, 1, 0, 0), B.vert(0.5, -0.5, 0, 0, 0, 1, 1, 0), B.vert(0.5, 0.5, 0, 0, 0, 1, 1, 1), B.vert(-0.5, 0.5, 0, 0, 0, 1, 0, 1)); B.group("all"); return B.done(); };
    /* a rounded rectangle extruded along z, with optional bevelled rims: cards, slabs, acrylic blocks, boards, cylinders (r = w / 2) */
    function slabMesh(w, h, d, r, bev) {
      const B = builder(); r = Math.max(0, Math.min(r, w / 2, h / 2)); const seg = r < 0.05 ? 1 : (r > 10 ? 12 : 7); const pts = [];
      for (const [cx, cy, a0] of [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]])
        for (let i = 0; i <= seg; i++) { const a = (a0 + 90 * i / seg) * D; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a), cx < 0 ? -1 : 1, cy < 0 ? -1 : 1]); }
      const n = pts.length, hz = d / 2, b = Math.max(0, Math.min(bev || 0, hz * 0.9, Math.min(w, h) * 0.2));
      const inset = (p, k) => k <= r ? [p[0] - p[2] * k, p[1] - p[3] * k] : [p[4] * (w / 2 - k), p[5] * (h / 2 - k)]; /* a bevel wider than the corner is round meets in a mitre */
      const face = s => {
        const c = B.vert(0, 0, s * hz, 0, 0, s, 0.5, 0.5); const ring = pts.map(p => { const [x, y] = inset(p, b); return B.vert(x, y, s * hz, 0, 0, s, s > 0 ? x / w + 0.5 : 0.5 - x / w, y / h + 0.5); });
        for (let i = 0; i < n; i++) { const a = ring[i], bb = ring[(i + 1) % n]; if (s > 0) B.tri(c, a, bb); else B.tri(c, bb, a); }
      };
      face(1); B.group("front"); face(-1); B.group("back");
      const levels = b > 0 ? [[hz, b, 0.7, 0.7], [hz - b, 0, 0.7, 0.7], [hz - b, 0, 1, 0], [-hz + b, 0, 1, 0], [-hz + b, 0, 0.7, -0.7], [-hz, b, 0.7, -0.7]] : [[hz, 0, 1, 0], [-hz, 0, 1, 0]];
      const rings = levels.map(([z, k, nk, nz]) => pts.map((p, i) => B.vert(...inset(p, k), z, p[2] * nk, p[3] * nk, nz, i / n, (z + hz) / d)));
      for (let k = 0; k + 1 < rings.length; k += 2) for (let i = 0; i < n; i++) { const j = (i + 1) % n; B.quad(rings[k][i], rings[k + 1][i], rings[k + 1][j], rings[k][j]); }
      B.group("side"); return B.done();
    }
    /* a sealed film pouch (booster): bulged body, pleats near the seals, flat crimped ends; "open" leaves the top torn open */
    function pillowMesh(w, h, depth, crimp, open, light) {
      const B = builder(); const nx = light ? 10 : 20, ny = light ? 18 : 40; const body = h / 2 - crimp; const y1 = open ? body : h / 2;
      const shut = ay => { if (ay >= body) return [0, 0]; const s = Math.min(1, (body - ay) / (h * 0.19)); return [Math.sqrt(1 - (1 - s) * (1 - s)), s]; }, gape = open ? open - 1 : 0; /* open: 0 sealed, then from 1 (cut, still flat) to 2 (mouth wide open) */
      const prof = y => { const c = shut(Math.abs(y)); if (!open || y <= 0) return c; const o = 1 - 0.12 * Math.pow(y / body, 3); return [c[0] + (o - c[0]) * gape, c[1] + (1 - c[1]) * gape]; };
      const zf = (x, y, side) => { const [fy, s] = prof(y); const fx = Math.pow(Math.max(0, 1 - (2 * x / w) * (2 * x / w)), 0.42); const wr = (Math.sin(x * 0.78 + side * 1.3 + (y > 0 ? 0 : 2.2)) + 0.55 * Math.sin(x * 1.9 + side * 2.1)) * 0.5 * Math.exp(-s * 3.2) * Math.sqrt(fy); return side * (0.14 + (depth / 2) * fx * fy + wr * fx * Math.min(1, depth / 6)); };
      for (const side of [1, -1]) {
        const base = B.v.length / 8, e = 0.3;
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
          const x = -w / 2 + w * i / nx, y = -h / 2 + (y1 + h / 2) * j / ny; const z = zf(x, y, side);
          const xa = Math.max(-w / 2, x - e), xb = Math.min(w / 2, x + e), ya = Math.max(-h / 2, y - e), yb = Math.min(y1, y + e);
          let dzx = (zf(xb, y, side) - zf(xa, y, side)) / (xb - xa), dzy = (zf(x, yb, side) - zf(x, ya, side)) / (yb - ya); dzx = Math.max(-3, Math.min(3, dzx)); dzy = Math.max(-3, Math.min(3, dzy));
          const l = Math.hypot(dzx, dzy, 1); B.vert(x, y, z, -side * dzx / l, -side * dzy / l, side / l, side > 0 ? x / w + 0.5 : 0.5 - x / w, y / h + 0.5);
        }
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, dd = c + 1; if (side > 0) { B.tri(a, b, dd); B.tri(a, dd, c); } else { B.tri(a, dd, b); B.tri(a, c, dd); } }
        B.group(side > 0 ? "front" : "back");
      }
      return B.done();
    }
    /* a tube along a circular arc in the xy plane (binder rings) */
    function ringMesh(R, r, a0, a1) {
      const B = builder(); const seg = 30, sides = 8;
      for (let i = 0; i <= seg; i++) { const a = (a0 + (a1 - a0) * i / seg) * D, ex = Math.cos(a), ey = Math.sin(a); for (let k = 0; k <= sides; k++) { const ph = k / sides * 2 * Math.PI, c = Math.cos(ph), s = Math.sin(ph); B.vert(ex * (R + r * c), ey * (R + r * c), r * s, ex * c, ey * c, s, i / seg, k / sides); } }
      for (let i = 0; i < seg; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; B.quad(a, b, b + 1, a + 1); }
      B.group("all"); return B.done();
    }

    /* a line of stitches along a rounded rectangle: short raised threads, each a little sunk at both ends */
    function walkRound(w, h, r) { const a = w / 2 - r, b = h / 2 - r, q = Math.PI / 2 * r, seg = [[2 * a, u => [-a + u, -h / 2, 0, -1]], [q, u => { const t = u / r; return [a + r * Math.sin(t), -b - r * Math.cos(t), Math.sin(t), -Math.cos(t)]; }], [2 * b, u => [w / 2, -b + u, 1, 0]], [q, u => { const t = u / r; return [a + r * Math.cos(t), b + r * Math.sin(t), Math.cos(t), Math.sin(t)]; }], [2 * a, u => [a - u, h / 2, 0, 1]], [q, u => { const t = u / r; return [-a - r * Math.sin(t), b + r * Math.cos(t), -Math.sin(t), Math.cos(t)]; }], [2 * b, u => [-w / 2, b - u, -1, 0]], [q, u => { const t = u / r; return [-a - r * Math.cos(t), -b - r * Math.sin(t), -Math.cos(t), -Math.sin(t)]; }]], total = seg.reduce((x, s) => x + s[0], 0);
      return { total, at: s => { s = ((s % total) + total) % total; for (const [l, f] of seg) { if (s <= l) return f(s); s -= l; } return seg[0][1](0); } }; }
    function stitchMesh(w, h, r, pitch, len, wide, high) { const B = builder(), P = walkRound(w, h, r), n = Math.round(P.total / pitch); for (let k = 0; k < n; k++) { const [x, y, nx, ny] = P.at((k + 0.5) * P.total / n), tx = -ny, ty = nx, rows = []; for (const [u, z, s] of [[-0.5, -0.35, 0.55], [-0.36, 0.1, 1], [0, 0.3, 1], [0.36, 0.1, 1], [0.5, -0.35, 0.55]]) rows.push([-1, 0, 1].map(c => { const o = c * wide / 2 * s, l = Math.hypot(c * 0.9, 1, u * 0.9); return B.vert(x + tx * u * len + nx * o, y + ty * u * len + ny * o, z * high + (c ? -0.45 : 0.3) * high, (nx * c * 0.9 + tx * u * 0.9) / l, (ny * c * 0.9 + ty * u * 0.9) / l, 1 / l, 0, 0); })); for (let j = 0; j < 4; j++) for (let c = 0; c < 2; c++) B.quad(rows[j][c], rows[j][c + 1], rows[j + 1][c + 1], rows[j + 1][c]); } B.group("all"); return B.done(); }
    /* the playing mat: flat where the cards lie (within 262 mm of the middle, on a 610 mm mat), its ends lifted by a few millimetres */
    const matLift = (x, y, w, h) => { const e = Math.max(0, (Math.abs(x) - (w / 2 - 43)) / 43), g = Math.max(0, (Math.abs(y) - (h / 2 - 20)) / 20), c = Math.abs(y) / (h / 2); return e * e * (x < 0 ? 5.2 : 3.4) * (0.35 + 0.65 * c * c) + g * g * (0.7 + 0.6 * Math.sin(x / 71 + (y < 0 ? 1 : 2.6))) * 0.9; };
    function matMesh(w, h, d, r) { const B = builder(), hz = d / 2, xs = [], ys = [], half = y => { const e = Math.abs(y) - (h / 2 - r); return e <= 0 ? w / 2 : w / 2 - r + Math.sqrt(Math.max(0, r * r - e * e)); }; for (let i = -24; i <= 24; i++) xs.push(Math.sign(i) * (1 - Math.pow(1 - Math.abs(i) / 24, 1.6))); for (const y of [0, 0.4, 0.9, 1.7, 2.8, 4.4, 7, 11, 16, 24, 45, 75, 110, h / 2]) { if (y < h / 2) ys.push(-h / 2 + y); } const Y = [...ys, 0, ...ys.map(y => -y).reverse()], nor = (x, y) => { const e = 0.5, a = -(matLift(x + e, y, w, h) - matLift(x - e, y, w, h)), b = -(matLift(x, y + e, w, h) - matLift(x, y - e, w, h)), l = Math.hypot(a, b, 1); return [a / l, b / l, 1 / l]; };
      for (const s of [1, -1]) { const V = Y.map(y => xs.map(u => { const x = u * half(y), n = nor(x, y); return B.vert(x, y, s * hz + matLift(x, y, w, h), n[0] * s, n[1] * s, n[2] * s, s > 0 ? x / w + 0.5 : 0.5 - x / w, y / h + 0.5); })); for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < xs.length; i++) { const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], e = V[j + 1][i]; if (s > 0) B.quad(a, b, c, e); else B.quad(a, e, c, b); } B.group(s > 0 ? "front" : "back"); }
      const P = walkRound(w, h, r), n = 260; let p0 = null; for (let k = 0; k <= n; k++) { const [x, y, nx, ny] = P.at(k * P.total / n), z = matLift(x, y, w, h), p = [B.vert(x, y, z + hz, nx, ny, 0, k / n, 1), B.vert(x, y, z - hz, nx, ny, 0, k / n, 0)]; if (p0) B.quad(p0[1], p[1], p[0], p0[0]); p0 = p; } B.group("side"); return B.done(); }
    /* the overcast edge: a thread every two millimetres, over the top, round the edge and under */
    function overlockMesh(w, h, d, r, pitch, deep) { const B = builder(), P = walkRound(w, h, r), n = Math.round(P.total / pitch), prof = [[-deep, d / 2 - 0.1, 0.35, 0.95], [-deep * 0.62, d / 2 + 0.3, 0, 1], [-0.5, d / 2 + 0.26, 0.35, 0.94], [0.32, d / 2 - 0.35, 0.93, 0.37], [0.42, -d / 2 + 0.3, 1, 0]]; for (let k = 0; k < n; k++) { const s0 = (k + 0.5) * P.total / n, rows = prof.map(([o, z, no, nz], j) => [-1, 0, 1].map(c => { const [x, y, nx, ny] = P.at(s0 + (j / 4 - 0.5) * 1.1 + c * pitch * 0.47), tx = -ny, ty = nx, dn = c ? 0.3 : 0, q = c * 0.75, l = Math.hypot(no, nz, q); return B.vert(x + nx * (o - dn * no), y + ny * (o - dn * no), matLift(x, y, w, h) + z - dn * nz, (nx * no + tx * q) / l, (ny * no + ty * q) / l, nz / l, 0, 0); })); for (let j = 0; j < 4; j++) for (let c = 0; c < 2; c++) B.quad(rows[j][c], rows[j + 1][c], rows[j + 1][c + 1], rows[j][c + 1]); } B.group("all"); return B.done(); }

    /* a rounded rectangular ring (bumpers, frames): outer size w x h, band width, extruded along z */
    function frameMesh(w, h, d, ro, band, ri) {
      const B = builder(); const seg = 6; const outline = (ww, hh, r) => { r = Math.max(0.01, Math.min(r, ww / 2, hh / 2)); const pts = []; for (const [cx, cy, a0] of [[ww / 2 - r, -hh / 2 + r, -90], [ww / 2 - r, hh / 2 - r, 0], [-ww / 2 + r, hh / 2 - r, 90], [-ww / 2 + r, -hh / 2 + r, 180]]) for (let i = 0; i <= seg; i++) { const a = (a0 + 90 * i / seg) * D; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } return pts; };
      const O = outline(w, h, ro), I = outline(w - 2 * band, h - 2 * band, ri), n = O.length, hz = d / 2;
      for (const s of [1, -1]) { const a = O.map(p => B.vert(p[0], p[1], s * hz, 0, 0, s, p[0] / w + 0.5, p[1] / h + 0.5)), b = I.map(p => B.vert(p[0], p[1], s * hz, 0, 0, s, p[0] / w + 0.5, p[1] / h + 0.5)); for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (s > 0) B.quad(a[i], a[j], b[j], b[i]); else B.quad(a[i], b[i], b[j], a[j]); } B.group(s > 0 ? "front" : "back"); }
      for (const [P, sg, name] of [[O, 1, "side"], [I, -1, "inner"]]) { const a = P.map((p, i) => B.vert(p[0], p[1], hz, p[2] * sg, p[3] * sg, 0, i / n, 1)), b = P.map((p, i) => B.vert(p[0], p[1], -hz, p[2] * sg, p[3] * sg, 0, i / n, 0)); for (let i = 0; i < n; i++) { const j = (i + 1) % n; B.quad(a[i], b[i], b[j], a[j]); } B.group(name); }
      return B.done();
    }
    /* a convex polygon (counter-clockwise, in the xy plane) extruded along z: sloped side walls of a display tray */
    function polyMesh(pts, d) {
      const B = builder(); const hz = d / 2; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x0 = Math.min(...xs), y0 = Math.min(...ys), sw = Math.max(...xs) - x0 || 1, sh = Math.max(...ys) - y0 || 1;
      for (const s of [1, -1]) { const v = pts.map(p => B.vert(p[0], p[1], s * hz, 0, 0, s, s > 0 ? (p[0] - x0) / sw : 1 - (p[0] - x0) / sw, (p[1] - y0) / sh)); for (let i = 1; i + 1 < v.length; i++) { if (s > 0) B.tri(v[0], v[i], v[i + 1]); else B.tri(v[0], v[i + 1], v[i]); } B.group(s > 0 ? "front" : "back"); }
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l; B.quad(B.vert(p[0], p[1], hz, nx, ny, 0, 0, 1), B.vert(p[0], p[1], -hz, nx, ny, 0, 0, 0), B.vert(q[0], q[1], -hz, nx, ny, 0, 1, 0), B.vert(q[0], q[1], hz, nx, ny, 0, 1, 1)); }
      B.group("side"); return B.done();
    }

    return { slabMesh, pillowMesh, ringMesh, frameMesh, polyMesh, stitchMesh, matMesh, overlockMesh, V: { sub, add, mul, dot, cross, norm } };
  })();

  /* ================= MockScenes: product geometry ================= */
  const MockScenes = (() => {
    const D = Math.PI / 180; const { mul } = Mock3D.V;
    /* easing: in-out for travel, out for arrivals, a small overshoot for lids that settle */
    const eio = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), eout = t => 1 - Math.pow(1 - t, 3), eback = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); const clampN = (v, a, b) => Math.min(b, Math.max(a, v)); const T = 0.33;
    /* columns of Ry(yaw) * Rx(pitch) * Rz(roll); negative pitch leans the top away from the viewer, -90 lays the object flat, face up */
    const m3 = (yaw, pitch, roll) => {
      const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
      const Rz = [[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]], Rx = [[1, 0, 0], [0, cp, sp], [0, -sp, cp]], Ry = [[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]];
      const ap = (M, v) => [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]];
      return Rz.map(c => ap(Ry, ap(Rx, c)));
    };
    const ROOT = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
    const pt = (f, x, y, z) => [f.o[0] + f.x[0] * x + f.y[0] * y + f.z[0] * z, f.o[1] + f.x[1] * x + f.y[1] * y + f.z[1] * z, f.o[2] + f.x[2] * x + f.y[2] * y + f.z[2] * z];
    const dir = (f, v) => [f.x[0] * v[0] + f.y[0] * v[1] + f.z[0] * v[2], f.x[1] * v[0] + f.y[1] * v[1] + f.z[1] * v[2], f.x[2] * v[0] + f.y[2] * v[1] + f.z[2] * v[2]];
    const frame = (f, x, y, z, yaw = 0, pitch = 0, roll = 0) => { const c = m3(yaw, pitch, roll); return { o: pt(f, x, y, z), x: dir(f, c[0]), y: dir(f, c[1]), z: dir(f, c[2]) }; };
    const flipF = f => ({ o: f.o, x: mul(f.x, -1), y: f.y, z: mul(f.z, -1) });
    const faceF = (f, name, w, h, d) => {
      if (name === "front") return [{ o: pt(f, 0, 0, d / 2), x: f.x, y: f.y, z: f.z }, w, h];
      if (name === "back") return [{ o: pt(f, 0, 0, -d / 2), x: mul(f.x, -1), y: f.y, z: mul(f.z, -1) }, w, h];
      if (name === "right") return [{ o: pt(f, w / 2, 0, 0), x: mul(f.z, -1), y: f.y, z: f.x }, d, h];
      if (name === "left") return [{ o: pt(f, -w / 2, 0, 0), x: f.z, y: f.y, z: mul(f.x, -1) }, d, h];
      if (name === "top") return [{ o: pt(f, 0, h / 2, 0), x: f.x, y: mul(f.z, -1), z: f.y }, w, d];
      return [{ o: pt(f, 0, -h / 2, 0), x: f.x, y: f.z, z: mul(f.y, -1) }, w, d];
    };
    const HEX = h => { const n = parseInt(String(h || "#000").replace("#", ""), 16) || 0; return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    /* clear objects: see clear3.js. LOOK is the material the user asked for; own: this part keeps the material it is really made of */
    let LOOK = { look: "", col: "" };
    const clr = (m, k = {}) => ({ kind: 2, layer: 4, cl: { m, look: k.own ? "" : LOOK.look, col: k.own || !LOOK.look ? "" : LOOK.col, ...k }, cast: k.cast === undefined ? 0.2 : k.cast });
    const pane = (matte) => clr("glass", matte ? { own: true, blur: 0.5, veil: 0.05 } : { own: true });
    const solid = (rgb, gloss = 0.15, a = 1, noise, metal = 0) => ({ kind: 1, layer: a < 1 ? 4 : 2, color: [rgb[0], rgb[1], rgb[2], a], p: [gloss, noise ? noise[0] : 0, noise ? noise[1] : 0, metal], cast: a < 1 ? 0.35 : 1 });
    const metal = (rgb, gloss = 0.8) => solid(rgb, gloss, 1, null, 1);
    /* wood. straight: a plank, grain along its length; otherwise a frame, grain along each side */
    const woodM = (rgb, gloss = 0.28, amt = 0.34, straight = false) => ({ kind: 1, layer: 2, color: [rgb[0], rgb[1], rgb[2], 1], p: [gloss, straight ? -101 : -1, amt, 0], cast: 1 });
    const acryl = k => ({ all: clr("pmma", k) });
    const STEEL = [0.82, 0.84, 0.88], GOLD = [0.96, 0.78, 0.36];
    /* outer dimensions of bare graded slabs: width, height, thickness, corner radius, name.
       Independent measurements (Card Capsule, Slabster, PreGrade Cards), not manufacturer specifications. CollectAura, PCA and CCC are not listed: their dimensions are not verified. */
    const SLABS = { psa: [80.25, 135.75, 6.25, 3.2, "PSA"], bgs: [83, 130.75, 8.5, 2.6, "Beckett BGS"], cgc: [80.25, 135, 7.5, 3.4, "CGC"], sgc: [86.25, 138.5, 8.5, 2.6, "SGC"], tag: [79.4, 133.35, 7.25, 3, "TAG"], psaT: [80.25, 135.75, 10.25, 3.2, "PSA épais"], cgcT: [80.25, 135, 12.5, 3.4, "CGC épais"] };
    const slabDims = (o, W, H) => { let F = SLABS[o.format] || SLABS.psa; if (o.format === "custom") F = [clampN(+o.cw || 80.25, 60, 160), clampN(+o.ch || 135.75, 90, 240), clampN(+o.cd || 6.25, 3, 25), 3, "sur mesure"]; return [Math.max(F[0], W + 14), Math.max(F[1], H + 40), F[2], F[3], F[4]]; };

    /* counter display: packs in 2 or 3 columns; the lid is as deep as the tray, it folds back to become the header */
    /* a display as it ships: the boosters stand in columns, one behind the other. 36 packs: two columns of 18 (133 x 121 x 75 mm for 66 mm packs); 30: three of 10; 24: two of 12.
       Width = the columns, height = a pack plus 4 mm, depth = 4 mm a pack (a measured ten-card pack) plus the board. The height of the lip left at the front is not published */
    /* height of a slab's label: 21 mm for the plain styles; the LAYRIS label keeps its own proportions (2.72 to 1), as far as the room above the card allows */
    const labelH = (so, W, H) => { const [SW, SH] = slabDims(so, W, H); return (so.label || "layris") === "layris" ? Math.round(Math.max(21, Math.min((SW - 9) / 2.72, SH / 2 - 6 - (-13.25 + (H + 4.6) / 2) - 1.2)) * 10) / 10 : 21; };
    const displayDims = pk => { const N = clampN(Math.round(pk.packs || 24), 1, 60), cols = N === 36 || N <= 24 ? 2 : 3, rows = Math.ceil(N / cols), step = 4; return { N, cols, rows, step, TW: Math.round(cols * (pk.w - 0.5) + 1), TD: Math.max(30, Math.round(rows * step + 3)), hf: 25, hb: Math.round((pk.h || 117) + 4) }; };
    const binderGrid = o => (o && String(o.grid) === "4") ? [2, 2] : (o && String(o.grid) === "12") ? [4, 3] : [3, 3];
    const binderDims = (W, H, cols = 3, rows = 3) => { const g = 4, pw = W + 4, ph = H + 5, mL = 22; const PW = cols * pw + (cols + 1) * g + mL, PH = rows * ph + (rows + 1) * g; return { g, pw, ph, mL, PW, PH, CW: PW + 14, CH: PH + 16, S: 36 }; };

    function build(id, E) {
      const W = E.W, H = E.H, R = E.R; const Q = [], slots = []; const o = E.opts || {}; let floorY = 0; LOOK = { look: o.look || "", col: o.lookCol || "#ff3d8b" }; const EX = clampN(+(E.anim && E.anim.ex !== undefined ? E.anim.ex : o.ex) || 0, 0, 1);
      const item = (mesh, group, f, m) => { const q = { mesh, group: group || "all", f, kind: 1, color: [1, 1, 1, 1], p: [0, 0, 0, 0], layer: 2, ...m }; Q.push(q); return q; };
      const quad = (f, x, y, z, w, h, m) => item("quad", "all", frame(f, x, y, z), { w, h, size: [w, h], clip: 1, ...m });
      const slab = (f, x, y, z, w, h, d, r, bev, mats) => {
        const key = "s" + [w, h, d, r, bev].map(v => (+v).toFixed(2)).join("_"); E.mesh(key, () => Mock3D.slabMesh(w, h, d, r, bev)); const sf = frame(f, x, y, z);
        for (const g of ["front", "back", "side"]) { const m = mats[g] || mats.all; if (m) item(key, g, sf, m.kind === 2 && !m.cl.shell ? { ...m, box: [w, h, d, r] } : { size: [w, h], rad: r, ...m }); }
        /* a clear plate lets most of the light through, less at its edges, which send it elsewhere: a pale shadow with a darker outline. The veil lies in the middle of the thickness, behind the face of the card it holds */
        const cm = mats.all || mats.side; if (cm && cm.kind === 2 && !cm.cl.shell && d > 1.2 && Math.min(w, h) > 12) { const rk = "sh" + [w, h, r].map(v => (+v).toFixed(1)).join("_"), bd = Math.min(1.6, Math.min(w, h) * 0.06); E.mesh(rk, () => Mock3D.frameMesh(w - 0.6, h - 0.6, 1, Math.max(0.5, r), bd, Math.max(0.3, r - bd))); for (const g of ["front", "back", "side"]) item(rk, g, sf, { kind: 16, layer: 2, cast: 1, p: [1, 0, 0, 0], cl: cm.cl, box: [w, h, d, r] }); const vk = "sv" + [w, h, r].map(v => (+v).toFixed(1)).join("_"); E.mesh(vk, () => Mock3D.slabMesh(w - 0.8, h - 0.8, 0.04, Math.max(0.4, r - 0.4), 0)); item(vk, "front", sf, { kind: 16, layer: 2, cast: 1, p: [0, 0, 0, 0], cl: cm.cl, box: [w, h, d, r] }); }
        return sf;
      };
      /* the card held inside a clear solid: its edges show it, mirrored */
      const inside = (slot, cx, cy, cz) => slot < 0 ? {} : { card: [cx, cy, W / 2, H / 2], cz: cz || 0, tex: [E.tex("s" + slot + "f"), E.tex("s" + slot + "b")] };
      /* a holder made of two halves, whole or taken apart (exploded view): the halves slide away from the card along its axis */
      const halves = (f, w, h, d, r, bev, mk) => { if (EX < 0.004) return slab(f, 0, 0, 0, w, h, d, r, bev, { all: clr(...mk(true)) }); for (const s of [1, -1]) slab(f, 0, 0, s * (d / 4 + 0.05 + EX * 34), w, h, d / 2 - 0.1, r, Math.min(bev, d * 0.14), { all: clr(...mk(false)) }); };
      const box = (f, x, y, z, w, h, d, mat, only) => { const bf = frame(f, x, y, z); for (const name of only || ["front", "back", "left", "right", "top", "bottom"]) { const m = typeof mat === "function" ? mat(name) : mat; if (!m) continue; const [ff, fw, fh] = faceF(bf, name, w, h, d); quad(ff, 0, 0, 0, fw, fh, m); } return bf; };
      const ec = E.edge;
      const card = (f, x, y, z, slot, gloss = 1) => {
        const sf = slab(f, x, y, z, W, H, T, R, 0, { front: { kind: 0, tex: E.tex("s" + slot + "f"), p: [gloss, 0, 0, 0] }, back: { kind: 0, tex: E.tex("s" + slot + "b"), p: [gloss, 0, 0, 0] }, side: { kind: 6, color: [ec.rgb[0], ec.rgb[1], ec.rgb[2], 1], p: [ec.metal, 1, ec.core, 0] } });
        if (!slots[slot]) slots[slot] = { c: sf.o, r: sf.x, u: sf.y, n: sf.z }; return sf;
      };
      /* a card that can bend: the same size and thickness as the other, drawn as a sheet */
      const edgeM = n => ({ kind: 6, color: [ec.rgb[0], ec.rgb[1], ec.rgb[2], 1], p: [ec.metal, n || 1, ec.core, 0] });
      const sheet = (f, x, y, z, w, h, d, r, bend, m, o2) => { const sf = frame(f, x, y, z); Q.push({ leaf: true, W: w, H: h, R: r, T: d, nx: 12, ny: 5, f: sf, bend, front: m.front, back: m.back, side: m.side, ...o2 }); return sf; };
      const flex = (f, x, y, z, slot, bend, o2) => { const sf = sheet(f, x, y, z, W, H, T, R, bend, { front: { kind: 0, tex: E.tex("s" + slot + "f"), p: [1, 0, 0, 0] }, back: { kind: 0, tex: E.tex("s" + slot + "b"), p: [1, 0, 0, 0] }, side: edgeM(1) }, o2); if (!slots[slot]) slots[slot] = { c: sf.o, r: sf.x, u: sf.y, n: sf.z }; return sf; };
      const pile = (f, x, y, z, n, slot) => { const d = n * T, sf = slab(f, x, y, z, W, H, d, R, 0, { front: { kind: 0, tex: E.tex("s" + slot + "f"), p: [1, 0, 0, 0] }, back: { kind: 0, tex: E.tex("s" + slot + "b"), p: [1, 0, 0, 0] }, side: edgeM(n) }); if (!slots[slot]) slots[slot] = { c: pt(sf, 0, 0, d / 2), r: sf.x, u: sf.y, n: sf.z }; return sf; };
      const mix = (a, b, k) => a + (b - a) * k, sg = (t, a, b) => clampN((t - a) / (b - a), 0, 1), sm = v => v * v * (3 - 2 * v), sm2 = v => v * v * v * (v * (v * 6 - 15) + 10);
      const floor = (y, radius) => { floorY = y; quad(frame(ROOT, 0, y, 0, 0, -90, 0), 0, 0, 0, radius * 2.4, radius * 2.4, { kind: 5, layer: 0, clip: 0, color: [E.floor.color[0], E.floor.color[1], E.floor.color[2], 1], p: [E.floor.pool || 0, 0, radius, E.floor.style] }); };
      const contact = (x, z, w, d, rot = 0, a = 0.5, blur = 2.4) => { for (const [k, bl] of [[0.62, blur * 2.4], [0.85, Math.min(blur, 1.4)]]) contact1(x, z, w, d, rot, a * k, bl); }; /* a wide pale shade, and a narrow dark one right under the edge: the eye reads from it that the object is resting */
      const contact1 = (x, z, w, d, rot, a, blur) => { quad(frame(ROOT, x, floorY + 0.2, z, rot, -90, 0), 0, 0, 0, w + blur * 2.4, d + blur * 2.4, { kind: 3, layer: 1, rad: Math.min(w, d) / 2 + blur * 1.2, color: [0, 0, 0, a * E.floor.shadow], p: [blur, 0, 0, 0] }); };
      const ring = (f, x, y, z, w, h, d, ro, band, ri, m) => { const key = "f" + [w, h, d, ro, band, ri].map(v => (+v).toFixed(2)).join("_"); E.mesh(key, () => Mock3D.frameMesh(w, h, d, ro, band, ri)); const sf = frame(f, x, y, z); const mm = (m.front || m.side || m.all) ? m : { all: m }; for (const g of ["front", "back", "side", "inner"]) { const q = mm[g] || mm.all; if (q) item(key, g, sf, (q.kind === 1 && q.p[1] < 0 && (g === "front" || g === "back")) ? { ...q, size: [w, h] } : { ...q }); } return sf; };
      const poly = (f, pts, d, mats) => { const key = "g" + pts.flat().map(v => (+v).toFixed(1)).join("_") + "_" + d; E.mesh(key, () => Mock3D.polyMesh(pts, d)); for (const g of ["front", "back", "side"]) { const mm = mats[g] || mats.all; if (mm) item(key, g, f, { ...mm }); } };
      const rod = (P, Q, dia, m) => { const V = Mock3D.V; const z = V.norm(V.sub(Q, P)); let x = V.cross([0, 1, 0], z); if (Math.hypot(x[0], x[1], x[2]) < 1e-3) x = [1, 0, 0]; x = V.norm(x); const y = V.cross(z, x); return slab({ o: [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, (P[2] + Q[2]) / 2], x, y, z }, 0, 0, 0, dia, dia, Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]), dia / 2, Math.min(0.4, dia * 0.3), { all: m }); };
      /* a solid modelled in Blender: one material per named face ("wall" stands for the four sides) */
      const model = (f, name, size, mats, flat) => { const key = "b" + name + (size ? size.map(v => (+v).toFixed(2)).join("_") : "") + (flat ? "f" : ""); E.mesh(key, () => Shapes.get(name, size, flat)); const dim = size || Shapes.size(name); for (const g of ["cap", "under", "pz", "nz", "px", "nx", "front", "back", "turn", "side", "rim", "top", "edge", "inner"]) { const m = mats[g] || (/^[pn][xz]$/.test(g) ? mats.wall : null); if (m) item(key, g, f, { size: [/x$/.test(g) ? dim[2] : dim[0], /^[pn][xz]$/.test(g) ? dim[1] : dim[2]], ao: 1, ...(m.kind === 1 && /inner|edge|side|rim|turn/.test(g) && m.p[1] ? { ...m, p: [m.p[0], 0, 0, m.p[3]] } : m) }); } return f; };
      const cyl = (f, x, y, z, dia, len, m) => slab(f, x, y, z, dia, dia, len, dia / 2, Math.min(0.4, len * 0.3), { all: m });
      /* magnetic holder (one-touch), after the maker's sheet for the 35 pt holder: 73 x 109.5 x 7.9 mm outside (2-7/8 x 4-5/16 x 5/16 in), 64 x 90 mm well, for a standard card */
      const oneTouch = (f, x, y, z, slot) => {
        const OW = W + 10, OH = H + 21.5, OD = 7.9, cy = -2.2, ww = W + 0.6, wh = H + 1.2; const bf = frame(f, x, y, z);
        /* two moulded halves that meet in the middle; what shows of the mould is the wall of the well, the step around the lid and the seat of the magnet */
        halves(bf, OW, OH, OD, 2.4, 0.5, one => ["ps", { ...(one ? inside(slot, 0, cy) : {}), at: [0, cy, W / 2, H / 2], win: 0.6, seam: one ? 1 : 0, steps: [[[0, cy, ww / 2 + 0.45, wh / 2 + 0.45], [2, 0.42, 0.55, 0], one ? OD / 2 - 0.4 : 0.6], [[0, 0, OW / 2 - 2.1, OH / 2 - 2.1], [1.6, 0.3, -0.4, 0]], [[0, OH / 2 - 5.2, 2.5, 2.5], [2.5, 0.28, 0.5, 0]]] }]);
        /* magnet: a gold disc with a dark core, set in the top bar */
        const my = OH / 2 - 5.2, mz = EX > 0.004 ? 34 * EX + OD / 4 : 0; for (const s of mz ? [1, -1] : [1]) cyl(bf, 0, my, s * mz, 2.7, mz ? 1.6 : 3.4, metal(GOLD, 0.9));
        for (const s of [1, -1]) { const mf = mz ? mz + 0.86 : 1.76, ff = s > 0 ? frame(bf, 0, 0, mf) : flipF(frame(bf, 0, 0, -mf)); quad(ff, 0, my, 0, 2.5, 2.5, { ...metal([0.98, 0.83, 0.42], 0.95), rad: 1.25, layer: 3, cast: 0 }); quad(ff, 0, my, 0.03, 0.95, 0.95, { ...solid([0.33, 0.24, 0.1], 0.5), rad: 0.475, layer: 3, cast: 0 }); }
        if (slot >= 0) card(bf, 0, cy, 0, slot); return [OW, OH, OD];
      };
      /* soft sleeve, rigid toploader or semi-rigid holder, centred on its frame; slot < 0 leaves it empty */
      /* outside sizes for a 63 x 88 mm card: soft sleeve 66.7 x 92.1 (2-5/8 x 3-5/8 in), semi-rigid 84.1 x 123.8 with a 12.7 mm lip (Card Saver 1), toploader 76.2 x 103.2 with a 69.9 x 98.4 pocket (BCW 3 x 4).
         Thicknesses are not published: 1.0 for the semi-rigid is a retail figure, 1.5 for the toploader is two 0.305 mm panels plus a 35 pt gap */
      const holderDims = kind => kind === "sleeve" ? [W + 3.7, H + 4.1, 0.55] : kind === "semi" ? [W + 21.1, H + 35.8, 1] : [W + 13.2, H + 15.2, 1.5];
      const holder = (f, x, y, z, kind, slot) => {
        const [TW, TH, TD] = holderDims(kind); const matte = kind === "sleeve" && o.finish === "matte"; let fr, bk, base;
        const ownB = (E.art && E.art["sleeve.back"]) || (o.tint && o.tint !== "clear"), pocket = (inset, bottom, top) => (w, h) => [[[0, (bottom - top) / 2, w / 2 - inset, h / 2 - (bottom + top) / 2], [1.2, 0.34, 0.5, 0]]]; let sf;
        if (kind === "sleeve") { base = 1.2; fr = clr("film", { own: true, blur: matte ? 0.4 : 0, veil: matte ? 0.05 : 0.012, band: [0, 10, TW / 2 - 1.5, TH / 2 + 8.8], steps: pocket(1.5, 1.2, -3) }); bk = (E.art && E.art["sleeve.back"]) ? { kind: 0, tex: E.tex("sleeveb"), p: [matte ? 0.15 : 0.7, 0, 0, 0] } : (o.tint && o.tint !== "clear") ? solid(HEX(o.tint), matte ? 0.04 : 0.4) : fr;
          sf = slab(f, x, y, z, TW, TH, TD, 0.9, 0, { front: fr, back: bk, side: ownB ? solid(o.tint && o.tint !== "clear" ? HEX(o.tint) : [0.5, 0.5, 0.54], 0.3) : fr }); if (o.double) { const inn = clr("film", { own: true, shell: 1, blur: 0.05, steps: pocket(0.7, 0.6, -3) }); slab(sf, 0, -TH / 2 + base + H / 2 + 0.4, 0, W + 1.4, H + 1.4, 0.42, 0.6, 0, { front: { ...inn, box: [W + 1.4, H + 1.4, 0, 0.6] } }); } }
        /* semi-rigid: a thin supple shell whose front stops 12.7 mm lower than its back, so that the card can be pushed out. Toploader: two panels of rigid PVC welded on three sides; PVC is slightly blue, which shows in its edges */
        else if (kind === "semi") { base = 3.2; sf = slab(f, x, y, z, TW, TH, TD, 3, 0.15, { all: clr("pvc", { own: true, wave: 0.05, dense: 0.8, band: [0, 10, TW / 2 - 2, TH / 2 + 8.4], steps: pocket(2, 1.6, 12.7), ...inside(slot, 0, -TH / 2 + base + H / 2) }) }); }
        else { base = 4.8; sf = slab(f, x, y, z, TW, TH, TD, 2.5, 0.2, { all: clr("pvc", { own: true, col: "", band: [0, 10, TW / 2 - 3.15, TH / 2 + 6.85], steps: (w, h) => [[[0, 3, w / 2 - 3.15, h / 2 + 0.2], [1.4, 0.5, 0.42, 0]], [[0, 0, w / 2 - 0.9, h / 2 - 0.9], [1.8, 0.3, 0.3, 0]]], ...inside(slot, 0, -TH / 2 + base + H / 2) }) }); }
        if (slot >= 0) card(sf, 0, -TH / 2 + base + H / 2, 0, slot); return [TW, TH, TD];
      };
      /* graded slab: a clear body recessed inside a raised rim, the label sealed inside its compartment above the card well. guard: silicone bumper, magnetic metal frame or soft sleeve */
      const graded = (f, x, y, z, slot, so, lean = 0, guard = "") => {
        const [SW, SH, SD, SR] = slabDims(so, W, H); const LH = labelH(so, W, H); const cy = -13.25, ly = SH / 2 - 6 - LH / 2; const gy = guard === "bumper" ? 1.7 : guard === "metal" ? 2.5 : 0;
        const bf = frame(frame(f, x, y, z, 0, lean, 0), 0, SH / 2 + gy, 0);
        /* two injected halves welded all round (a frosted line), a raised rim, a window for the label and the well of the card */
        halves(bf, SW, SH, SD, SR, 0.55, one => ["ps", { ...(one ? inside(slot, 0, cy) : {}), at: [0, cy, W / 2, H / 2], at2: [0, ly, (SW - 9) / 2, LH / 2], win: 0.8, seam: one ? 1 : 0, steps: [[[0, 0, SW / 2 - 2.7, SH / 2 - 2.7], [Math.max(0.8, SR - 1.7), 0.42, -0.6, 0]], [[0, cy, (W + 4.6) / 2, (H + 4.6) / 2], [2.6, 0.36, 0.5, 0], one ? SD / 2 - 0.4 : 0.5], [[0, ly, (SW - 9) / 2 + 0.5, LH / 2 + 0.5], [1.4, 0.3, 0.45, 0], one ? SD / 2 - 0.5 : 0.5], [[0, 0, SW / 2 - 1.5, SH / 2 - 1.5], [Math.max(0.8, SR - 1), 0.22, 0, 0.3]]] }]);
        if (so.format === "sgc") quad(bf, 0, 0, -0.3, SW - 6.5, SH - 6.5, { ...solid([0.03, 0.03, 0.035], 0.1), rad: 2 });
        /* the label is inside the slab, on both faces of a thin insert */
        for (const s of [1, -1]) quad(s > 0 ? frame(bf, 0, 0, 0.45) : flipF(frame(bf, 0, 0, -0.62)), 0, ly, 0, SW - 9, LH, { kind: 7, tex: E.tex(s > 0 ? "label" + slot : "labelb" + slot), rad: 1.2, cull: true, layer: 3 });
        card(bf, 0, cy, 0, slot);
        if (guard === "bumper") {
          const c1 = HEX(so.gcolor || "#d0202a"), fin = so.gfinish || "", bm = solid(c1, fin.indexOf("glit") >= 0 ? 0.42 : 0.24);
          if (fin) { const c2 = fin.indexOf("grad") >= 0 ? HEX(so.gcolor2 || "#7a3fd0") : c1; bm.p = [bm.p[0], pt(bf, 0, -(SH + 3.4) / 2, 0)[1], 1 / (SH + 3.4), 0]; bm.uv = [c2[0], c2[1], c2[2], fin === "grad" ? 2 : fin === "glit" ? 3 : 4]; }
          ring(bf, 0, 0, 0, SW + 3.4, SH + 3.4, SD + 1.8, 4.2, 4.3, 2.7, bm);
        }
        else if (guard === "metal") { const mc = HEX(so.gcolor || "#1b1b1f"); ring(bf, 0, 0, 0, SW + 5, SH + 5, SD + 2.2, 3.2, 5.6, 1.6, metal([mc[0] * 0.8 + 0.12, mc[1] * 0.8 + 0.12, mc[2] * 0.8 + 0.12], 0.75)); for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) cyl(bf, sx * (SW / 2 - 0.2), sy * (SH / 2 - 0.2), 0, 3, SD + 3, metal(STEEL, 0.85)); }
        else if (guard === "sleeve") slab(bf, 0, 2, 0, SW + 3.5, SH + 8, SD + 0.9, 2.2, 0, { all: clr("film", { own: true, shell: 1 }) });
        return [SW, SH, SD, gy];
      };
      const pillow = (f, x, y, z, w, h, depth, crimp, open, front, back, light) => {
        const key = "p" + [w, h, depth, crimp, +open || 0, light ? 1 : 0].map(v => (+v).toFixed(2)).join("_"); E.mesh(key, () => Mock3D.pillowMesh(w, h, depth, crimp, open, light)); const pf = frame(f, x, y, z);
        item(key, "front", pf, { kind: 9, tex: front, size: [w, h], p: [1, crimp / h, 0, 1] }); item(key, "back", pf, { kind: 9, tex: back, size: [w, h], p: [1, crimp / h, 0, 1] }); return pf;
      };
      let ext = [W * 1.7, H * 1.45], cam = { yaw: -20, pitch: 8 }, target = [0, 0, 0], caption = "", scenePack = null;

      if (id === "card") {
        floor(-H / 2 - 6, 300); card(frame(ROOT, 0, 0, 0, 0, -5, 0), 0, 0, 0, 0);
        caption = `Carte seule · ${W} × ${H} mm · épaisseur 0,33 mm`;
      } else if (id === "fan") {
        const n = clampN(o.count || 5, 2, 9); const spread = Math.min(15, 64 / (n - 1)); const piv = -H * 1.55; const G = frame(ROOT, 0, 0, 0, 0, -8, 0);
        const amax = (n - 1) / 2 * spread * D; const drop = Math.abs(piv) * (1 - Math.cos(amax)) + (W / 2) * Math.sin(amax); const span = 2 * (Math.abs(piv) * Math.sin(amax) + (W / 2) * Math.cos(amax) + (H / 2) * Math.sin(amax));
        floor(-(H / 2) * Math.cos(amax) - drop - 5, 340);
        for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * spread; card(frame(G, 0, piv, (i - (n - 1) / 2) * 1.1, 0, 0, -a), 0, -piv, 0, i); }
        ext = [span + 30, H * 1.5 + drop]; target = [0, -drop * 0.35, 0]; cam = { yaw: -14, pitch: 8 }; caption = `Éventail · ${n} cartes`;
      } else if (id === "row") {
        const n = clampN(o.count || 4, 2, 7), gap = 10, total = n * W + (n - 1) * gap; floor(-H / 2 - 5, 380);
        for (let i = 0; i < n; i++) { const t = i - (n - 1) / 2; card(frame(ROOT, t * (W + gap), 0, -t * t * 3.2, -t * 7, -5, 0), 0, 0, 0, i); }
        ext = [total + 36, H * 1.4]; cam = { yaw: -10, pitch: 7 }; caption = `Rangée · ${n} cartes`;
      } else if (id === "stack") {
        const N = clampN(o.pile || 30, 2, 150), th = N * T, k = clampN(o.loose === undefined ? 2 : o.loose, 0, 3); floor(0, 340);
        const rnd = i => { const v = Math.sin(i * 127.1 + N * 3.7) * 43758.5453; return v - Math.floor(v); }; const tidy = o.tidy === "1";
        const parts = []; let left = N, pi = 0; while (left > 0) { const top = left <= 3; const n = top ? 1 : Math.max(1, Math.min(left - 3, Math.round((N > 40 ? 5 : 2) + rnd(pi + 9) * (N > 40 ? 9 : 4)))); parts.push(n); left -= n; pi++; }
        let z0 = 0, G = null; parts.forEach((n, i) => {
          const amp = tidy ? 0.12 : (n === 1 ? 1 : 0.55); const dx = (rnd(i) - 0.5) * 2 * amp, dy = (rnd(i + 31) - 0.5) * 2 * amp, rot = (rnd(i + 57) - 0.5) * (tidy ? 0.3 : n === 1 ? 3.2 : 1.5); const d = n * T - 0.012;
          G = frame(ROOT, dx, z0 + n * T / 2, dy, 14 + rot, -90, 0); z0 += n * T;
          slab(G, 0, 0, 0, W, H, d, R, 0, { front: { kind: 0, tex: E.tex("s0f"), p: [1, 0, 0, 0] }, back: { kind: 0, tex: E.tex("s0b"), p: [1, 0, 0, 0] }, side: { kind: 6, color: [ec.rgb[0], ec.rgb[1], ec.rgb[2], 1], p: [ec.metal, n, ec.core, 0] } });
        });
        slots[0] = { c: pt(G, 0, 0, T / 2), r: G.x, u: G.y, n: G.z }; contact(0, 0, W + 1, H + 1, 14, 0.5, 2.6);
        const loose = [[W * 1.02, H * 0.3, -22], [-W * 0.98, H * 0.36, 17], [W * 0.15, H * 1.02, 82]];
        for (let i = 0; i < k; i++) { const [x, z, r] = loose[i]; card(frame(ROOT, x, T / 2 + 0.05 + i * 0.36, z, r, -90, 0), 0, 0, 0, i + 1); contact(x, z, W, H, r, 0.3, 1.6); }
        ext = [W * (k ? 3.9 : 2.1), H * (k > 2 ? 3.0 : k ? 2.5 : 1.9)]; target = [0, th / 2, k > 2 ? H * 0.45 : k ? H * 0.22 : 0]; cam = { yaw: -20, pitch: 42 };
        caption = `Pile · ${N} cartes · ${th.toFixed(1).replace(".", ",")} mm d'épaisseur`;
      } else if (id === "binder") {
        /* ring binder lying on the table; t = 0 closed, 1 open. The spine swings 90 degrees and the front cover 180 degrees. Each sheet holds nine cards per side and turns around the rings. */
        const t = clampN(E.anim && E.anim.open !== undefined ? E.anim.open : 1, 0, 1); const [gc, gr] = binderGrid(o), NP = gc * gr; const { g, pw, ph, mL, PW, PH, CW, CH, S } = binderDims(W, H, gc, gr); const bt = 3;
        const col = HEX(o.color || "#1c1f29"), inner = [col[0] * 0.55 + 0.1, col[1] * 0.55 + 0.1, col[2] * 0.55 + 0.1]; floor(0, 640);
        const TF = frame(ROOT, (CW + S) / 2 * t, 0, 0, 0, -90, 0);  const leather = solid(col, 0.28, 1, [1.4, 0.07]), lining = solid(inner, 0.08, 1, [2.2, 0.05]);
        const board = (f, w, front, sewn) => { model(f, "board", [w, bt, CH], { front, back: lining, turn: leather, side: leather }, true); if (!sewn) return; const k = "sew" + [w, CH].map(v => v.toFixed(1)).join("_"); E.mesh(k, () => Mock3D.stitchMesh(w - 10, CH - 10, 2.5, 4.1, 3.1, 0.85, 0.5)); item(k, "all", frame(f, 0, 0, bt / 2 - 0.62), solid([col[0] * 0.6 + 0.3, col[1] * 0.6 + 0.3, col[2] * 0.6 + 0.3], 0.1)); };
        board(flipF(frame(TF, 0, 0, bt / 2)), CW, leather);                                   // back cover, inner face up
        const ths = (90 + 90 * t) * D, thc = 180 * t * D; const A = [-CW / 2, bt / 2]; const sx = Math.cos(ths), sz = Math.sin(ths); const Bp = [A[0] + S * sx, A[1] + S * sz];
        const hinge = (cx, cz, ex, ez) => ({ o: pt(TF, cx, 0, cz), x: dir(TF, [ex, 0, ez]), y: dir(TF, [0, 1, 0]), z: dir(TF, [-ez, 0, ex]) });
        board(hinge(A[0] + S / 2 * sx, A[1] + S / 2 * sz, sx, sz), S, { kind: 0, tex: E.tex("bspine"), p: [0.5, 0, 0, 0] }, t < 0.985);
        const cx2 = Math.cos(thc), cz2 = Math.sin(thc); const cf = hinge(Bp[0] + CW / 2 * cx2, Bp[1] + CW / 2 * cz2, cx2, cz2);
        board(cf, CW, { kind: 0, tex: E.tex("bcover"), p: [0.5, 0, 0, 0] }, t < 0.985);
        /* the steel strip of the mechanism, riveted to the board, under the rings */ slab(TF, -CW / 2 + 6.4, 0, bt + 0.24, 8.6, PH * 0.84, 0.5, 4.2, 0.2, { all: metal(STEEL, 0.75) }); for (const yy of [-PH * 0.39, PH * 0.39]) cyl(TF, -CW / 2 + 6.4, yy, bt + 0.56, 4.4, 0.22, metal([0.7, 0.72, 0.76], 0.95));
        const rk = "ring"; E.mesh(rk, () => Mock3D.ringMesh(12, 1.1, 0, 360));
        for (const yy of [-PH * 0.33, 0, PH * 0.33]) item(rk, "all", { o: pt(TF, -CW / 2 + 12, yy, bt + 10.5), x: dir(TF, [1, 0, 0]), y: dir(TF, [0, 0, 1]), z: dir(TF, [0, -1, 0]) }, metal(STEEL, 0.9));
        const sheets = clampN(Math.round(o.sheets || 2), 1, 3); const pg = t > 0.985 ? clampN(E.anim && E.anim.page !== undefined ? E.anim.page : 0, 0, sheets) : 0; const K = Math.min(sheets, Math.floor(pg + 1e-6)), fr = pg - K;
        const xr = -CW / 2 + 11, z0 = bt + 1.65 /* above the steel strip */, ox = PW / 2 + 1.1 /* nothing of the page lies behind its hinge: it would dip into the next one */; const sheetM = back => ({ kind: 0, tex: E.tex("bsheet"), p: [0.55, 0, 0, 0], ...(back ? { uv: [1, 1, -1, -1] } : {}) }), sheetE = { kind: 6, color: [0.07, 0.07, 0.08, 1], p: [0, 1, 0, 0] }, filmM = back => ({ kind: 7, tex: E.tex("bfilm"), color: [1, 1, 1, 1], ...(back ? { uv: [1, 1, -1, -1] } : {}) });
        for (let k = sheets - 1; k >= 0; k--) {
          const a = k < K ? 1 : k === K ? fr : 0, e = eio(a), phi = Math.PI * e; const zr = z0 + (sheets - 1 - k) * 1.7, zl = z0 + k * 1.7 + 0.3; const SF = hinge(xr, zr + (zl - zr) * e, Math.cos(phi), Math.sin(phi));
          /* a page being turned bends: its free edge drags behind in the air, never lower than the page it leaves or the one it reaches */
          const lag = Math.min(1.15 * Math.sin(Math.PI * e), 0.86 * phi), kc = lag > 1e-3 ? -lag / PW : 0, on = u => { if (!kc) return frame(SF, u, 0, 0); const th = kc * u; return frame(SF, Math.sin(th) / kc, 0, (1 - Math.cos(th)) / kc, -th / D, 0, 0); }, bend = kc ? { k: kc, a: 0, c: 0, s: 0 } : null;
          const at = (u, v, h, w2, h2, m, nx) => { const bf = on(u); Q.push({ leaf: true, W: w2, H: h2, R: 0.8, T: 0.16, nx: nx || 6, ny: 1, f: frame(bf, 0, v, h), bend, ...m }); };
          const showF = (k === K && a < 1) || (k === K + 1 && fr > 0), showB = k === K - 1 || (k === K && fr > 0), nearF = k >= K - 1 && k <= K + 1, nearB = k >= K - 2 && k <= K;
          at(ox, 0, 0, PW, PH, { front: sheetM(false), back: sheetM(true), side: sheetE }, 14);
          for (let r = 0; r < gr; r++) for (let c = 0; c < gc; c++) {
            const px = cc => ox - PW / 2 + mL + g + pw / 2 + cc * (pw + g), cy = PH / 2 - g - ph / 2 - r * (ph + g);
            const put = (cc, side, slot, seen) => { const bf = on(px(cc)), cf = side > 0 ? frame(bf, 0, cy - 0.5, 0.42) : flipF(frame(bf, 0, cy - 0.5, -0.42)); if (seen) { Q.push({ leaf: true, W, H, R, T: 0.3, nx: 6, ny: 4, f: cf, bend: bend ? { ...bend, k: bend.k * side } : null, front: { kind: 0, tex: E.tex("s" + slot + "f"), p: [1, 0, 0, 0] }, side: edgeM(1), cast: 0 }); slots[slot] = { c: cf.o, r: cf.x, u: cf.y, n: cf.z }; } else slots[slot] = { c: cf.o, r: cf.x, u: cf.y, n: cf.z, warm: true }; };
            if (showF) put(c, 1, k * 2 * NP + r * gc + c, true); else if (nearF) put(c, 1, k * 2 * NP + r * gc + c, false);
            if (showB) put(gc - 1 - c, -1, k * 2 * NP + NP + r * gc + c, true); else if (nearB) put(gc - 1 - c, -1, k * 2 * NP + NP + r * gc + c, false);
          }
          /* the clear film of the pockets, with its welds: one sheet per side */
          if (showF) at(ox, 0, 0.86, PW, PH, { front: filmM(false), cast: 0, layer: 4 }, 14); if (showB) { const bf = flipF(frame(on(ox), 0, 0, -0.86)); Q.push({ leaf: true, W: PW, H: PH, R: 0.8, T: 0.16, nx: 14, ny: 1, f: bf, bend: bend ? { ...bend, k: -bend.k } : null, front: filmM(true), cast: 0, layer: 4 }); }
        }
        contact(TF.o[0], 0, CW, CH, 0, 0.5, 3);
        ext = [CW + (CW + S) * t + 50, (CH + 60) * 0.9 + S * (1 - t)]; target = [0, 10 + S * 0.3 * (1 - t), 8]; cam = { yaw: 0, pitch: 52 };
        caption = t < 0.5 ? "Classeur à anneaux, fermé" : `Classeur à anneaux · ${sheets} feuillet${sheets > 1 ? "s" : ""} de ${2 * NP} pochettes · double page ${K + 1} / ${sheets + 1}`;
      } else if (id === "sleeve" || id === "toploader" || id === "semi") {
        const [TW, TH, TD] = holderDims(id); floor(0, 320); const fx = v => String(+v.toFixed(1)).replace(".", ",");
        holder(frame(ROOT, 0, TH / 2 + 0.3, 0, 0, -5, 0), 0, 0, 0, id, 0); contact(0, 0, TW, TD + 1.5, 0, 0.42, 1.8); ext = [TW * 1.7, TH * 1.45]; target = [0, TH * 0.5, 0];
        caption = id === "sleeve" ? `Pochette souple · ${fx(TW)} × ${fx(TH)} mm` : id === "semi" ? `Étui semi-rigide · ${fx(TW)} × ${fx(TH)} mm · envoi en gradation` : `Toploader rigide · ${fx(TW)} × ${fx(TH)} mm`;
      } else if (id === "onetouch") {
        const OW = W + 10, OH = H + 21.5, OD = 7.9; floor(0, 300);
        oneTouch(frame(ROOT, 0, OH / 2 + 0.2, 0, 0, -4, 0), 0, 0, 0, 0); contact(0, 0, OW * 0.98, OD + 2, 0, 0.5); ext = [OW * 1.7, OH * 1.45]; target = [0, OH * 0.5, 0]; cam = { yaw: -22, pitch: 8 };
        caption = `Boîtier magnétique · ${String(OW).replace(".", ",")} × ${String(OH).replace(".", ",")} × 7,9 mm · logement ${Math.round(W + 0.6)} × ${Math.round(H + 1.2)} mm`;
      } else if (id === "stand") {
        const top = o.inside === "toploader"; const [OW, OH, OD] = top ? holderDims("toploader") : [W + 10, H + 21.5, 7.9]; const model = o.model || "easel"; floor(0, 340); const ac = acryl(); let name = "";
        /* the holder leans back by a degrees, its bottom edge centred at height y0 and depth z0 */
        const put = (y0, z0, a) => { const HF = frame(ROOT, 0, y0 + (OH / 2) * Math.cos(a * D), z0 - (OH / 2) * Math.sin(a * D), 0, -a, 0); if (top) holder(HF, 0, 0, 0, "toploader", 0); else oneTouch(HF, 0, 0, 0, 0); return HF; };
        if (model === "block") {
          const bw = OW + 26, bd = 36, bh = 16; slab(frame(ROOT, 0, bh / 2, 0, 0, -90, 0), 0, 0, 0, bw, bd, bh, 4, 1.1, acryl({ steps: [[[0, -1.4, (OW + 1.6) / 2, (OD + 1.4) / 2], [1, 0.5, 0.7, 0]]] }));
          put(bh - 9, 2.4, 8); contact(0, 0, bw, bd, 0, 0.45); name = "Socle en acrylique à rainure";
        } else if (model === "wood") {
          const wd = { all: woodM([0.66, 0.47, 0.28], 0.22, 0.36, true) }, bw = OW + 16; slab(frame(ROOT, 0, 2, -3, 0, -90, 0), 0, 0, 0, bw, 50, 4, 2.5, 0.6, wd); slab(frame(ROOT, 0, 12, -18, 0, -90, 0), 0, 0, 0, bw, 22, 16, 2.5, 1, wd); slab(frame(ROOT, 0, 8.5, 13.5, 0, -90, 0), 0, 0, 0, bw, 13, 9, 2.5, 1, wd);
          put(4.2, 7 - OD / 2 - 0.4 + 1, 12); contact(0, -3, bw, 50, 0, 0.5); name = "Chevalet en bois";
        } else if (model === "wire") {
          const a = 15, mt = metal(o.metal === "gold" ? GOLD : o.metal === "black" ? [0.07, 0.07, 0.08] : STEEL, o.metal === "black" ? 0.6 : 0.88), dia = 2.6, yA = OH * 0.8, zf = 12, ta = Math.tan(a * D), zA = zf - yA * ta, fx = OW * 0.4, lx = h => fx - (fx - 3) * (h / yA);
          for (const s of [1, -1]) { rod([s * fx, 0, zf], [s * 3, yA, zA], dia, mt); rod([s * fx * 0.82, 5, zf - 5 * ta], [s * fx * 0.82, 5, zf + 14], dia, mt); rod([s * fx * 0.82, 5, zf + 14], [s * fx * 0.82, 12, zf + 15.5], dia, mt); contact(s * fx, zf, 7, 7, 0, 0.3, 1.2); }
          rod([-lx(5), 5, zf - 5 * ta], [lx(5), 5, zf - 5 * ta], dia, mt); rod([-lx(yA * 0.55), yA * 0.55, zf - yA * 0.55 * ta], [lx(yA * 0.55), yA * 0.55, zf - yA * 0.55 * ta], dia, mt); rod([-4.5, yA, zA], [4.5, yA, zA], dia + 1, mt);
          const zr = zA - OH * 0.38; rod([0, yA, zA], [0, 0, zr], dia, mt); contact(0, zr, 7, 7, 0, 0.3, 1.2);
          put(5 + dia / 2 + 0.1, zf + (dia / 2 + OD / 2 + 0.3) / Math.cos(a * D) - (5 + dia / 2) * ta, a); name = "Chevalet trépied en métal";
        } else if (model === "led") {
          const bw = OW + 22, bd = 40, bh = 13, led = HEX(o.led || "#ffffff"); slab(frame(ROOT, 0, bh / 2, 0, 0, -90, 0), 0, 0, 0, bw, bd, bh, 4, 1, { all: solid([0.04, 0.04, 0.05], 0.5) });
          quad(frame(ROOT, 0, bh + 0.06, 2, 0, -90, 0), 0, 0, 0, OW + 2, OD + 2.6, { kind: 10, color: [led[0], led[1], led[2], 1], p: [1.5, 0, 0, 0], clip: 0, cast: 0, layer: 3 });
          const HF = put(bh - 1.5, 2, 6); for (const s of [1, -1]) quad(s > 0 ? frame(HF, 0, 0, OD / 2 + 0.5) : flipF(frame(HF, 0, 0, -OD / 2 - 0.5)), 0, -OH * 0.2, 0, OW, OH * 0.6, { kind: 10, layer: 4, color: [led[0], led[1], led[2], 1], p: [0.42, 2.2, 1, 0], clip: 0, cast: 0 });
          const lg = [0.2 + led[0] * 0.5, 0.2 + led[1] * 0.5, 0.2 + led[2] * 0.5]; for (const it of Q) if (it.layer >= 2 && it.kind !== 3 && it.kind !== 5) it.glow = lg; contact(0, 0, bw, bd, 0, 0.5); name = "Socle lumineux à LED";
        } else {
          /* folded acrylic easel: base plate, front ledge, back rest parallel to the holder */
          const a = 16, bw = OW + 16, bd = 64; slab(frame(ROOT, 0, 1.5, -10, 0, -90, 0), 0, 0, 0, bw, bd, 3, 5, 0.6, ac); slab(ROOT, 0, 3 + 5, 20.5, bw, 10, 3, 1.4, 0.6, ac);
          const HF = put(3.2, 18.6 - OD / 2 - 0.3, a); slab(HF, 0, -OH * 0.14, -OD / 2 - 1.8, OW * 0.66, OH * 0.72, 3, 5, 0.6, ac); contact(0, -10, bw, bd, 0, 0.45); name = "Chevalet en acrylique plié";
        }
        ext = [OW * 1.9, OH * 1.45]; target = [0, OH * 0.5, 0]; cam = { yaw: -24, pitch: 10 }; caption = `${name} · ${top ? "toploader" : "boîtier magnétique"}`;
      } else if (id === "slab") {
        const [SW, SH, SD, , name] = slabDims(o, W, H); const st = o.stand === true ? "acryl" : (o.stand || ""); floor(0, 340); let lean = -3, by = 0;
        if (st === "acryl") { lean = -12; by = 4; const ac = acryl(); slab(frame(ROOT, 0, 6, -5, 0, -90, 0), 0, 0, 0, 90, 36, 12, 3, 0.8, ac); contact(0, -5, 90, 36, 0, 0.45); }
        else if (st === "wood") { lean = -12; by = 4; const wd = { all: woodM([0.66, 0.47, 0.28], 0.22, 0.36, true) }; slab(frame(ROOT, 0, 2, -3, 0, -90, 0), 0, 0, 0, 90, 48, 4, 2.5, 0.6, wd); slab(frame(ROOT, 0, 4 + 8, -17, 0, -90, 0), 0, 0, 0, 90, 20, 16, 2.5, 1, wd); slab(frame(ROOT, 0, 4 + 4.5, 12.5, 0, -90, 0), 0, 0, 0, 90, 13, 9, 2.5, 1, wd); contact(0, -3, 90, 48, 0, 0.5); }
        const [, , , gy] = graded(ROOT, 0, by, 0, 0, o, lean, o.guard || ""); if (!st) contact(0, 0, SW * 0.98, SD + (o.guard ? 2 : 0), 0, 0.5);
        const fx = v => String(+v.toFixed(2)).replace(".", ","); ext = [Math.max(SW, st ? 96 : SW) * 1.6, (SH + gy * 2) * 1.3]; target = [0, SH * 0.5, 0];
        caption = `Slab ${name} · ${fx(SW)} × ${fx(SH)} × ${fx(SD)} mm` + (o.guard === "bumper" ? " · bumper silicone" + ((o.gfinish || "").indexOf("glit") >= 0 ? " pailleté" : "") + ((o.gfinish || "").indexOf("grad") >= 0 ? " dégradé" : "") : o.guard === "metal" ? " · cadre métallique magnétique" : o.guard === "sleeve" ? " · pochette souple" : "") + (st === "wood" ? " · chevalet en bois" : st === "acryl" ? " · support transparent" : ""); const tot = SD + (o.guard === "bumper" ? 1.8 : o.guard === "metal" ? 2.2 : o.guard === "sleeve" ? 0.9 : 0); if (st && tot > 9.5) caption += ` · rainure de 10 mm trop étroite : prévoir ${fx(Math.ceil(tot + 1))} mm`;
      } else if (id === "riser") {
        const [SW, SH, , , name] = slabDims(o, W, H); const TW = 3 * (SW + 12) + 10, dp = 38; floor(0, 520);
        /* two steps folded out of 3 mm plexiglass: a tread, a riser in front, a foot on each side */
        for (let k = 0; k < 2; k++) { const hk = 16 + k * 74, th = 3; slab(frame(ROOT, 0, hk - th / 2, -k * dp, 0, -90, 0), 0, 0, 0, TW, dp - 0.4, th, 2, 0.5, acryl()); slab(ROOT, 0, (hk - th) / 2 - 0.05, -k * dp + dp / 2 - th / 2 - 0.4, TW - 0.4, hk - th - 0.2, th, 1.2, 0.4, acryl()); for (const s of [1, -1]) slab({ o: [s * (TW / 2 - th / 2 - 0.4), (hk - th) / 2 - 0.05, -k * dp - 1.9], x: [0, 0, -s], y: [0, 1, 0], z: [s, 0, 0] }, 0, 0, 0, dp - 4.6, hk - th - 0.2, th, 1.2, 0.4, acryl());
          for (let i = 0; i < 3; i++) graded(ROOT, (i - 1) * (SW + 12), hk, -k * dp + 2, k * 3 + i, o, -7); }
        contact(0, -dp / 2, TW, dp * 2, 0, 0.45, 3); ext = [TW * 1.2, (SH + 96) * 1.2]; target = [0, (SH + 90) * 0.47, -dp / 2]; cam = { yaw: -18, pitch: 12 };
        caption = `Présentoir à gradins · 6 slabs format ${name}`;
      } else if (id === "wall9") {
        const [SW, SH, SD, , name] = slabDims(o, W, H); const gp = 9, bar = 16, dep = 24; const IW = 3 * SW + 4 * gp, IH = 3 * SH + 4 * gp, FW = IW + 2 * bar, FH = IH + 2 * bar; const fc = HEX(o.frame || "#16161a"); const wood = /^#(8a5a33|b98d5b)$/i.test(o.frame || ""); const G = frame(ROOT, 0, FH / 2, 0, 0, -4, 0); floor(-1, 820);
        ring(G, 0, 0, 0, FW, FH, dep, 2, bar, 0.5, (wood ? woodM(fc, 0.3, 0.36) : solid(fc, 0.35)));
        quad(G, 0, 0, -dep / 2 + 3, IW + 1, IH + 1, solid(HEX(o.mat || "#15161a"), 0.03, 1, [2.6, 0.07])); quad(flipF(frame(G, 0, 0, -dep / 2 + 0.5)), 0, 0, 0, IW + 1, IH + 1, solid([0.2, 0.17, 0.14], 0.02, 1, [0.6, 0.25]));
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) graded(frame(G, (c - 1) * (SW + gp), (1 - r) * (SH + gp) - SH / 2, -dep / 2 + 3.6 + SD / 2), 0, 0, 0, r * 3 + c, o, 0);
        contact(0, -8, FW, dep, 0, 0.5, 3); ext = [FW * 1.25, FH * 1.18]; target = [0, FH / 2, 0]; cam = { yaw: -20, pitch: 6 };
        caption = `Cadre mural 3 × 3 · ${Math.round(FW)} × ${Math.round(FH)} mm · 9 slabs format ${name}`;
      } else if (id === "led14") {
        const [SW, SH, SD, , name] = slabDims(o, W, H); const gp = 7, bar = 12, dep = 46, rowH = SH + 24; const IW = 7 * SW + 8 * gp, IH = 2 * rowH + 6, FW = IW + 2 * bar, FH = IH + 2 * bar; const G = frame(ROOT, 0, FH / 2, 0); floor(-1, 980); const led = HEX(o.led || "#ffffff");
        ring(G, 0, 0, 0, FW, FH, dep, 3, bar, 1, solid([0.035, 0.035, 0.04], 0.45));
        quad(G, 0, 0, -dep / 2 + 2, IW + 1, IH + 1, solid([0.075, 0.077, 0.088], 0.05)); quad(flipF(frame(G, 0, 0, -dep / 2 + 0.5)), 0, 0, 0, IW + 1, IH + 1, solid([0.05, 0.05, 0.055], 0.05));
        for (let r = 0; r < 2; r++) {
          const y0 = IH / 2 - 3 - r * (rowH + 3);
          quad(frame(G, 0, y0 - rowH, -1, 0, -90, 0), 0, 0, 0, IW, dep - 6, solid([0.06, 0.06, 0.07], 0.35));
          const strip = { kind: 10, color: [led[0], led[1], led[2], 1], p: [1.8, 0, 0, 0], clip: 0, cast: 0 }; const wash = (pw, k, flip) => ({ kind: 10, layer: 4, color: [led[0], led[1], led[2], 1], p: [pw, k, flip ? 1 : 0, 0], clip: 0, cast: 0 });
          slab(G, 0, y0 - 2.2, dep / 2 - 8, IW - 2, 4.4, 5, 1, 0, { all: solid([0.05, 0.05, 0.06], 0.4) });
          quad(G, 0, y0 - 3.4, dep / 2 - 5.45, IW - 8, 1.5, strip); quad(frame(G, 0, y0 - 4.45, dep / 2 - 8, 0, 90, 0), 0, 0, 0, IW - 8, 3.4, strip);
          quad(G, 0, y0 - rowH / 2, -dep / 2 + 2.3, IW, rowH, wash(0.5, 1.3)); quad(G, 0, y0 - rowH * 0.31, dep / 2 - 12, IW, rowH * 0.62, wash(0.1, 2.2));
          quad(frame(G, 0, y0 - rowH + 0.3, -1, 0, -90, 0), 0, 0, 0, IW, dep - 8, wash(0.16, 0.6));
          for (let c = 0; c < 7; c++) graded(frame(G, (c - 3) * (SW + gp), y0 - rowH + 0.4, -3), 0, 0, 0, r * 7 + c, o, -4);
        }
        quad(G, 0, 0, dep / 2 - 1.5, IW, IH, { ...pane(), cast: 0 }); contact(0, 0, FW, dep, 0, 0.5, 3);
        const lg = [0.25 + led[0] * 0.6, 0.25 + led[1] * 0.6, 0.25 + led[2] * 0.6]; for (const it of Q) if ((it.layer === undefined || it.layer >= 2) && it.kind !== 3 && it.kind !== 5) it.glow = lg;
        ext = [FW * 1.12, FH * 1.25]; target = [0, FH / 2, 0]; cam = { yaw: -16, pitch: 5 }; caption = `Vitrine LED · ${Math.round(FW)} × ${Math.round(FH)} × ${dep} mm · 14 slabs format ${name}`;
      } else if (id === "acryl1" || id === "acryl3" || id === "screw4") {
        const tri = id === "acryl3", s4 = id === "screw4", px = W + 18; /* single block: 94 x 130 mm, 12 mm thick as sold (a retail listing); 25.4 mm is the one-inch block. Bevelled blocks: 76.2 x 127 mm for 1/4 in, 88.9 x 147.6 mm for 1/2 in (BCW); the width of their bevel is not published. The triple block has no published size */
        /* 4-screw holder: the maker's sheet of the recessed one gives 79.4 x 130.2 x 6.35 mm for a standard card, polystyrene, brass screws */
        const th0 = +o.thick || (tri ? 20 : 12), bvl = !s4 && !tri && (th0 === 6.35 || th0 === 12.7) ? th0 : 0, BW = s4 ? W + 16.4 : tri ? 3 * W + 4 * 18 : bvl === 6.35 ? W + 13.2 : bvl ? W + 25.9 : W + 31, BH = s4 ? H + 42.2 : bvl === 6.35 ? H + 39 : bvl ? H + 59.6 : H + (tri ? 52 : 42), BD = s4 ? 6.35 : bvl || clampN(th0, 10, 40); const lit = o.led && !s4 ? HEX(o.led) : null, bh2 = lit ? 15 : 0; floor(-BH / 2 - bh2, tri ? 460 : 340);
        /* two polished plates, each hollowed by half a card, held by the screws */
        const cxs = tri ? [-px, 0, px] : [0]; const bf = ROOT; halves(bf, BW, BH, BD, s4 ? 2.5 : bvl ? 1 : 1.5, s4 ? 0.5 : bvl ? bvl * 0.3 : 0.9, one => [s4 ? "ps" : "pmma", { ...(one ? inside(tri ? 1 : 0, 0, 0) : {}), at: [0, 0, tri ? BW / 2 - 14 : W / 2, H / 2], win: 1.2, seam: one ? 1 : 0, pipe: lit ? lit.map(v => v * 0.55) : null, steps: cxs.map(cx => [[cx, 0, W / 2 + 0.7, H / 2 + 0.7], [R + 0.7, 0.3, 0.4, 0], one ? BD / 2 - 0.2 : 0.3]) }]);
        if (lit) { slab(frame(ROOT, 0, -BH / 2 - bh2 / 2, 0, 0, -90, 0), 0, 0, 0, BW + 12, BD + 20, bh2, 3, 1, { all: solid([0.04, 0.04, 0.05], 0.5) }); quad(frame(ROOT, 0, -BH / 2 + 0.25, 0, 0, -90, 0), 0, 0, 0, BW - 3, BD - 3, { kind: 10, color: [lit[0], lit[1], lit[2], 1], p: [1.6, 0, 0, 0], clip: 0, cast: 0, layer: 3 }); for (const s of [1, -1]) quad(s > 0 ? frame(bf, 0, 0, BD / 2 + 0.3) : flipF(frame(bf, 0, 0, -BD / 2 - 0.3)), 0, -BH * 0.19, 0, BW, BH * 0.62, { kind: 10, layer: 4, color: [lit[0], lit[1], lit[2], 1], p: [0.5, 2.2, 1, 0], clip: 0, cast: 0 }); quad(bf, 0, -BH / 2 + 1.2, BD / 2 + 0.35, BW - 2, 2.4, { kind: 10, layer: 4, color: [lit[0], lit[1], lit[2], 1], p: [1.5, 0, 0, 0], clip: 0, cast: 0 }); }
        cxs.forEach((cx, i) => { card(bf, cx, 0, 0, i); });
        const sx = BW / 2 - (s4 ? 6.4 : bvl ? 7 + bvl * 0.3 : 9), sy = BH / 2 - (s4 ? 6.4 : bvl ? 7 + bvl * 0.3 : 9), SM = s4 ? [0.86, 0.66, 0.32] : STEEL, hd = s4 ? 6.4 : bvl === 6.35 ? 7 : 9, hs = EX > 0.004 ? BD / 2 + EX * 62 : 0; for (const [x, y] of (tri ? [[-sx, sy], [0, sy], [sx, sy], [-sx, -sy], [0, -sy], [sx, -sy]] : [[-sx, sy], [sx, sy], [-sx, -sy], [sx, -sy]])) {
          if (hs) for (const s of [1, -1]) cyl(bf, x, y, s * (hs - BD * 0.22), 3, BD * 0.45, metal(SM, 0.85)); else cyl(bf, x, y, 0, 3, BD - 0.4, metal(SM, 0.85));
          for (const s of [1, -1]) { const hz = hs || BD / 2; cyl(bf, x, y, s * (hz + 0.55), hd, 1.5, metal(SM, 0.92)); const hf = s > 0 ? frame(bf, x, y, hz + 1.34) : flipF(frame(bf, x, y, -hz - 1.34)); quad(hf, 0, 0, 0, hd, hd, { kind: 4, layer: 3, color: [SM[0], SM[1], SM[2], 1], cull: true }); }
        }
        contact(0, 0, BW + (lit ? 12 : 0), BD + (lit ? 20 : 0), 0, 0.5); ext = tri ? [BW * 1.22, BH * 1.5] : [BW * 1.5, BH * 1.3]; target = [0, -bh2 / 2, 0]; cam = { yaw: tri ? -20 : -24, pitch: 8 };
        caption = s4 ? `Boîtier à quatre vis · ${String(BW).replace(".", ",")} × ${String(+BH.toFixed(1)).replace(".", ",")} × 6,35 mm · vis en laiton` : tri ? `Bloc acrylique triple · ${BW} × ${BH} × ${String(BD).replace(".", ",")} mm · 6 vis inox · format indicatif` : `Bloc en plexiglas${bvl ? " biseauté" : ""} · ${String(+BW.toFixed(1)).replace(".", ",")} × ${String(+BH.toFixed(1)).replace(".", ",")} × ${String(BD).replace(".", ",")} mm · 4 vis inox`; if (lit) { caption += " · socle lumineux"; const lg = [0.2 + lit[0] * 0.5, 0.2 + lit[1] * 0.5, 0.2 + lit[2] * 0.5]; for (const it of Q) if ((it.layer === undefined || it.layer >= 2) && it.kind !== 3 && it.kind !== 5) it.glow = lg; }
      } else if (id === "frame1" || id === "frame3") {
        /* picture frame: a moulding with a real profile (outer rail, cove, inner lip), fillet, glass behind the rabbet, bevel-cut mat, kraft back with its hanger */
        const tri = id === "frame3"; const prof = o.profile || "step"; const bar = prof === "float" ? 9 : prof === "wide" ? 23 : 15, dep = tri ? 34 : prof === "float" ? 32 : 26;
        const fc = HEX(o.frame || "#16161a"), mc = HEX(o.mat || (tri ? "#2b2f36" : "#ece7dc")); const wood = /^#(8a5a33|b98d5b|6b2f1f)$/i.test(o.frame || ""), gilt = /^#(c9a24a|b9bec7)$/i.test(o.frame || "");
        const holdW = W + 10, holdH = H + 21.5; const sz = o.size === "s" ? 0 : o.size === "l" ? 2 : 1; const gapT = [10, 16, 28][sz], padT = [16, 24, 42][sz]; const IW = tri ? 3 * holdW + 4 * gapT : W + [44, 78, 126][sz], IH = tri ? holdH + 2 * padT : H + [54, 92, 150][sz];
        const FW = IW + 2 * bar, FH = IH + 2 * bar; const G = frame(ROOT, 0, 0, 0, 0, -5, 0); floor(-FH / 2 - 1, tri ? 560 : 380);
        const tone = k => [fc[0] * k, fc[1] * k, fc[2] * k], mat = k => gilt ? metal([fc[0] * 0.85 * k + 0.08, fc[1] * 0.85 * k + 0.08, fc[2] * 0.85 * k + 0.08], 0.72) : (wood ? woodM(tone(k), 0.3, 0.36) : solid(tone(k), 0.35));
        let lipZ = dep / 2;                                                     // front of the innermost part of the moulding
        if (prof === "flat") ring(G, 0, 0, 0, FW, FH, dep, 1, bar, 0.4, mat(1));
        else if (prof === "float") { ring(G, 0, 0, 0, FW, FH, dep, 1, bar * 0.5, 0.4, mat(1)); ring(G, 0, 0, -dep / 2 + 3, FW - bar + 0.4, FH - bar + 0.4, 6, 0.6, bar * 0.5 + 0.2, 0.3, solid([0.03, 0.03, 0.035], 0.04)); lipZ = -dep / 2 + 6; }
        else if (tri) { ring(G, 0, 0, 0, FW, FH, dep, 1.2, bar * 0.5, 0.5, mat(1)); ring(G, 0, 0, -1.8, FW - bar + 0.3, FH - bar + 0.3, dep - 3.6, 0.6, bar * 0.5 + 0.15, 0.4, mat(0.74)); lipZ = dep / 2 - 3.6; }
        else { ring(G, 0, 0, 0, FW, FH, dep, 1.2, bar * 0.42, 0.5, mat(1)); ring(G, 0, 0, -2.2, FW - bar * 0.84 + 0.3, FH - bar * 0.84 + 0.3, dep - 4.4, 0.6, bar * 0.36 + 0.15, 0.4, mat(0.72)); ring(G, 0, 0, -4.2, FW - bar * 1.56 + 0.3, FH - bar * 1.56 + 0.3, dep - 8.4, 0.5, bar * 0.22 + 0.15, 0.3, mat(1.05)); lipZ = dep / 2 - 8.4; }
        if (o.fillet && prof !== "float") ring(G, 0, 0, lipZ + 0.5, IW + 4.6, IH + 4.6, 1.4, 0.5, 2.3, 0.3, metal(o.fillet === "silver" ? STEEL : GOLD, 0.88));
        const BF = flipF(frame(G, 0, 0, -dep / 2 + 1)); quad(BF, 0, 0, 0, IW, IH, solid([0.52, 0.42, 0.3], 0.02, 1, [0.7, 0.22])); slab(flipF(frame(G, 0, FH / 2 - bar - 9, -dep / 2 + 0.4)), 0, 0, 0, 42, 7, 1, 1, 0.2, { all: metal(STEEL, 0.7) });
        const mz = prof === "float" ? -dep / 2 + 7 : tri ? dep / 2 - 17 : dep / 2 - 10;
        if (tri) {
          quad(G, 0, 0, mz, IW, IH, solid(mc, 0.03, 1, [2.6, 0.07]));
          for (let i = 0; i < 3; i++) { const x = (i - 1) * (holdW + gapT); quad(G, x + 1.2, -1.6, mz + 0.2, holdW + 4, holdH + 4, { kind: 3, layer: 3, rad: 8, color: [0, 0, 0, 0.5], p: [5, 0, 0, 0] }); oneTouch(G, x, 0, mz + 4.6, i); }
        } else {
          const ww = W + 8, wh = H + 8; quad(G, 0, 0, mz, IW, IH, { kind: 8, color: [mc[0], mc[1], mc[2], 1], p: [0.03, 2.6, 0.07, 1.6], uv: [ww / 2, wh / 2, R + 1.5, 0] });
          ring(G, 0, 0, mz + 0.05, ww + 3.2, wh + 3.2, 0.5, R + 3.1, 1.6, R + 1.5, solid([0.97, 0.96, 0.93], 0.04));       // the white core of the board shows on the bevel cut
          if (o.mat2) { const m2 = HEX(o.mat2); quad(G, 0, 0, mz - 0.7, ww + 6, wh + 6, { kind: 8, color: [m2[0], m2[1], m2[2], 1], p: [0.03, 2.6, 0.07, 1.6], uv: [(W + 2.4) / 2, (H + 2.4) / 2, R + 0.6, 0] }); }
          quad(G, 0, 0, mz - 2.4, ww + 6, wh + 6, solid([mc[0] * 0.55, mc[1] * 0.55, mc[2] * 0.55], 0.02)); quad(G, 0.8, -1.2, mz - 2.2, W + 2, H + 2, { kind: 3, layer: 3, rad: R + 3, color: [0, 0, 0, 0.45], p: [3, 0, 0, 0] }); card(G, 0, 0, mz - 1.8, 0);
          if (o.plate && (IH - wh) / 2 >= 20) slab(G, 0, -wh / 2 - (IH - wh) / 4 - 1, mz + 0.5, 38, 9.5, 0.9, 1.2, 0.25, { front: { kind: 0, tex: E.tex("plate"), p: [0.9, 0, 0, 0] }, side: metal(GOLD, 0.8) });
        }
        const gz = prof === "flat" ? dep / 2 - 2.5 : prof === "float" ? mz + 9 : tri ? lipZ - 1.4 : mz + 1.3;
        if (o.glass !== "none" && prof !== "float") quad(G, 0, 0, gz, IW, IH, { ...pane(o.glass === "matte"), cast: 0 });
        contact(0, -FH * 0.044, FW, dep, 0, 0.5); ext = [FW * 1.22, FH * (tri ? 1.6 : 1.25)]; cam = { yaw: tri ? -22 : -18, pitch: 6 };
        const pn = prof === "flat" ? "moulure plate" : prof === "float" ? "caisse américaine" : prof === "wide" ? "moulure large à gorge" : "moulure à gorge";
        caption = (tri ? `Cadre triptyque · ${Math.round(FW)} × ${Math.round(FH)} × ${dep} mm · 3 boîtiers magnétiques` : `Carte encadrée · ${Math.round(FW)} × ${Math.round(FH)} × ${dep} mm · passe-partout biseauté${o.mat2 ? " double" : ""}`) + " · " + pn;
      } else if (id === "booster" || id === "blister") {
        const PW = Math.max(E.pack.w, W + 4), PH = Math.max(E.pack.h, H + 2 * E.pack.crimp + 6), cr = E.pack.crimp; const bl = id === "blister"; /* the pack is at least large enough for the cards of the project */ const G = frame(ROOT, 0, 0, 0, 0, -6, 0);
        if (bl) {
          const BKW = PW + 36, BKH = PH + 70; floor(-BKH / 2 - 3, 380); slab(G, 0, 0, -0.4, BKW, BKH, 0.8, 4, 0, { front: { kind: 0, tex: E.tex("blister"), p: [0.5, 0, 0, 0] }, back: solid([0.78, 0.76, 0.72], 0.05, 1, [1.6, 0.08]), side: solid([0.85, 0.83, 0.8], 0.05) });
          { const pet = clr("pet", { own: true, shell: 1 }); model(frame(G, 0, -16, 4.32), "shell", [PW + 16, 8.6, PH + 16], { rim: pet, side: pet, top: pet }, true); } scenePack = pillow(G, 0, -16, 3.4, PW, PH, 5.2, cr, false, E.tex("packf"), E.tex("packb"));
          ext = [BKW * 1.7, BKH * 1.3]; caption = `Blister · carton ${BKW} × ${BKH} mm avec booster sous coque`;
        } else {
          const t = clampN(E.anim && E.anim.open !== undefined ? E.anim.open : (o.open ? 1 : 0), 0, 1), fy = -PH / 2 - 4; floor(fy, 340);
          /* the opening. The film follows a cloth simulation (film.js): the top strip is torn from left to right, peels and falls beside the pack; the mouth opens; the cards push it apart as they slide out;
             the empty pack lets go, leans back and lies down; the cards come down in front and open into a fan */
          const keys = [[0, 44], [0.03, 50], [0.27, 95], [0.4, 130], [0.6, 205], [0.74, 235], [1, 235]], ki = Math.max(0, keys.findIndex(([x]) => x >= t) - 1), kf = keys[ki][1] + (keys[ki + 1][1] - keys[ki][1]) * sg(t, keys[ki][0], keys[ki + 1][0]);
          const n = PACK_CARDS, away = sg(t, 0.262, 0.5), up = Film.rise(kf), lie = sm(sg(t, 0.62, 0.8)), down = sm2(sg(t, 0.68, 0.92)), fanK = sg(t, 0.74, 1), CT = n * 0.36, y0 = cr + H / 2 + 2, yUp = PH - cr + H / 2 + 6, yc = mix(y0, yUp, up);
          const fo = { w: PW, h: PH, crimp: cr, W, H, T: CT, yc: down > 0 ? null : yc, fine: E.fine !== false, free: 0 }, PF = frame(ROOT, mix(0, -12, lie), fy + 4, mix(0, -16, lie), mix(0, 9, lie), mix(-6, -90, lie), 0);
          fo.free = sm(sg(away, 0.1, 1)); const fm = Film.shape(kf, fo); if (lie > 0) PF.o[1] += Math.max(0, fy + 0.3 - Film.low(fm.film.v, PF));
          const art = k => ({ kind: 9, tex: E.tex(k), size: [PW, PH], p: [1, cr / PH, 0, 1] }), put = (key, d, F) => { const id = key + (fo.fine ? "f" : ""); if (E.live) E.live(id, d, fm.sig + "/" + fo.free.toFixed(3)); item(id, "front", F, { ...art("packf"), tag: key }); item(id, "back", F, { ...art("packb"), tag: key }); };
          put("film", fm.film, PF); scenePack = frame(PF, 0, PH / 2, 0);
          /* the strip: carried away to the right by the hand, then dropped; it turns as it falls and comes to rest on its belly, its ends in the air */
          let SF = PF; if (away > 0) { const c = Film.middle(fm.strip.v), p0 = pt(PF, c[0], c[1], c[2]), out = sm(sg(away, 0, 0.6)), fall = sg(away, 0.28, 1), drop = fall * fall, tn = sm(sg(away, 0.22, 0.96)), R = frame(ROOT, 0, 0, 0, mix(0, -13, out) + 10 * Math.sin(fall * 7) * (1 - fall), mix(-6, -90, tn), 16 * Math.sin(Math.PI * tn)), to = [PW * 1.16, 0, 46], P = [mix(p0[0], to[0], out), p0[1] + 16 * Math.sin(Math.PI * sg(away, 0, 0.55)) * (1 - drop), mix(p0[2], to[2], out)], y = mix(P[1], fy, drop); SF = { ...R, o: [0, 1, 2].map(k => [P[0], y, P[2]][k] - R.x[k] * c[0] - R.y[k] * c[1] - R.z[k] * c[2]) }; SF.o[1] += Math.max(0, fy + 0.25 - Film.low(fm.strip.v, SF)); }
          put("strip", fm.strip, SF);
          /* the cards: first a tight packet, then a fan. They stay parallel to one another, each on its own plane, so they never cross */
          if (t > 0) { const G = frame(ROOT, 0, fy + 4, 0, 0, -6, 0), bk = 0.0022 * Math.sin(Math.PI * sg(t, 0.6, 0.8)), op = 1 - Math.pow(1 - fanK, 3) * Math.cos(fanK * 5.2), L = H * 1.3;
            for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 62 / (n - 1) * op * (fanK > 0 ? 1 : 0), ar = a * D, gap = mix(0.36, 0.75, sm(fanK)); flex(frame(G, Math.sin(ar) * L, yc + mix(0, PH / 2 + 3 - yUp, down) + (Math.cos(ar) - 1) * L * 0.86, (i - (n - 1) / 2) * gap + 15 * down, 0, 0, -a), 0, 0, 0, i, { k: bk, a: 90, c: 0, s: 0 }); }
          }
          ext = [PW * 1.8, PH * 1.4]; target = [0, 0, 0]; caption = `Booster ${t > 0.03 ? "ouvert" : "scellé"} · ${PW} × ${PH} mm · ${E.pack.cards} cartes`; cam = { yaw: mix(-22, -12, sm(sg(t, 0.5, 1))), pitch: mix(7, 14, sm(sg(t, 0.55, 1))) + 17 * sm(sg(t, 0.12, 0.34)) * (1 - sm(sg(t, 0.5, 0.78))) /* we lean over the mouth while it opens */ };
        }
        if (bl) cam = { yaw: -22, pitch: 7 };
      } else if (id === "display") {
        const PW = E.pack.w, PH = E.pack.h; const { N, cols, rows, step, TW: TWd, TD, hf, hb } = displayDims(E.pack); const colr = HEX(E.pack.color), dark = [colr[0] * 0.5, colr[1] * 0.5, colr[2] * 0.5]; floor(0, 600);
        const t = clampN(E.anim && E.anim.open !== undefined ? E.anim.open : (o.closed ? 0 : 1), 0, 1), withCards = o.cards !== "0" && !o.closed;
        const G = frame(ROOT, 0, 0, withCards ? -36 : 0), inner = solid([dark[0] * 0.6 + 0.2, dark[1] * 0.6 + 0.2, dark[2] * 0.6 + 0.2], 0.05, 1, [1.6, 0.05]), outer = solid(colr, 0.25, 1, [1.2, 0.05]); const art = (k, uv) => ({ kind: 0, tex: E.tex(k), p: [0.6, 0, 0, 0], ...(uv ? { uv } : {}) });
        /* the tray: four walls that never move; the front one is a low lip. The lid carries the rest of the front, cut along the perforation */
        slab(frame(G, 0, 0.5, 0, 0, -90, 0), 0, 0, 0, TWd - 2, TD - 2, 1, 1, 0, { front: inner, back: outer, side: outer }); slab(G, 0, hb / 2, -TD / 2 + 0.5, TWd - 2.04, hb, 1, 0.1, 0, { front: inner, back: outer, side: outer });
        slab(G, 0, hf / 2, TD / 2 - 0.5, TWd - 2.04, hf, 1, 0.1, 0, { front: art("boxfront", [0, 1, 1, -hf / hb]), back: inner, side: outer });
        for (const s of [1, -1]) slab({ o: pt(G, s * (TWd / 2 - 0.5), hb / 2, 0), x: mul(G.z, -s), y: G.y, z: mul(G.x, s) }, 0, 0, 0, TD, hb, 1, 0.1, 0, { front: art("boxs"), back: inner, side: outer });
        /* lid, hinged on the back wall. Once upright it is the header (its inner face carries the art); the front flap swings over the top and hangs behind it */
        const lt = sm2(sg(t, 0.04, 0.5)), settle = 5 * Math.sin(Math.PI * sg(t, 0.5, 0.72)) * (1 - sg(t, 0.5, 0.72)), LF = frame(G, 0, hb + 0.6, -TD / 2 + 0.1, 0, mix(90, -8, lt) + settle, 0), fl = hb - hf - 0.6;
        slab(LF, 0, TD / 2, 0, TWd, TD, 1, 0.3, 0, { front: art("boxf"), back: art("boxtop", [1, 0, -1, 1]), side: outer });
        const beta = mix(90, -164, sm2(sg(t, 0.2, 0.68))); slab(frame(frame(LF, 0, TD + 0.1, 0, 0, beta, 0), 0, fl / 2, 0), 0, 0, 0, TWd, fl, 0.8, 0.3, 0, { front: inner, back: art("boxfront", [1, 0, -1, fl / hb]), side: outer });
        /* the boosters are in the box from the start, standing, each row leaning a little on the next; one of the front row is pulled up at the end */
        const up = sm2(sg(t, 0.62, 0.92)), room = TD - 2.4, st = Math.min(step, (room - 3.6) / Math.max(1, rows)); for (let k = 0; k < N; k++) { const c = k % cols, r = Math.floor(k / cols), pick = r === 0 && c === cols - 1; const pf = pillow(frame(G, (c - (cols - 1) / 2) * (PW - 0.9), 1.2 + (pick ? 34 * up : 0), TD / 2 - 3.2 - r * st, 0, 0, 0), 0, PH / 2, 0, PW - 1.4, PH, Math.min(3.8, st - 0.15), E.pack.crimp, false, E.tex("packf"), E.tex("packb"), true); if (!scenePack || pick) scenePack = pf; }
        /* three cards slide in from the front, one after another */
        if (withCards) { const zc = -36 + TD / 2 + 20 + H / 2; [[-(W + 12.5), zc - 2, 14], [2, zc + 5, -7], [W + 14.5, zc - 3, 11]].forEach(([x, z, r], i) => { const u = sg(t, 0.42 + i * 0.09, 0.8 + i * 0.09), s = 1 - Math.pow(1 - u, 3); if (u <= 0) return; const cx = mix(x * 1.4, x, s), cz = mix(z + 330, z, s), ro = mix(r + 70 * (i % 2 ? -1 : 1), r, s); flex(frame(ROOT, cx, T / 2 + 0.06, cz, ro, -90, 0), 0, 0, 0, i, null, { free: u < 0.75 }); }); }
        contact(0, G.o[2], TWd, TD, 0, 0.6, 5); ext = [TWd * 1.6, hb * 2]; cam = { yaw: -22, pitch: 21 };
        caption = `Display ${t > 0.5 ? "ouvert" : "fermé"} · ${N} boosters (${cols} × ${rows}) · ${TWd} × ${TD} × ${hb} mm`;
      } else if (id === "etb" || id === "deckbox" || id === "casebox") {
        const etb = id !== "deckbox", cased = id === "casebox"; const [bw, bh, bd] = etb ? [188, 166, 90] : [76, 98.5, 75]; /* a boxed set as retailers list it; a 100+ deck case after its maker's sheet */ floor(cased ? -5.2 : 0, etb ? 560 : 340); const t = cased ? 0 : clampN(E.anim && E.anim.open !== undefined ? E.anim.open : (o.open ? 1 : 0), 0, 1);
        const seam = etb ? 0.24 : 0.7, hB = bh * seam, hL = bh - hB; const colr = HEX(E.pack.color), dark = [colr[0] * 0.32, colr[1] * 0.32, colr[2] * 0.32], paper = [dark[0] * 0.5 + 0.36, dark[1] * 0.5 + 0.35, dark[2] * 0.5 + 0.34]; const fk = etb ? "boxf" : "boxdeck", wt = etb ? 1.6 : 1.2;
        const face = (n, v0, v1) => ({ kind: 0, tex: E.tex(n === "front" || n === "back" ? fk : "boxs"), p: [0.7, 0, 0, 0], uv: [0, 1 - v0, 1, -(v1 - v0)] }), inM = solid(paper, 0.05, 1, [1.6, 0.05]), edge = solid([colr[0] * 0.88 + 0.05, colr[1] * 0.88 + 0.05, colr[2] * 0.88 + 0.05], 0.12); /* the printed paper is folded over every edge: no bare board shows at the corners */
        /* four walls with a real thickness, and a bottom (or a top): the same for the tray and for its lid */
        const shell = (f, y0, h, v0, v1, cap, capMat) => model(frame(f, 0, y0, 0), (etb ? "etb" : "deck") + (cap > 0 ? "Lid" : "Tray"), [bw, h, bd], { pz: face("front", v0, v1), nz: face("back", v0, v1), px: face("right", v0, v1), nx: face("right", v0, v1), cap: capMat, edge, inner: inM });
        shell(ROOT, 0, hB, 0, seam, -1, solid(colr, 0.2)); const top = { kind: 0, tex: E.tex("boxt"), p: [0.7, 0, 0, 0] };
        if (etb) {
          /* what the set holds: eight boosters, a deck of cards, a box of sleeves and the promo card in front of them */
          const PWe = Math.min(E.pack.w, 67), PHe = Math.min(E.pack.h, 118), x0 = -bw / 2 + 3.4; for (let k = 0; k < 8; k++) { const c = k % 2, r = Math.floor(k / 2); const pf = pillow(ROOT, x0 + PWe / 2 + c * (PWe + 0.6), wt + 0.3 + PHe / 2, -bd / 2 + 5.4 + (3 - r) * 4.3, PWe - 0.4, PHe, 4, E.pack.crimp, false, E.tex("packf"), E.tex("packb"), true); if (!scenePack) scenePack = pf; }
          const sbW = 41, sbx = bw / 2 - 3 - sbW / 2; slab(ROOT, sbx, wt + 0.3 + 52, -14, sbW, 104, 52, 0.6, 0.3, { front: { kind: 0, tex: E.tex("boxs"), p: [0.8, 0, 0, 0] }, back: solid(colr, 0.3), side: solid(colr, 0.3) });
          slab(ROOT, x0 + PWe + 0.6 + PWe / 2, wt + 0.3 + 47, 1, 66, 94, 24, 0.8, 0.4, { front: { kind: 0, tex: E.tex("sleeves"), p: [1, 0, 0, 0] }, back: solid(colr, 0.6), side: solid(colr, 0.6) });
          const pu = sm2(sg(t, 0.62, 0.95)); flex(frame(ROOT, x0 + PWe / 2, wt + 0.5 + 24 * pu, 14, 0, -9, 0), 0, H / 2, 0, 0, null);
        } else {
          const dz = bd - 2 * wt - 7, n = Math.round(dz / T); pile(ROOT, 0, wt + 0.2 + H / 2, -2.2, n, 2); [0, 1].forEach(i => { const u = sm2(sg(t, 0.42 + i * 0.08, 0.86 + i * 0.1)); flex(frame(ROOT, 0, wt + 0.2 + H / 2 + (i ? 17 : 38) * u, -2.2 + dz / 2 + 0.4 + (1 - i) * 0.6), 0, 0, 0, i, null); });
        }
        /* the lid. Boxed set: lifted clear of what stands inside, carried over to the back, set down on the table. Deck case: it turns around the hinge of its back wall */
        if (etb) { const u1 = sm2(sg(t, 0.02, 0.36)), u2 = sm2(sg(t, 0.32, 0.7)), u3 = sm2(sg(t, 0.56, 0.98)); const lift = Math.max(hB, 124) - hB + 4, LF = frame(ROOT, 58 * u2, hB + 0.25 + lift * u1 - (hB + lift) * u3, -(bd + 34) * u2, 16 * u2, 0, 2.2 * Math.sin(Math.PI * sg(t, 0.02, 0.6))); shell(LF, 0, hL, seam, 1, 1, top); }
        else { const u = sm2(sg(t, 0.02, 0.62)), LF = frame(ROOT, 0, hB + 0.25, -bd / 2, 0, -118 * u + 5 * Math.sin(Math.PI * sg(t, 0.62, 0.86)) * (1 - sg(t, 0.62, 0.86)), 0); shell(frame(LF, 0, 0, bd / 2), 0, hL, seam, 1, 1, top); }
        /* the case: five sheets of 5 mm plexiglass around the box, with 2 mm of play, and a lid held by four magnets */
        if (cased) { const th = 5, iw = bw + 4, ih = bh + 2, idp = bd + 4, up = EX * 90, sh = (f, w, h) => slab(f, 0, 0, 0, w, h, th - 0.06, 0.6, 0.5, acryl());
          sh(frame(ROOT, 0, -th / 2 - 0.1, 0, 0, -90, 0), iw + 2 * th, idp + 2 * th); sh(frame(ROOT, 0, ih / 2, idp / 2 + th / 2), iw + 2 * th, ih); sh(frame(ROOT, 0, ih / 2, -idp / 2 - th / 2), iw + 2 * th, ih); for (const s of [1, -1]) sh({ o: [s * (iw / 2 + th / 2), ih / 2, 0], x: [0, 0, -s], y: [0, 1, 0], z: [s, 0, 0] }, idp - 0.1, ih);
          sh(frame(ROOT, 0, ih + th / 2 + 0.1 + up, 0, 0, -90, 0), iw + 2 * th, idp + 2 * th); for (const x of [1, -1]) for (const z of [1, -1]) { const mf = frame(ROOT, x * (iw / 2 + th / 2), 0, z * (idp / 2 + th / 2), 0, -90, 0); cyl(mf, 0, 0, ih - 1.4, 4, 2.4, metal(STEEL, 0.9)); if (up) cyl(mf, 0, 0, ih + 1.6 + up, 4, 2.4, metal(STEEL, 0.9)); } }
        contact(0, 0, bw + (cased ? 14 : 0), bd + (cased ? 14 : 0), 0, 0.6, 5); if (etb && t > 0.7) contact(58, -(bd + 34), bw, bd, 16, 0.55 * sg(t, 0.85, 1), 5);
        ext = [bw * 1.6, bh * 1.5]; const ce = sm(t); cam = { yaw: mix(-30, etb ? -20 : -26, ce), pitch: mix(14, etb ? 20 : 22, ce) }; caption = cased ? `Vitrine en plexiglas de 5 mm · ${bw + 14} × ${bh + 12} × ${bd + 14} mm · coffret de 188 × 166 × 90 mm` : (etb ? "Coffret · 188 × 166 × 90 mm" : "Deck box 100+ · 76 × 98,5 × 75 mm") + (t > 0.5 ? " · ouvert" : "");
      } else if (id === "playmat") {
        /* neoprene playmat, 24 x 13.5 inches, with a deck and a few cards in play */
        const MW = 610, MH = 343, MT = 2; floor(0, 900); const G = frame(ROOT, 0, MT / 2, 0, 0, -90, 0); const rubber = solid([0.05, 0.05, 0.055], 0.05, 1, [3, 0.12]);
        /* a mat that travels rolled up never lies quite flat: its ends keep a slight lift, clear of the cards. The edge is oversewn, thread by thread */
        E.mesh("mat", () => Mock3D.matMesh(MW, MH, MT, 7)); item("mat", "front", G, { kind: 0, tex: E.tex("mat"), p: [0.1, 0, 0, 0], size: [MW, MH] }); item("mat", "back", G, rubber); item("mat", "side", G, rubber);
        if (o.stitch !== "0") { E.mesh("matsew", () => Mock3D.overlockMesh(MW, MH, MT, 7, 2.05, 3.6)); item("matsew", "all", G, solid(HEX(o.stitchColor || "#101012"), 0.22, 1)); }
        const nd = 40, th = nd * T, DF = frame(ROOT, MW * 0.37, MT + th / 2, MH * 0.1, 5, -90, 0);
        slab(DF, 0, 0, 0, W, H, th, R, 0, { front: { kind: 0, tex: E.tex("s0f"), p: [1, 0, 0, 0] }, back: { kind: 0, tex: E.tex("s0b"), p: [1, 0, 0, 0] }, side: { kind: 6, color: [ec.rgb[0], ec.rgb[1], ec.rgb[2], 1], p: [ec.metal, nd, ec.core, 0] } }); slots[0] = { c: pt(DF, 0, 0, th / 2), r: DF.x, u: DF.y, n: DF.z };
        const k = clampN(Math.round(o.count || 4), 1, 5); for (let i = 0; i < k; i++) card(frame(ROOT, (i - (k - 1) / 2) * (W + 10) - MW * 0.07, MT + T / 2 + 0.06, -MH * 0.04 + (i % 2) * 3, i % 2 ? 2.5 : -2, -90, 0), 0, 0, 0, i + 1);
        contact(0, 0, MW, MH, 0, 0.5, 4); ext = [MW * 1.06, MH * 1.2]; target = [0, 0, 14]; cam = { yaw: -12, pitch: 52 }; caption = `Tapis de jeu · 610 × 343 mm · néoprène${o.stitch !== "0" ? ", bords cousus" : ", coupe franche"}`;
      } else if (id === "tin") {
        /* collector tin: pressed metal body, printed lid that lifts off */
        const TW = 170, TDp = 115, THt = 46, LH = 10; floor(0, 520); const t = clampN(E.anim && E.anim.open !== undefined ? E.anim.open : (o.open ? 1 : 0), 0, 1);
        const mc = HEX(o.metal || "#b9bec7"), body = metal([mc[0] * 0.85 + 0.08, mc[1] * 0.85 + 0.08, mc[2] * 0.85 + 0.08], 0.82), inside = metal([0.62, 0.64, 0.68], 0.55);
        model(ROOT, "tinBody", null, { wall: body, under: body, edge: body, inner: inside });
        const pn = 30, ph2 = pn * T; pile(frame(ROOT, -36, 1.2 + ph2 / 2, 1, 3, -90, 0), 0, 0, 0, pn, 1);
        /* the top card is raised and left leaning on the back rim; the lid is lifted, brought forward and rests on the front rim, its picture towards the viewer */
        const cu = sg(t, 0.5, 0.96), ca = mix(0, 40, sm(sg(cu, 0, 0.55))) - 15.4 * sm(sg(cu, 0.5, 1)), cz = mix(1 + H / 2, 21, sm(sg(cu, 0.1, 0.8))); flex(frame(ROOT, -36, 1.2 + ph2 + 0.3 + 3 * Math.sin(Math.PI * cu), cz, 4 * (1 - cu), -90 + ca, 0), 0, H / 2, T / 2, 0, null);
        const la = 28 * sm2(sg(t, 0.2, 0.7)), Lh = TDp + 1.8, rim = THt + 0.35, zE = TDp / 2 - 0.2, sinA = Math.sin(28 * D), cosA = Math.cos(28 * D), zF = zE + rim / Math.tan(28 * D) + 0.4, endC = [112, Lh / 2 * sinA + LH / 2 * cosA + 0.1, zF - Lh / 2 * cosA + LH / 2 * sinA + 0.6], u1 = sm2(sg(t, 0, 0.32)), u2 = sm2(sg(t, 0.22, 0.72)), u3 = sm2(sg(t, 0.5, 0.94));
        const yTop = THt + 62, y0 = THt - LH / 2 + 1.4, yy = mix(mix(y0, yTop, u1), endC[1], u3), LF = { ...frame(ROOT, 0, 0, 0, 0, -90 + la, 0), o: [endC[0] * u2, yy, endC[2] * u2] };
        model(frame(LF, 0, 0, 0.35), "tinLid", null, { front: { kind: 0, tex: E.tex("tinlid"), p: [1, 0, 0, 0] }, side: body, inner: inside }, true);
        contact(0, 0, TW, TDp, 0, 0.6, 5); ext = [TW * 1.5, THt * 3.6]; cam = { yaw: mix(-24, -20, sm(t)), pitch: mix(34, 38, sm(t)) };
        caption = `Boîte métal · ≈ 170 × 115 × 46 mm (format indicatif) · couvercle illustré${t > 0.5 ? " · ouverte" : ""}`;
      } else if (id === "coin") {
        /* game coin: one standing, one lying to show the reverse */
        const DI = 34, CT = 2.1; floor(0, 240); const mc = o.metal === "silver" ? STEEL : o.metal === "copper" ? [0.86, 0.5, 0.32] : GOLD; const edge = metal(mc, 0.9), ff = k => ({ kind: 0, tex: E.tex(k), p: [1, 0, 0, 0] });
        slab(frame(ROOT, -DI * 0.35, DI / 2 + 0.2, 0, -16, -9, 0), 0, 0, 0, DI, DI, CT, DI / 2, 0.5, { front: ff("coinf"), back: ff("coinb"), side: edge });
        slab(frame(ROOT, DI * 0.72, CT / 2 + 0.1, DI * 0.42, 24, -90, 0), 0, 0, 0, DI, DI, CT, DI / 2, 0.5, { front: ff("coinb"), back: ff("coinf"), side: edge });
        contact(-DI * 0.35, 0, DI * 0.9, CT + 3, -16, 0.45, 1.6); contact(DI * 0.72, DI * 0.42, DI, DI, 0, 0.4, 2);
        ext = [DI * 3.3, DI * 2.1]; target = [DI * 0.15, DI * 0.42, 6]; cam = { yaw: -14, pitch: 16 }; caption = "Pièce de jeu · Ø 34 mm · épaisseur 2,1 mm";
      } else if (id === "storage") {
        /* cardboard storage box with a row of cards and index dividers */
        const cap = String(o.cap) === "400" ? 400 : 800, BL = cap === 400 ? 200 : 381, BWd = 76, BHt = cap === 400 ? 105 : 102, wt = 3; /* outside of the 400 and 800 count boxes, after their maker's sheets */ floor(0, 640); const cb = { ...solid([0.93, 0.92, 0.89], 0.05, 1, [1.4, 0.06]), clip: 0 }, cin = { ...solid([0.84, 0.83, 0.79], 0.03, 1, [1.4, 0.06]), clip: 0 };
        const kraft = { ...solid([0.6, 0.5, 0.38], 0.02), clip: 0 }; model(ROOT, "storage", [BL, BHt, BWd], { wall: cb, under: cb, edge: kraft, inner: cin });
        /* its lid, one piece with the back wall, folded open, with the flap that tucks into the front */
        const LF = frame(ROOT, 0, BHt - 0.6, -BWd / 2 - 1.2, 0, -24, 0), board = { front: cin, back: cb, side: kraft }; slab(LF, 0, BWd / 2, 0, BL - 1, BWd, 2.6, 1.2, 0.5, board); slab(frame(LF, 0, BWd + 0.5, 0.2, 0, 52, 0), 0, 12.5, 0, BL - 9, 25, 2.6, 5, 0.5, board);
        const nC = Math.round(cap * 0.62), len = nC * T, cx = -BL / 2 + wt + 3 + len / 2, CF = frame(ROOT, cx, 2 + H / 2, 0, 90, -4, 0);
        slab(CF, 0, 0, 0, W, H, len, R, 0, { front: { kind: 0, tex: E.tex("s0f"), p: [1, 0, 0, 0] }, back: { kind: 0, tex: E.tex("s0b"), p: [1, 0, 0, 0] }, side: { kind: 6, color: [ec.rgb[0], ec.rgb[1], ec.rgb[2], 1], p: [ec.metal, nC, ec.core, 0] } }); slots[0] = { c: pt(CF, 0, 0, len / 2), r: CF.x, u: CF.y, n: CF.z };
        ["#e2590a", "#1f56c9", "#18935a"].forEach((c, i) => slab(CF, 0, 4, -len / 2 + len * (0.22 + i * 0.27), W + 1.5, H + 8, 0.7, 2.5, 0, { all: solid(HEX(c), 0.2) }));
        contact(0, 0, BL, BWd, 0, 0.5, 3); ext = [BL * 1.2, BHt * 2.9]; target = [0, BHt * 0.62, 0]; cam = { yaw: -32, pitch: 30 }; caption = `Boîte de rangement en carton · ${cap} cartes · ${BL} × ${BWd} × ${BHt} mm · intercalaires`;
      }
      return { items: Q, slots: slots.filter(Boolean).length ? slots : [], pack: scenePack, ext, cam, target, caption, floorY, shadowR: Math.max(ext[0], ext[1]) * 1.15 };
    }
    return { build, SLABS, slabDims, labelH, displayDims, binderDims, binderGrid, kit: { frame, ROOT, flipF, pt, dir } };
  })();
