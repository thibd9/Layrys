  /* ================= Moves (v70): the movements of the Studio, in three dimensions and in millimetres =================
     Pure functions of time: (movement, t from 0 to 1, settings) gives every card its place, its orientation and the way it bends, plus the direction of the camera.
     The table is at height 0. Nothing here draws: the same description feeds the picture, the framing and the automatic collision check (tools/collide.js).
     Rules kept by every scene of several cards: cards that overlap stay on parallel planes or on surfaces that cannot meet (translated shells, planes through one axis,
     rays that open out), and a card that leans is raised by what its corners would otherwise push through the table. */
  const Moves = (() => {
    const { frame, ROOT, flipF } = MockScenes.kit, D = Math.PI / 180, TAU = Math.PI * 2;
    const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
    const sm = v => v * v * (3 - 2 * v), sm2 = v => v * v * v * (v * (v * 6 - 15) + 10), out = (v, n = 3) => 1 - Math.pow(1 - v, n), beat = (t, c, w) => Math.exp(-Math.pow((t - c) / w, 2)), hash = k => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    /* arrives, goes a little too far, comes back: a stiff spring */
    const settle = (u, over = 1) => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.5 * u) * (Math.cos(9 * u * over) + 0.35 * Math.sin(9 * u * over)) * (1 - u * u * u);
    const P0 = () => ({ yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: 0, sw: -1, burst: 0, lx: 0, k: 0, ka: 90, cp: 0, cd: 1, cy: 0 });
    const sweep = (p, t, a, b) => { p.sw = t < a || t > b ? -1 : sg(t, a, b); };
    const LIFT = 0.585; /* height of the middle of a standing card above the floor, in card heights */

    /* ---- one card: angles in radians, offsets in card heights (y from its resting place in the air, z towards the camera), k = bend (1/mm), ka = its direction,
       cp / cy / cd = the camera's height, side step and distance ---- */
    function pose(id, t, keys, loop) {
      const p = P0();
      if (id === "hero") { const a = out(sg(t, 0, 0.27), 4), s = sg(t, 0.2, 0.86), e = sm2(sg(t, 0.8, 1)), sway = Math.sin(s * TAU * 0.95) * Math.sin(Math.PI * s); p.yaw = -1.28 * (1 - a) + 0.42 * sway; p.pitch = 0.16 * (1 - a) + 0.05 * Math.sin(s * TAU); p.roll = -0.1 * (1 - a); p.y = -0.1 * (1 - a) + 0.012 * Math.sin(t * TAU * 2); p.z = -0.9 * (1 - a) + 0.34 * e; p.burst = beat(t, 0.2, 0.07); sweep(p, t, 0.34, 0.7); p.cd = 1.06 - 0.06 * a; }
      else if (id === "drop") { /* seen from above: it falls flat, hits the table, flexes, bounces twice and lies still */
        const t1 = 0.2, t2 = 0.35, t3 = 0.44, fall = sg(t, 0, t1), b1 = sg(t, t1, t2), b2 = sg(t, t2, t3), rest = sg(t, t3, 1); const h = t < t1 ? 1.75 * (1 - fall * fall) : t < t2 ? 0.2 * 4 * b1 * (1 - b1) : t < t3 ? 0.06 * 4 * b2 * (1 - b2) : 0;
        const tilt = t < t1 ? 0.5 * (1 - fall) : t < t2 ? -0.13 * Math.sin(Math.PI * b1) : t < t3 ? 0.05 * Math.sin(Math.PI * b2) : 0, ro = t < t1 ? 0.24 * (1 - fall) : 0; p.pitch = -Math.PI / 2 + tilt; p.roll = -0.5 + 0.42 * out(sg(t, 0, t3)); p.yaw = ro;
        p.y = -LIFT + 0.004 + h + Math.abs(Math.sin(tilt)) * 0.5 + Math.abs(Math.sin(ro)) * 0.36; p.z = -0.1; const ring = t < t1 ? 0 : Math.exp(-(t - t1) * 26) * Math.cos((t - t1) * 120); p.k = 0.0052 * Math.max(0, ring) + 0.0018 * Math.sin(Math.PI * fall); p.ka = 0; p.burst = 0.5 * beat(t, t1, 0.03);
        p.cp = 50 - 14 * sm(rest); p.cd = 1.02 - 0.12 * sm(rest); p.cy = -10 + 16 * sm(rest); p.lx = Math.sin(rest * TAU * 0.8); sweep(p, t, 0.5, 0.95); }
      else if (id === "slide") { const a = settle(sg(t, 0, 0.34)), s = sg(t, 0.3, 1); p.x = -1.02 * (1 - a); p.yaw = -0.9 * (1 - a) + 0.3 * Math.sin(s * TAU * 0.9) * Math.sin(Math.PI * s); p.roll = 0.14 * (1 - a); p.pitch = 0.05 * Math.sin(s * TAU); p.z = 0.2 * sm2(sg(t, 0.75, 1)); sweep(p, t, 0.42, 0.78); }
      else if (id === "whirl") { const a = out(sg(t, 0, 0.72), 3.4), s = sg(t, 0.68, 1); p.yaw = TAU * 3 * a + 0.16 * Math.sin(s * TAU) * (1 - s * 0.4); p.z = -0.4 * (1 - a) + 0.2 * sm2(s); p.y = 0.1 * Math.sin(Math.PI * a); p.pitch = 0.05; p.roll = 0.05 * (1 - a); p.burst = beat(t, 0.6, 0.06); sweep(p, t, 0.7, 0.98); }
      else if (id === "reveal") { const w = Math.sin(Math.PI * sg(t, 0.2, 0.34)), a = settle(sg(t, 0.32, 0.6)), e = sm2(sg(t, 0.62, 1)), up = Math.sin(Math.PI * sg(t, 0.3, 0.56)); p.yaw = Math.PI * (1 - a) + 0.2 * w + 0.12 * Math.sin(t * TAU * 1.5) * (1 - sg(t, 0.2, 0.3)) - 0.2 * Math.sin(e * Math.PI); p.pitch = 0.04; p.z = -0.12 * w + 0.22 * up + 0.24 * e; p.y = 0.07 * up; p.burst = beat(t, 0.46, 0.06); sweep(p, t, 0.52, 0.88); }
      else if (id === "exit") { const w = sg(t, 0, 0.26), a = sm(sg(t, 0.24, 1)); p.y = -0.09 * Math.sin(Math.PI * w) + 1.75 * a * a; p.yaw = TAU * a * a; p.z = -0.7 * a; p.roll = 0.22 * a; p.pitch = 0.14 * a - 0.05 * Math.sin(Math.PI * w); }
      else if (id === "spin") { p.yaw = mix(t, sm(t), 0.55) * TAU; p.pitch = 0.06 * Math.sin(t * TAU); p.y = 0.014 * Math.sin(t * TAU * 2); }
      else if (id === "flip") { const f = (a, b) => settle(sg(t, a, b), 0.8), up = Math.sin(Math.PI * sg(t, 0.18, 0.36)) + Math.sin(Math.PI * sg(t, 0.62, 0.8)); p.yaw = (f(0.18, 0.46) + f(0.62, 0.9)) * Math.PI - 0.1 * (beat(t, 0.16, 0.03) + beat(t, 0.6, 0.03)) + 0.08 * Math.sin(t * TAU * 2); p.pitch = 0.04; p.z = 0.16 * up; p.y = 0.03 * up; }
      else if (id === "table") { /* lying on the table, seen from above: it is raised by one edge, turns over and is laid down */
        const f = (a, b) => sm(sg(t, a, b)), a1 = f(0.14, 0.4), a2 = f(0.6, 0.86), an = (a1 + a2) * Math.PI, u1 = Math.sin(Math.PI * sg(t, 0.14, 0.4)), u2 = Math.sin(Math.PI * sg(t, 0.6, 0.86)); p.pitch = -Math.PI / 2 + an; p.y = -LIFT + 0.004 + Math.abs(Math.sin(an)) * 0.5 + 0.07 * (u1 + u2); p.k = -0.0035 * (u1 + u2) * Math.cos(an) * (Math.sin(an) >= 0 ? 1 : -1); p.ka = 90; p.z = -0.06; p.cp = 40; p.cy = 9 * Math.sin(t * TAU); p.lx = Math.sin(t * TAU); }
      else if (id === "top") { /* spinning on one corner, slower and slower, wobbling, until it tips upright and floats */
        const a = out(sg(t, 0, 0.74), 2.2), wob = 0.16 * sm(sg(t, 0.3, 0.62)) * (1 - sm(sg(t, 0.7, 0.86))), e = sm2(sg(t, 0.7, 0.9)), diag = 0.62; p.yaw = TAU * 5 * a; p.roll = mix(diag, 0, e) + wob * Math.sin(t * 60); const half = Math.abs(Math.cos(p.roll)) * 0.5 + Math.abs(Math.sin(p.roll)) * 0.36; p.y = mix(half - LIFT + 0.01, 0, e); p.burst = beat(t, 0.86, 0.05); sweep(p, t, 0.86, 1); }
      else if (id === "spiral") { const a = out(sg(t, 0, 0.78), 3), e = sm2(sg(t, 0.76, 1)); p.yaw = TAU * 2 * a + 0.14 * Math.sin(e * Math.PI); p.y = 0.62 * (1 - a); p.z = -1.2 * (1 - a) + 0.2 * e; p.pitch = 0.14 * (1 - a) + 0.03; p.roll = 0.12 * (1 - a); p.burst = 0.6 * beat(t, 0.76, 0.06); }
      else if (id === "sweep") { p.yaw = mix(-0.5, 0.36, sm(t)); p.pitch = 0.05 * Math.sin(t * TAU); p.sw = sm(sg(t, 0.06, 0.94)); p.lx = sm(t) * 2 - 1; }
      else if (id === "detail") { const a = sm2(sg(t, 0, 0.24)), b = sm(sg(t, 0.22, 0.76)), c = sm2(sg(t, 0.76, 1)), on = a - c; p.z = 1.45 * on; p.y = (-0.16 + 0.36 * b) * on; p.x = 0.07 * Math.sin(b * Math.PI * 2) * on; p.yaw = 0.24 * Math.sin(t * TAU * 1.5); p.pitch = 0.06 * Math.cos(t * TAU); p.lx = Math.sin(t * TAU * 1.5); }
      else if (id === "pulse") { const k = beat(t, 0.2, 0.03) + 0.65 * beat(t, 0.3, 0.028) + beat(t, 0.66, 0.03) + 0.65 * beat(t, 0.76, 0.028); p.z = 0.22 * k; p.burst = 0.7 * k; p.yaw = 0.2 * Math.sin(t * TAU); p.pitch = 0.05 * Math.cos(t * TAU); p.k = -0.0016 * k; p.ka = 0; }
      else if (id === "float") { p.y = 0.04 * Math.sin(t * TAU); p.yaw = 0.32 * Math.sin(t * TAU); p.pitch = 0.06 * Math.sin(t * TAU * 2 + 1); p.roll = 0.025 * Math.sin(t * TAU + 2); }
      else if (id === "hand") { p.yaw = 0.18 * Math.sin(t * TAU) + 0.07 * Math.sin(t * TAU * 3 + 1); p.pitch = 0.08 * Math.sin(t * TAU * 2 + 0.5) + 0.03 * Math.sin(t * TAU * 5); p.roll = 0.03 * Math.sin(t * TAU * 2 + 2) + 0.015 * Math.sin(t * TAU * 4); p.z = 0.1 + 0.05 * Math.sin(t * TAU); p.x = 0.02 * Math.sin(t * TAU * 2 + 1); p.y = 0.015 * Math.sin(t * TAU * 3); p.k = 0.0018 + 0.0006 * Math.sin(t * TAU * 2); p.ka = 0; }
      else if (id === "pendulum") { const r = 0.34 * Math.sin(t * TAU * 2), L = 1.15; p.roll = r; p.x = Math.sin(r) * L; p.y = (1 - Math.cos(r)) * L; p.yaw = 0.22 * Math.sin(t * TAU); }
      else if (id === "custom") { const ks = keys || [], n = ks.length; if (n) { const segs = n === 1 ? 1 : loop ? n : n - 1, pos = Math.min(segs - 1e-6, Math.max(0, t) * segs), i = Math.floor(pos), e = sm(pos - i), A = ks[i % n], B = ks[(i + 1) % n], mx = f => A[f] + (B[f] - A[f]) * e; p.yaw = mx("yaw") * D; p.pitch = mx("pitch") * D; p.roll = mx("roll") * D; p.x = mx("x"); p.y = mx("y"); p.z = mx("z"); } }
      else { p.yaw = 0.46 * Math.sin(t * TAU); p.pitch = 0.1 * Math.cos(t * TAU); }
      return p;
    }
    /* a thin card gives way as it turns or stops: the bend follows its speed of rotation, in the direction of the movement */
    function flexOf(at, t, dur) {
      const h = 0.006, a = at(Math.max(0, t - h)), b = at(Math.min(1, t + h)), dt = Math.max(1e-4, (Math.min(1, t + h) - Math.max(0, t - h)) * dur), wy = cl((b.yaw - a.yaw) / dt, -9, 9), wx = cl((b.pitch - a.pitch) / dt, -6, 6), kx = 0.00055 * wy, ky = 0.00045 * wx, k = Math.hypot(kx, ky); return k < 1e-5 ? null : { k: Math.min(0.0045, k), a: Math.atan2(ky, kx) / D, c: 0, s: 0 };
    }
    /* where a posed card is in space */
    function single(p, E, auto) {
      const { W, H } = E, f = frame(ROOT, p.x * H, (LIFT + p.y) * H, p.z * H, p.yaw / D, p.pitch / D, p.roll / D); let b = p.k ? { k: p.k, a: p.ka, c: 0, s: 0 } : auto || null;
      /* a bent card that lies on the table rests on its middle: the edges that rise need nothing, those that would dip push it up */
      if (b && b.k < 0) { const half = b.a === 0 ? W / 2 : H / 2, dip = (1 - Math.cos(b.k * half)) / Math.abs(b.k) * Math.max(0, f.z[1]); f.o[1] += dip; }
      if (b && b.k > 0 && f.z[1] < -0.2) { const half = b.a === 0 ? W / 2 : H / 2; f.o[1] += (1 - Math.cos(b.k * half)) / b.k * -f.z[1]; }
      let lo = 1e9; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const q = Mock3T.bendAt(b, i * W / 2, j * H / 2); lo = Math.min(lo, f.o[1] + f.x[1] * q[0] + f.y[1] * q[1] + f.z[1] * q[2]); } if (lo < 0.25) f.o[1] += 0.25 - lo; return { f, bend: b };
    }

    /* ---- several cards ---- */
    const gatherMemo = {};
    function scatter(N) {
      if (gatherMemo[N]) return gatherMemo[N]; const x = [], z = [], ro = [], lv = [];
      for (let k = 0; k < N; k++) { const ph = k * 2.399 + 0.7, r = 0.55 + 1.1 * Math.sqrt((k + 0.5) / N) * (0.86 + 0.28 * hash(k + 1)); x.push(Math.cos(ph) * r * 1.15); z.push(Math.sin(ph) * r * 0.9); ro.push((hash(k + 31) - 0.5) * 150); let L = 0; for (let j = 0; j < k; j++) if (Math.hypot(x[k] - x[j], z[k] - z[j]) < 1.24) L = Math.max(L, lv[j] + 1); lv.push(L); }
      const ord = [...Array(N).keys()].sort((i, j) => lv[j] - lv[i] || i - j), rank = []; ord.forEach((k, r) => { rank[k] = r; }); return gatherMemo[N] = { x, z, ro, lv, rank };
    }
    const SCENES = {
      /* a hand of cards: a closed packet that opens around the thumb, breathes and sways as one */
      fan(t, E) { const { W, H, N } = E, mid = (N - 1) / 2, step = Math.min(17, 96 / Math.max(1, N - 1)), op = settle(sg(t, 0.05, 0.42), 0.75), br = 1 + 0.05 * Math.sin((t - 0.45) * TAU * 1.6) * sg(t, 0.45, 0.6), L = H * 0.98, am = mid * step * 1.12 * D, base = Math.max(H * 0.62, 8 + L * (1 - Math.cos(am)) + H / 2 * Math.cos(am) + W / 2 * Math.sin(am)), G = frame(ROOT, 0, base, 0, 9 * Math.sin(t * TAU) * sg(t, 0.15, 0.45), -4, 0), cards = [];
        for (let k = 0; k < N; k++) { const a = (k - mid) * step * op * br, r = a * D; cards.push({ i: k, f: frame(G, Math.sin(r) * L, (Math.cos(r) - 1) * L + 4, (k - mid) * 1.15, 0, 0, -a), bend: { k: 1 / 900, a: 0, c: 0, s: 0 }, sw: sg(t, 0.4 + k * 0.012, 0.8 + k * 0.012) }); }
        return { cards, cam: { yaw: 0, pitch: 7 } }; },
      /* a carousel: each card is one side of a turning prism, tall in the frame */
      parade(t, E) { const { W, H, N } = E, Rr = Math.max(W * 0.62, W / 2 / Math.tan(Math.PI / Math.max(3, N)) * 1.14 + 3), turn = -t * 360, cards = []; for (let k = 0; k < N; k++) { const ph = turn + k * 360 / N, r = ph * D; cards.push({ i: k, f: frame(ROOT, Math.sin(r) * Rr, H * 0.56 + 1.6 * Math.sin(t * TAU * 2 + k * 1.7), Math.cos(r) * Rr, ph, 0, 0) }); } return { cards, cam: { yaw: 0, pitch: 11 } }; },
      /* one after another they flutter down and land in a row, each a little over the one before */
      cascade(t, E) { const { W, H, N, T } = E, sp = Math.min(W + 5, H * 2.7 / N), mid = (N - 1) / 2, lap = sp < W ? 1 : 0, cards = [];
        for (let k = 0; k < N; k++) { const t0 = -0.1 + k * (0.52 / N), u = sg(t, t0, t0 + 0.2), e = 1 - u, sway = Math.sin(u * 8), tp = 13 * e * sway, tr = -11 * e * Math.cos(u * 6), sup = Math.abs(Math.sin(tp * D)) * H / 2 + Math.abs(Math.sin(tr * D)) * W / 2, hop = 2.2 * Math.sin(Math.PI * sg(t, t0 + 0.2, t0 + 0.26)), wv = sg(t, 0.72, 0.97), w = 9 * beat(k / Math.max(1, N - 1), wv * 1.5 - 0.25, 0.13) * (wv > 0 && wv < 1 ? 1 : 0) * (lap ? 0 : 1);
          cards.push({ i: k, free: u < 0.6, f: frame(frame(ROOT, (k - mid) * sp + 12 * e * sway, T * 0.6 + (lap ? k * 0.62 : 0) + H * 2.3 * Math.pow(e, 1.35) + 15 * k * e * e + sup * 1.02 + hop + w, 6 * e, 3 * (hash(k + 5) - 0.5) + 24 * e, 0, 0), 0, 0, 0, 0, -90 + tp, 0), tr, bend: { k: 0.0022 * e, a: 0, c: 0, s: 0 }, sw: sg(t, 0.62 + k * 0.012, 0.92 + k * 0.012) }); }
        for (const c of cards) { if (c.tr) c.f = frame(c.f, 0, 0, 0, c.tr, 0, 0); } return { cards, cam: { yaw: -8 + 14 * t + (E.tall ? 40 : 0), pitch: E.tall ? 34 : 44 } }; },
      /* front and back of the same card, side by side */
      duo(t, E) { const { W, H } = E, cards = []; for (let k = 0; k < 2; k++) { const s = k ? 1 : -1; cards.push({ i: 0, f: frame(ROOT, s * (W * 0.5 + 9), H * (0.56 + 0.012 * Math.sin(t * TAU + k * Math.PI)), 0, (k ? 180 : 0) - s * (12 + 7 * Math.sin(t * TAU)), 2.5 * Math.sin(t * TAU + k), 0), sw: k ? -1 : sg(t, 0.25, 0.75) }); } return { cards, cam: { yaw: 0, pitch: 5 } }; },
      /* a wall of cards seen from the back: a wave crosses it and turns them over */
      wall(t, E) { const { W, H, N } = E, cols = N <= 3 ? N : N === 4 ? 2 : N <= 6 ? 3 : N <= 8 ? 4 : N <= 10 ? 5 : N <= 18 ? 6 : 8, rows = Math.ceil(N / cols), cards = []; for (let k = 0; k < N; k++) { const c = k % cols, r = Math.floor(k / cols), inRow = Math.min(cols, N - r * cols), x = (c - (inRow - 1) / 2) * (W + 7), y = (rows - 1 - r) * (H + 7) + H / 2 + 8, d = (c + r * 0.7) / Math.max(1, cols + rows * 0.7), a = settle(sg(t, 0.1 + d * 0.3, 0.42 + d * 0.3), 0.8), up = Math.sin(Math.PI * sg(t, 0.1 + d * 0.3, 0.3 + d * 0.3)), wv = beat(d, sg(t, 0.72, 0.98) * 1.5 - 0.25, 0.14); cards.push({ i: k, f: frame(ROOT, x, y, 16 * up + 9 * wv, 180 * (1 - a), 0, 0), sw: sg(t, 0.46 + d * 0.2, 0.8 + d * 0.2) }); }
        return { cards, cam: { yaw: mix(-15, 9, sm(t)), pitch: 4 } }; },
      /* scattered on the table, the cards rise in a whirl, close in on one axis and fall back as a pile. Each keeps its own altitude from beginning to end: whatever their places, they cannot meet */
      deck(t, E) { const { W, H, N, T } = E, sc = scatter(N), th = T + 0.13, gap = cl(130 / N, 5.5, 15), cards = [];
        for (let k = 0; k < N; k++) { const r = N - 1 - sc.rank[k], q = r / Math.max(1, N - 1), h1 = hash(k + 1), h2 = hash(k + 31), up = sm2(sg(t, 0.03 + 0.14 * (1 - q), 0.27 + 0.14 * (1 - q))), dn = sg(t, 0.6 + 0.2 * q, 0.71 + 0.2 * q), high = up * (1 - dn * dn), e = sm2(sg(t, 0.14 + 0.1 * (1 - q), 0.6)), sq = sm(sg(t, 0.92, 0.96));
          const rr = Math.hypot(sc.x[k], sc.z[k]) * (1 - e), ph = Math.atan2(sc.z[k], sc.x[k]) + 2.3 * e, jx = (h1 - 0.5) * 0.02 * e * (1 - sq), jz = (h2 - 0.5) * 0.02 * e * (1 - sq), low = Math.max(sc.lv[k] * (1 - up), 0) * th;
          cards.push({ i: k, f: frame(ROOT, (Math.cos(ph) * rr + jx) * H, T * 0.55 + (up < 1 ? low + r * th * up : r * th) + high * (16 + r * gap) + 1.6 * Math.sin(Math.PI * sg(t, 0.94, 0.985)), (Math.sin(ph) * rr + jz) * H, (sc.ro[k] - 132) * (1 - e) + (h1 - 0.5) * 5 * e * (1 - sq), -90, 0), bend: { k: 0.0011 * high, a: 90, c: 0, s: 0 }, sw: sg(t, 0.3 + q * 0.1, 0.62 + q * 0.1), burst: k ? 0 : 0.6 * beat(t, 0.94, 0.03) }); }
        return { cards, cam: { yaw: mix(-16, 14, sm(t)), pitch: mix(50, 34, sm(sg(t, 0, 0.8))) } }; },
      /* a real riffle. The deck is cut; the inner ends of the two halves are bent up and fall in turn, one from the left, one from the right; the interleaved halves are arched
         like a bridge, which collapses from below; then they are pushed into one */
      shuffle(t, E) { const { W, H, N, T } = E, th = T + 0.09, half = Math.ceil(N / 2), ov = 13, xc = (W - ov) / 2, xa = W / 2 + 2.5, len = W * 0.71, c0 = W / 2 - len, cards = [], t0 = 0.27, dl = 0.32 / N; const cut = sg(t, 0.03, 0.17), sep = sm2(sg(cut, 0.1, 0.72)), upR = Math.sin(Math.PI * cl(cut * 1.02)) * 26, bendIn = sm(sg(t, 0.17, 0.26)), push = sm2(sg(t, 0.83, 0.92)), K0 = 0.0118;
        for (let k = 0; k < N; k++) { const left = k < half, i = left ? k : k - half, m = left ? Math.min(2 * i, N - 1 + 0) : Math.min(2 * i + 1, N - 1), side = left ? -1 : 1, rel = t0 + m * dl, u = sg(t, rel, rel + 0.045), fallen = u * u * (3 - 2 * u), th0 = 1.22 * bendIn * (1 - fallen);
          const run = cl((t - t0 - (left ? 0 : dl)) / (2 * dl), 0, i), zHeld = (i + run + (left ? 0 : sg(t, 0.2, t0))) * th, zStack = k * th, zCut = left ? zStack : mix(zStack, i * th, sm(sg(cut, 0.55, 1))) + upR; let z = t < 0.17 ? zCut : zHeld, x = side * mix(xa * sep, xc, bendIn) * (1 - push), yaw = 0, b = th0 > 0.004 ? { k: 1 / (len / th0 - z), a: 0, c: left ? c0 : -c0, s: left ? 1 : -1 } : null;
          /* the bridge: every card on its own shell, one thickness above the next */
          const ka = K0 * sm(sg(t, 0.645, 0.71)) * (1 - sm2(sg(t, 0.72, 0.8))); if (ka > 1e-5) { const Rb = 1 / ka, zz = m * th * (1 + 1.6 * Math.sin(Math.PI * sg(t, 0.69, 0.82))), Rm = Rb + zz, psi = x / Rm, te = (xc + W / 2) / Rb; x = Rm * Math.sin(psi); z = Rm * Math.cos(psi) - Rb * Math.cos(te) - (Rm - Rb) * (Math.cos(te) - 1) * 0; yaw = psi / D; b = { k: -1 / Rm, a: 0, c: 0, s: 0 }; } else z += m * th * 1.6 * Math.sin(Math.PI * sg(t, 0.69, 0.82)) * (t > 0.7 ? 1 : 0);
          const TF = frame(ROOT, 0, T * 0.55 + 1.6 * Math.sin(Math.PI * sg(t, 0.93, 0.98)), 0, 0, -90, 0); cards.push({ i: k, f: frame(TF, x, 0, z, yaw, 0, side * -1.2 * sep * (1 - push)), bend: b, burst: k ? 0 : 0.5 * beat(t, 0.94, 0.03) }); }
        return { cards, cam: { yaw: mix(16, -14, sm(t)), pitch: mix(34, 30, sm(t)) } }; },
      /* three cards are dealt face down from the deck, sliding low over the table, then turned over one at a time */
      deal(t, E) { const { W, H, N, T } = E, M = Math.min(3, N - 1), th = T + 0.12, dz = -H * 0.62, cards = [];
        for (let k = 0; k < N; k++) { const j = N - 1 - k, y0 = T * 0.55 + k * th; if (j >= M) { cards.push({ i: k, f: flipF(frame(ROOT, 0, y0, dz, 0, -90, 0)) }); continue; }
          const sx = (j - (M - 1) / 2) * (W + 13), t0 = 0.04 + j * 0.128, u = sg(t, t0, t0 + 0.19), e = out(u, 2.6), t1 = 0.52 + j * 0.135, v = sg(t, t1, t1 + 0.15), a = 180 * (1 - sm(v)), sup = Math.sin(a * D) * W / 2;
          const base = frame(ROOT, sx * e, mix(y0, T * 0.55, sm(u)) + (9 + 2 * j) * Math.sin(Math.PI * Math.pow(u, 0.7)) + sup * 1.03 + 9 * Math.sin(Math.PI * v), mix(dz, H * 0.58, e), (1 - e) * 180 * (j === 1 ? 1 : -1) + (hash(k) - 0.5) * 5 * e * (1 - sm(v)), -90, 0); cards.push({ i: k, f: frame(base, 0, 0, 0, a, 0, 0), bend: v > 0 && v < 1 ? { k: 0.0042 * Math.sin(Math.PI * v), a: 0, c: 0, s: 0 } : null, burst: 0.45 * beat(t, t1 + 0.13, 0.03), sw: sg(t, t1 + 0.12, t1 + 0.42) }); }
        return { cards, cam: { yaw: 7 * Math.sin(t * TAU * 0.5), pitch: 47 } }; },
      /* the deck is spread in a ribbon, each card leaning on the next; a wave turns them all over like dominoes, then back; the ribbon closes again */
      ribbon(t, E) { const { W, H, N, T } = E, th = T + 0.1, sp = cl(H * 2.7 / N, 7, 26), spr = sm2(sg(t, 0.03, 0.2)) * (1 - sm2(sg(t, 0.85, 0.97))), rest = Math.asin(cl(th * 1.5 / sp, 0, 0.5)), cards = [], total = (N - 1) * sp, w1 = sg(t, 0.24, 0.5), w2 = sg(t, 0.58, 0.82);
        for (let k = 0; k < N; k++) { const q = k / Math.max(1, N - 1), a1 = sm(sg(w1, q * 0.6, q * 0.6 + 0.4)), a2 = sm(sg(w2, (1 - q) * 0.6, (1 - q) * 0.6 + 0.4)), a = a1 * (1 - a2), lean = rest * spr * (1 + 0.004 * (N - k)), an = mix(lean, Math.PI - rest * spr * (1 + 0.004 * k), a), px = (k * sp - total / 2 - W * 0.5 * (1 - 0)) * spr - W / 2 * (1 - spr) + W * 0.5 * a * 0, y0 = T * 0.6 + (N - 1 - k) * th * (1 - spr);
          /* the card turns around its left long edge, which stays on the table; its back is up at first */
          const c = Math.cos(an), s = Math.sin(an), f = { o: [px + c * W / 2, y0 + s * W / 2 + 0.05, 0], x: [-c, -s, 0], y: [0, 0, -1], z: [s, -c, 0] }; cards.push({ i: k, f, sw: a > 0.98 ? 0.5 : -1 }); }
        return { cards, cam: { yaw: 9 * Math.sin(t * TAU) + (E.tall ? 46 : 0), pitch: E.tall ? 34 : 42 } }; },
      /* from one pile to the other: the cards rise one after another and pass over in an arch, turning around one axis, so that their planes never meet */
      arch(t, E) { const { W, H, N, T } = E, th = T + 0.12, rho = W * 1.28, run = 0.3, cards = []; for (let k = 0; k < N; k++) { const j = N - 1 - k, t0 = 0.06 + j * (0.54 / N), u = sg(t, t0, t0 + run), ph = Math.PI * mix(u, sm(u), 0.6), yb = mix(k * th, j * th, sm(u)) + T * 0.6; const s = Math.sin(ph), c = Math.cos(ph); cards.push({ i: k, f: { o: [-rho * c, yb + rho * s, 0], x: [-c, s, 0], y: [0, 0, -1], z: [-s, -c, 0] }, burst: k ? 0 : 0.4 * beat(t, 0.92, 0.04) }); }
        return { cards, cam: { yaw: mix(-22, 16, sm(t)) + (E.tall ? 34 : 0), pitch: 18 } }; },
    };
    const CAPS = { fan: 13, parade: 12, cascade: 9, duo: 2, wall: 24 }, MINS = { parade: 3, deck: 5, shuffle: 8, deal: 4, ribbon: 6, arch: 5 };
    const count = (id, n) => id === "duo" ? 2 : Math.max(MINS[id] || 2, Math.min(CAPS[id] || 24, n));
    /* the mirrored movement: places are mirrored, the cards themselves are not */
    const mirror = c => { const f = c.f, M = v => [-v[0], v[1], v[2]], N = v => [v[0], -v[1], -v[2]]; c.f = { o: M(f.o), x: N(f.x), y: M(f.y), z: M(f.z) }; if (c.bend) c.bend = { ...c.bend, a: 180 - c.bend.a }; return c; };
    function group(id, t, E) { const n = count(id, E.N), s = SCENES[id](t, { ...E, N: n }); if (E.flip) { s.cards.forEach(mirror); s.cam.yaw = -s.cam.yaw; } s.n = n; return s; }
    return { hash, pose, single, flexOf, group, count, mirror, SCENES, CAPS, MINS, P0, sm, LIFT };
  })();
