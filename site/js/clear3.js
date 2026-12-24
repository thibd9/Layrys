"use strict";
  /* ================= ClearMat: plexiglass, glass and plastics =================
     A clear object is not a white veil with lines drawn on it. What the eye reads is: the lamps mirrored by its faces, its edges, where the light that travels inside the
     sheet comes out, and what the edges show of the inside (the card, mirrored). Each of these is computed here, for each pixel, by following the light through the solid:
     it is bent on the way in (Snell), bounces on the inner walls as long as the angle is too flat for it to leave (total internal reflection, 42 degrees for plexiglass),
     loses a little of its colour with every millimetre, and is bent again on the way out. Every solid is a rounded plate, so the path is exact and takes a few operations:
     there is no second picture of the scene to draw, as the general method of three.js needs, and the whole is about twice as light.
     Refractive indices: plexiglass 1.49, window glass 1.52, rigid PVC 1.54, polycarbonate 1.585, polystyrene 1.59. Colour absorbed per millimetre: set by eye, after what the
     edges of these materials look like (green for window glass, bluish for the PVC of toploaders); makers do not publish it. */
  const ClearMat = (() => {
    const MATTER = {
      /* mk: what tells a plastic from a pane of glass. Light scattered per millimetre (a plastic is never quite empty), share of the edges that glows with it, whiteness of a welded border,
         softness of the mirrored lamps; mc: the colour of that light, and how much the waves of the surface are drawn out along its height (an extruded sheet is striped, a moulded one is not); sh: how much of the shadow is filled, inside and along the edges */
      /* pl: how strongly the fine edges show, how much the sides break up what is seen through them, and how much of the lamps the faces mirror. A moulded plastic has crisp thin edges, sides in pieces and faces that
         almost disappear; a pane of glass has none of the first two and mirrors everything */
      pmma: { n: 1.49, abs: [0.0005, 0.0004, 0.0004], wave: 0.002, mk: [0.004, 0.4, 0, 0.1], mc: [0.98, 0.99, 1], sh: [0.07, 0.3], pl: [0.9, 0.8, 0.22] }, glass: { n: 1.52, abs: [0.0078, 0.0015, 0.0038], wave: 0, mk: [0, 0, 0, 0], mc: [1, 1, 1], sh: [0.08, 0.8], pl: [0, 0, 1] }, ps: { n: 1.59, abs: [0.0005, 0.0004, 0.0005], wave: 0.006, mk: [0.007, 0.4, 0.2, 0.16], mc: [0.98, 0.99, 1], sh: [0.08, 0.32], pl: [1, 1, 0.14] }, pc: { n: 1.585, abs: [0.0008, 0.0006, 0.0006], wave: 0.006, mk: [0.007, 0.4, 0, 0.16], mc: [0.97, 0.99, 1], sh: [0.08, 0.32], pl: [1, 1, 0.14] },
      pvc: { n: 1.54, abs: [0.007, 0.0032, 0.0012], wave: 0.02, mk: [0.02, 0.45, 0.1, 0.22], mc: [0.93, 0.97, 1, 0.16], sh: [0.12, 0.36], pl: [0.9, 0.7, 0.3] }, pet: { n: 1.57, abs: [0.001, 0.0008, 0.0008], wave: 0.03, mk: [0.02, 0.4, 0, 0.16], mc: [0.96, 0.98, 1], sh: [0.12, 0.3], pl: [0.8, 0.6, 0.45] }, film: { n: 1.49, abs: [0.0012, 0.001, 0.0008], wave: 0.06, mk: [0.03, 0.45, 0.1, 0.26], mc: [0.96, 0.98, 1, 0.4], sh: [0.1, 0.28], pl: [0.7, 0.6, 0.4] } };
    const V = `varying vec3 vL, vN, vE, vW; varying mat3 vR;
      void main(){ vec3 X = modelMatrix[0].xyz, Y = modelMatrix[1].xyz, Z = modelMatrix[2].xyz, e = cameraPosition - modelMatrix[3].xyz, s = vec3(length(X), length(Y), length(Z));
        vR = mat3(X / s.x, Y / s.y, Z / s.z); vE = vec3(dot(e, vR[0]), dot(e, vR[1]), dot(e, vR[2])); vL = position * s; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
    /* the studio: a room that is dark on the side of the camera, the backdrop behind the subject, and up to five lamps. A lamp is a rectangle at its real place in the room, so its
       reflection slides over a face, and stops at the edge of the lamp, as it does on a photograph. uLk: softness of its edge, bars of a window (columns, rows), roundness */
    const STUDIO = `uniform vec3 uLp[5], uLu[5], uLv[5], uLn[5], uLc[5]; uniform vec4 uLk[5]; uniform vec3 uCam, uRoom, uFlo, uDimK; uniform float uRef;
      vec3 lamps(vec3 p, vec3 d, float blur){ vec3 c = vec3(0.0); for (int i = 0; i < 5; i++) { float q = dot(d, uLn[i]); if (q < 0.02 || uLc[i].g + uLc[i].r + uLc[i].b <= 0.0) continue; float t = dot(uLp[i] - p, uLn[i]) / q; if (t <= 0.0) continue; vec3 h = p + d * t - uLp[i];
          vec2 a = abs(vec2(dot(h, uLu[i]), dot(h, uLv[i]))); vec2 uv = vec2(dot(h, uLu[i]), dot(h, uLv[i])) * 0.5 + 0.5; float s = uLk[i].x + blur, g; if (uLk[i].w > 0.0) g = 1.0 - smoothstep(1.0 - s, 1.0 + s, length(a)); else { vec2 m = 1.0 - smoothstep(vec2(1.0 - s), vec2(1.0 + s), a); g = m.x * m.y; }
          if (uLk[i].y > 0.5) { vec2 b = abs(fract(uv * uLk[i].yz) - 0.5) / uLk[i].yz * 2.0; vec2 w = 1.0 / uLk[i].yz - b; float e = 0.02 + blur * 0.5; g *= mix(smoothstep(0.035 - e, 0.035 + e, w.x) * smoothstep(0.025 - e, 0.025 + e, w.y), 1.0, clamp(blur * 2.0, 0.0, 0.7)); }
          c += uLc[i] * g * (0.82 + 0.36 * uv.y) / (1.0 + blur * 1.6); } return c * uDimK; }
      vec3 room(vec3 d){ vec3 bk = s2l(max(lyBack(gl_FragCoord.xy), 0.0)); float k = dot(d, uCam); vec3 c = mix(bk, uRoom, smoothstep(-0.35, 0.5, k)); return mix(c, uFlo, smoothstep(-0.12, -0.75, d.y) * 0.7); }
      vec3 studio(vec3 p, vec3 d, float blur){ return room(d) + lamps(p, d, blur); }\n`;
    const F = `varying vec3 vL, vN, vE, vW; varying mat3 vR;
      uniform vec4 uBox, uWv, uFr, uCr, uC2, uSz, uS[4], uT[4], uMk, uBd, uPl; uniform vec3 uAbs, uTin, uGlo, uPip; uniform vec4 uMc; uniform float uN, uCz, uCd, uIri, uA0; uniform sampler2D uC0, uC1;
      float rr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      vec2 grr(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r, s = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0); if (q.x > 0.0 && q.y > 0.0) return normalize(q) * s; return q.x > q.y ? vec2(s.x, 0.0) : vec2(0.0, s.y); }
      float fres(float c, float n){ float f0 = (n - 1.0) / (n + 1.0); f0 *= f0; return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
      /* from inside the plate, the distance to its side walls and the direction of the wall */
      float wall(vec2 p, vec2 d, vec2 b, float r, out vec2 n){ vec2 sg = vec2(d.x < 0.0 ? -1.0 : 1.0, d.y < 0.0 ? -1.0 : 1.0), t2 = (b - sg * p) / max(abs(d), vec2(1e-5)); float t; if (t2.x < t2.y) { t = t2.x; n = vec2(sg.x, 0.0); } else { t = t2.y; n = vec2(0.0, sg.y); }
        vec2 h = p + d * t; if (abs(h.x) > b.x - r && abs(h.y) > b.y - r) { vec2 c = vec2(h.x < 0.0 ? -1.0 : 1.0, h.y < 0.0 ? -1.0 : 1.0) * (b - r), o = p - c; float A = max(dot(d, d), 1e-8), B = dot(o, d), C = dot(o, o) - r * r, q = B * B - A * C; if (q > 0.0) { t = max((-B + sqrt(q)) / A, 0.0); n = normalize(o + d * t); } } return max(t, 0.0); }
      vec3 irid(float c, vec3 q){ /* a film a few hundred nanometres thick, never quite even: the colour runs along the plate and turns with the eye */ float th = 1.55 + 0.55 * q.x + 0.42 * q.y + 0.09 * sin(q.x * 5.0 + q.y * 3.0) - 1.1 * (1.0 - c); vec3 k = 0.5 + 0.5 * cos(6.2832 * (vec3(1.0, 1.21, 1.42) * (th * sqrt(1.0 - (1.0 - c * c) / 2.2)) + 0.12)); return k * k; }
      /* the seat of a card in a moulded case: its corners are relieved, so that nothing presses on the corners of the card */
      float seat(vec2 q, vec2 b){ return min(rr(q, b, 0.35), rr(abs(q) - b + 2.5, vec2(3.75), 0.3)); }
      void main(){
        vec3 N = normalize(vN), V = normalize(vL - vE); if (dot(N, V) > 0.0) N = -N; float an = abs(N.z), zf = step(0.9, an), sz = N.z < 0.0 ? -1.0 : 1.0, blur = uWv.z + uMk.w, line = 0.0, glint = 0.0, weld = 0.0; vec2 tilt = vec2(0.0);
        /* how a fine edge of clear plastic shows: it sends towards the eye something else than what is behind it. In front of a pale ground it is a thin dark line, in front of a dark one a thin pale line */
        vec3 bk = s2l(max(lyBack(gl_FragCoord.xy), 0.0)); float day = smoothstep(0.03, 0.2, dot(bk, vec3(0.3, 0.59, 0.11))); vec3 ink = mix(bk * 0.6 + 0.26 * uDimK, bk * 0.11, day), hi = mix(bk + 0.5 * uDimK, min(bk * 1.14 + 0.05, vec3(1.15)), day);
        if (zf > 0.5) {
          if (uWv.x > 0.0) { vec2 q = vL.xy * vec2(1.0, uMc.w) * uWv.y + sz * 7.3; float e = 0.35; tilt += vec2(vn(q + vec2(e, 0.0)) - vn(q - vec2(e, 0.0)), vn(q + vec2(0.0, e)) - vn(q - vec2(0.0, e))) * uWv.x; }
          float px = max(length(vec2(dFdx(vL.x), dFdy(vL.x))), length(vec2(dFdx(vL.y), dFdy(vL.y)))); 
          vec3 D0 = refract(V, N, 1.0 / uN); vec2 sl = D0.xy / max(abs(D0.z), 0.05);
          for (int i = 0; i < 4; i++) { if (uT[i].y <= 0.0) break; float dp = i == 0 ? uSz.x : i == 1 ? uSz.y : i == 2 ? uSz.z : uSz.w; vec2 q = vL.xy + sl * dp - uS[i].xy; /* seen through the material, a relief moulded deeper sits a little aside */ float d = uT[i].x < 0.0 ? seat(q, uS[i].zw) : rr(q, uS[i].zw, uT[i].x), hw = uT[i].y * (uPl.y > 0.0 ? 0.36 : 1.0), w = max(hw, px * 0.6), kv = min(1.0, hw / w * 1.35), m = (1.0 - smoothstep(w * 0.6, w + px * 0.7, abs(d))) * kv;
            if (uT[i].w > 0.0) weld = max(weld, m * uT[i].w); else if (m > 0.0) { tilt += grr(q, uS[i].zw, max(uT[i].x, 0.3)) * uT[i].z * m * (uPl.y > 0.0 ? 0.2 : 1.0); line = max(line, m * (0.42 + 0.58 * smoothstep(0.25, 0.7, vn(q * 0.075 + float(i) * 9.1 + V.xy * 4.0)))); }
            if (uPl.y > 0.0 && uT[i].w <= 0.0) glint = max(glint, (1.0 - smoothstep(w * 0.5, w + px * 0.7, abs(d + w * 2.1))) * kv * smoothstep(0.35, 0.8, vn(q * 0.06 + 31.0 - V.xy * 5.0))); }
        }
        vec3 Ns = normalize(N + vec3(tilt, 0.0)); float c = max(-dot(Ns, V), 0.0), f = fres(c, uN), f2 = 2.0 * f / (1.0 + f); vec3 Rw = vR * reflect(V, Ns);
        vec3 ref = (lamps(vW, Rw, blur) * uPl.z + max(room(Rw) * 0.55, bk * 0.98 * step(0.001, uPl.x))) * f2; ref = ref / (1.0 + max(ref.r, max(ref.g, ref.b)) * 1.15) * uRef;
        if (uIri > 0.0) { vec3 ic = irid(c, vL / max(uBox.x, uBox.y)); ref += ic * (0.16 + 0.5 * room(Rw) + 0.22 * lamps(vW, Rw, 0.5)) * uIri * mix(0.55, 1.0, 1.0 - c) * uDimK; }
        vec3 rgb = ref; float al = 1.0;
        if (uBox.z < -1.5) { /* the cut edge of a sheet: a thread of light and shade */
          float n = vn(vec2((vL.x + vL.y) * 0.09 + V.x * 5.0, 3.0)), up = step(0.5, N.y); rgb = mix(hi, ink, up > 0.5 ? 0.45 + 0.4 * smoothstep(0.25, 0.7, n) : smoothstep(0.3, 0.7, n) * 0.6 + 0.12) * exp(-uAbs * 8.0); al = up > 0.5 ? 0.95 : 0.72; rgb *= al; }
        else if (uBox.z <= 0.0) { /* a thin sheet: what is behind it is seen straight through. Where it is pressed into a step, it bends the light: a fine line */
          float T = 1.0 - uA0; vec3 th = exp(-uAbs * 2.0 / max(c, 0.2)); float mn = min(th.r, min(th.g, th.b)); if (zf < 0.5 && uBox.z > -0.5) { vec3 D = refract(V, N, 1.0 / uN); rgb += (1.0 - f) * studio(vW, vR * D, blur + 0.2); } else { al = 1.0 - (1.0 - f2) * mn * T; rgb += (th - mn) * 0.5 * uDimK + uA0 * (uFlo * 0.5 + 0.3) * uDimK * step(uBox.z, -0.5); }
          if (uBox.z < -0.5 && uPl.x > 0.0) { float sl = 1.0 - smoothstep(0.74, 0.985, an), up = smoothstep(-0.25, 0.35, dot(vR * N, vec3(-0.45, 0.75, 0.3))); vec3 lc = mix(ink, hi, up); float k = sl * uPl.x * 0.7; rgb = mix(rgb, lc, k); al = mix(al, 1.0, k); if (zf > 0.5 && line > 0.0) { k = line * uPl.x * 0.6; rgb = mix(rgb, ink, k); al = mix(al, 1.0, k); } }
        } else {
          /* inside the solid. ot: the light left through the opposite face without touching a wall: the picture already drawn behind is the right one */
          vec3 P = vL, D = refract(V, N, 1.0 / uN), D1 = D, got = vec3(0.0), thr = vec3(1.0); float len = 0.0, hit = 0.0, r = min(uBox.w, min(uBox.x, uBox.y)); bool ot = false, done = false; P -= N * 1e-3;
          for (int i = 0; i < 6; i++) {
            float dz = D.z < 0.0 ? -1.0 : 1.0, tz = max((uBox.z - dz * P.z) / max(abs(D.z), 1e-5), 0.0); vec2 wn; float tw = wall(P.xy, D.xy, uBox.xy, r, wn), t = min(tz, tw);
            if (uCd > 0.5 && (i > 0 || zf < 0.5)) { float tc = (uCz - P.z) / (abs(D.z) < 1e-5 ? 1e-5 : D.z); if (tc > 1e-3 && tc < t) { vec2 h = P.xy + D.xy * tc - uCr.xy; if (rr(h, uCr.zw, 3.0) < 0.0) { vec2 q = h / uCr.zw * 0.5; got = (D.z < 0.0 ? texture2D(uC0, vec2(q.x + 0.5, 0.5 - q.y), 1.0).rgb : texture2D(uC1, vec2(0.5 - q.x, 0.5 - q.y), 1.0).rgb) * 0.82 * uDimK; len += tc; hit = 1.0; done = true; break; } } }
            P += D * t; len += t; vec3 n = tz <= tw ? vec3(0.0, 0.0, dz) : vec3(wn, 0.0); if (i == 0 && tz <= tw && zf > 0.5) { ot = true; done = true; break; }
            vec3 E = refract(D, -n, uN); if (dot(E, E) > 0.01) { got = min(studio(vW, vR * E, blur + 0.04 * float(i)), vec3(zf < 0.5 && an > 0.05 ? 1.0 : 1.7)); done = true; break; } D = reflect(D, n); thr *= 0.97; P -= n * 1e-3;
          }
          vec3 ab = exp(-uAbs * len); if (!done) got = room(vR * D) * 0.9 + 0.25 * lamps(vW, vR * D, 0.6);
          if (ot) { float mn = min(ab.r, min(ab.g, ab.b)); al = 1.0 - (1.0 - f2) * mn; rgb += (ab - mn) * 0.55 * uDimK;
            if (uMk.x > 0.0) { float s = 1.0 - exp(-uMk.x * len); if (uBd.z > 0.0) s = max(s, uMk.z * smoothstep(-0.2, 0.2, rr(vL.xy - uBd.xy, uBd.zw, 1.2))); rgb = mix(rgb, uMc.rgb * (uFlo * 0.62 + 0.36) * uDimK + ref, s); al = mix(al, 1.0, s); }
            if (uPl.y > 0.0) { float k = glint * 0.42 * uPl.x; rgb = mix(rgb, hi, k); al = mix(al, 1.0, k); k = line * 0.7 * uPl.x; rgb = mix(rgb, mix(ink, uGlo + ink, 0.5), k); al = mix(al, 1.0, k); }
            else if (line > 0.0) { vec3 D2 = refract(V, Ns, 1.0 / uN), E = refract(D2, vec3(0.0, 0.0, sz), uN); if (dot(E, E) < 0.01) E = reflect(D2, vec3(0.0, 0.0, sz)); float k = line * 0.62; rgb = mix(rgb, studio(vW, vR * E, blur + 0.12) * 0.92 + ref, k); al = mix(al, 1.0, k); } }
          else if (uPl.y > 0.0) {
            /* the sides of a moulded or sawn plastic part. They are as clear as its faces, but what is seen through them comes in pieces: the ground behind, a dark corner of the room, a strip of the card.
               The pieces are long, broken by the irregularities of the mould, closer together towards the corners, and they slide along the edge when the object turns */
            bool vx = abs(N.x) > abs(N.y); float s = vx ? vL.y : vL.x, hl = vx ? uBox.y : uBox.x, sd = uPl.w + (vx ? (N.x > 0.0 ? 1.7 : 5.3) : (N.y > 0.0 ? 8.9 : 12.1)), mv = (vx ? D1.y : D1.x) * 2.4 + D1.z * 0.9, cn = exp(-max(hl - abs(s), 0.0) / 8.0), bev = an > 0.25 ? 1.0 : 0.0, tl = smoothstep(76.0, 95.0, max(uBox.x, uBox.y)), tk = max(smoothstep(3.4, 4.1, uBox.z), tl), zq = mix(1.0, 0.28, tl), fc = 1.0 - 0.62 * smoothstep(0.45, 0.9, abs(dot(N, V))) /* seen square on, a side is nearly as clear as a face */; /* a thick plate, or a long one, is polished: long quiet streaks instead of short pieces */
            float a1 = vn(vec2(s * mix(0.115, 0.022, tk) + mv * (1.0 - 0.6 * tk) + sd * 3.1, vL.z * zq * mix(0.42, 0.62, tk) + sd)), a2 = vn(vec2(s * mix(0.62, 0.05, tk) + mv * 2.0 + sd, vL.z * zq * mix(1.15, 1.6, tk) + sd * 2.0)), a = a1 * 0.68 + a2 * 0.32, dk = smoothstep(0.62 - 0.2 * cn - 0.1 * tk, 0.68 - 0.18 * cn + 0.12 * tk, a) * (1.0 - 0.45 * tk) * fc, lt = smoothstep(0.36 + 0.1 * tk, 0.26, a) * fc;
            vec3 body = mix(hit > 0.5 ? bk * 0.92 : min(got, vec3(1.1)), bk * 0.86 + uFlo * 0.04, 0.6), tn = exp(-uAbs * min(len, 34.0));
            if (hit > 0.5) body = mix(body, got * 1.12, smoothstep(0.4, 0.46, vn(vec2(s * mix(0.17, 0.05, tk) + mv + sd, vL.z * zq * 0.5 + 2.0)) * 0.7 + a2 * 0.3) * 0.86 * uPl.y);
            body = mix(body, hi, lt * 0.55 * uPl.y); body = mix(body, ink, dk * 0.62 * uPl.y);
            if (bev > 0.5) { float b = vn(vec2(s * 0.045 + mv * 0.7 + sd * 2.3, 4.0 + N.z)); body = mix(hi, ink, (smoothstep(0.34, 0.62, b) * 0.72 + 0.2) * uPl.x); }
            if (uWv.w > 0.5 && bev < 0.5) { float pz = length(vec2(dFdx(vL.z), dFdy(vL.z))); body = mix(body, ink, 0.5 * (1.0 - smoothstep(0.06, 0.06 + max(pz, 0.05), abs(vL.z)))); }
            al = 0.9; rgb = body * tn * al + ref * (bev > 0.5 ? 0.35 : 0.6); }
          else { rgb += (1.0 - f) * got * thr * ab; if (uWv.w > 0.5 && zf < 0.5) { float pz = length(vec2(dFdx(vL.z), dFdy(vL.z))); rgb *= 1.0 - 0.55 * (1.0 - smoothstep(0.1, 0.1 + max(pz, 0.05), abs(vL.z))); } }
          if (uGlo.r + uGlo.g + uGlo.b > 0.0) { float k = ot ? 0.0 : mix(0.55, 0.9, 1.0 - zf); rgb = mix(rgb, uGlo * (0.75 + 0.35 * got) * max(uDimK, vec3(0.55)) + ref, k); al = max(al, k); }
          if (uPip.r + uPip.g + uPip.b > 0.0) { float hgt = clamp(vL.y / uBox.y * 0.5 + 0.5, 0.0, 1.0), k = (ot ? 0.0 : 0.55 + 0.45 * hgt) + line * 0.6 + weld * 0.4; rgb += uPip * (k + pow(1.0 - hgt, 5.0) * 0.35); }
        }
        if (weld > 0.0) { vec3 wc = mix((uFlo * 0.6 + 0.35) * uDimK, bk * 0.8 + 0.06, uPl.y > 0.0 ? 0.6 : 0.0); rgb = mix(rgb, wc, weld); al = mix(al, 1.0, weld); }
        /* sanded: the light is scattered in every direction. A window can be left polished in front of the card */
        if (uFr.x > 0.0) { float k = uFr.x; if (uFr.y > 0.5 && zf > 0.5) { float d = rr(vL.xy - uCr.xy, uCr.zw + uFr.z, 4.0); if (uC2.z > 0.0) d = min(d, rr(vL.xy - uC2.xy, uC2.zw + 0.3, 1.4)); k *= smoothstep(-0.12, 0.12, d); } vec3 nw = vR * N; float lit = 0.62 + 0.26 * max(nw.y, 0.0) + 0.2 * max(dot(nw, uCam), 0.0) - 0.08 * (vn(vL.xy * 9.0) - 0.5); vec3 fc = uTin * lit * uDimK * mix(vec3(1.0), room(-uCam) + 0.25, 0.4); rgb = mix(rgb, fc + ref * 0.25, k); al = mix(al, 1.0, k); }
        gl_FragColor = vec4(rgb, clamp(al, 0.0, 1.0)); }`;
    const hex = h => { const n = parseInt(String(h || "#fff").replace("#", ""), 16) || 0, s = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return [s((n >> 16) & 255), s((n >> 8) & 255), s(n & 255)]; };
    /* what the user can ask for: the same object in another material. T: what is left of the light, by colour, after crossing the whole thickness */
    const LOOKS = {
      "": { name: "Comme en vrai" }, pmma: { name: "Plexiglas", m: "pmma" }, glass: { name: "Verre", m: "glass" }, ps: { name: "Plastique injecté", m: "ps" }, frost: { name: "Givré", m: "pmma", frost: 0.62 }, smoke: { name: "Fumé", m: "pmma", T: [0.42, 0.41, 0.4] }, tint: { name: "Teinté", m: "pmma", col: true }, fluo: { name: "Fluo", m: "pmma", col: true, fluo: true }, irid: { name: "Irisé", m: "pmma", irid: 0.75 } };
    /* one description (made by the scenes) to the values of the shader */
    function values(cl, box) {
      const L = LOOKS[cl.look] || LOOKS[""], M = MATTER[L.m || cl.m] || MATTER.pmma, th = box ? box[2] : 2, c = cl.col ? hex(cl.col) : [1, 0.3, 0.5]; let abs = M.abs.map(v => v * (cl.dense || 1));
      const T = L.T || (L.col && !L.fluo ? c.map(v => 0.52 + 0.46 * v) : L.fluo ? c.map(v => 0.86 + 0.14 * v) : null); if (T) abs = T.map(v => -Math.log(Math.max(0.05, v)) / Math.max(1.5, th));
      return { n: M.n, mk: M.mk, mc: M.mc, pl: cl.lamp === undefined ? M.pl : [M.pl[0], M.pl[1], cl.lamp], sh: [Math.min(0.85, 1 - (1 - M.sh[0]) * (T ? (T[0] + T[1] + T[2]) / 3 : 1) + (L.frost || 0) * 0.35), M.sh[1]], abs, wave: cl.wave !== undefined && !L.m ? cl.wave : M.wave, frost: Math.max(L.frost || 0, cl.frost || 0), irid: L.irid || 0, glo: L.fluo ? c.map(v => 0.12 + v * 1.25) : [0, 0, 0] };
    }
    /* the lamps of each mood: [azimuth, elevation, distance, half width, half height (in scene radii), tilt, brightness, colour, softness, columns, rows, round]. Azimuth 0 is in front, like the key light */
    const W1 = [1, 0.985, 0.96], C1 = [0.93, 0.97, 1];
    const RIGS = {
      studio: [[37, 9, 4, 0.9, 1.35, 16, 3.6, W1, 0.05], [-46, 24, 4, 1.2, 1.2, -10, 2.8, W1, 0.09], [10, 84, 3.4, 2.1, 1.3, 0, 4.2, W1, 0.12], [168, 26, 4, 1.5, 0.5, 0, 3, W1, 0.12], [98, 8, 4, 0.35, 2, 0, 3.4, W1, 0.08]],
      contrast: [[31, 10, 4, 0.34, 1.9, 14, 6.2, W1, 0.03], [-62, 20, 4, 0.5, 1.8, -8, 5, W1, 0.05], [0, 86, 3.6, 1, 0.8, 0, 3, W1, 0.1], [160, 30, 4, 0.8, 0.4, 0, 4.4, W1, 0.08], [-128, 10, 4, 0.3, 2, 0, 4, C1, 0.08]],
      vitrine: [[24, 34, 3, 0.16, 0.16, 0, 9, [1, 0.88, 0.68], 0.2, 0, 0, 1], [-18, 38, 3, 0.16, 0.16, 0, 9, [1, 0.88, 0.68], 0.2, 0, 0, 1], [52, 30, 3.2, 0.16, 0.16, 0, 8, [1, 0.88, 0.68], 0.2, 0, 0, 1], [0, 86, 3, 1.8, 0.3, 0, 5, [1, 0.9, 0.74], 0.12], [170, 34, 3.4, 1.6, 0.18, 0, 5, [1, 0.88, 0.7], 0.12]],
      jour: [[36, 9, 4.2, 0.95, 1.4, 6, 3.8, C1, 0.012, 2, 3], [-70, 16, 4.6, 0.8, 1.4, -4, 2.6, C1, 0.02, 2, 3], [0, 88, 4, 2.4, 2, 0, 1.8, C1, 0.3], [165, 14, 5, 1.8, 0.8, 0, 1.6, C1, 0.3], [0, -90, 1, 0, 0, 0, 0, C1, 0.1]],
      contre: [[150, 30, 3.6, 1.1, 1.1, 8, 6, W1, 0.08], [-155, 26, 3.8, 0.4, 1.6, -6, 5.4, W1, 0.08], [32, 24, 4, 0.22, 1.6, 10, 2.6, W1, 0.08], [0, 86, 3.4, 1.4, 1, 0, 2.6, W1, 0.15], [-78, 10, 4, 0.3, 1.8, 0, 3, W1, 0.1]],
      neon: [[30, 10, 3.4, 0.07, 1.7, 14, 13, [1, 0.12, 0.62], 0.35], [-28, 16, 3.4, 0.07, 1.7, -16, 12, [0.08, 0.72, 1], 0.35], [100, 10, 3.4, 0.12, 2, 0, 9, [1, 0.12, 0.62], 0.3], [-110, 10, 3.4, 0.12, 2, 0, 9, [0.08, 0.72, 1], 0.3], [0, 85, 3.4, 1.3, 0.1, 0, 6, [0.55, 0.3, 1], 0.3]],
      sunset: [[-58, 12, 4.4, 1, 1.3, 5, 4.6, [1, 0.5, 0.2], 0.015, 2, 3], [44, 12, 4.6, 0.75, 1.3, -4, 2, [1, 0.55, 0.3], 0.03, 2, 3], [0, 88, 4, 2, 1.6, 0, 1, [0.5, 0.45, 0.75], 0.3], [160, 12, 4.4, 1.5, 0.5, 0, 3, [1, 0.45, 0.2], 0.25], [0, -90, 1, 0, 0, 0, 0, W1, 0.1]] };
    RIGS.uv = RIGS.studio; RIGS.dark = RIGS.studio;
    return { V, F, STUDIO, MATTER, LOOKS, RIGS, values, hex };
  })();
