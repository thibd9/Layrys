  /* ================= Mock3T: the mock-ups drawn with three.js =================
     Same interface as Mock3D (tex, upload, mesh, draw, camera, resize) and the same scene description (a list of items: a mesh or a unit quad, a frame, a kind of
     material and its parameters), so a product moves from one engine to the other without its scene being rewritten.
     What three.js brings: physically based materials (clear plastic that refracts what is behind it, polished metal), a studio reflected by every surface,
     soft shadows cast by the real geometry, and the reflection of the scene in the floor.
     How a clear object is built: its faces refract what was drawn before them. So everything that must be seen through them (the card, the screws, but also the
     veils, the light bands of the far faces, the labels) is drawn first, with the solid objects, in the order of its layer.
     Units are millimetres, y is up, z points to the viewer. */
  const Mock3T = (() => {
    const D = Math.PI / 180;
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cv2 = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
    const s2l = v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    const GLSL = "float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }\nfloat vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }\nvec3 s2l(vec3 c){ return mix(pow(c*0.9478672986+0.0521327014, vec3(2.4)), c*0.0773993808, vec3(lessThanEqual(c, vec3(0.04045)))); }\n";
    /* the floor: its colour is the one the interface chose, darkened by the cast shadows, with the faint reflection of what stands on it, and it fades into the backdrop.
       It is computed as a screen colour, like the first engine, then handed over in linear light. */
    const FLOOR = `{ float fall = 1.0 - smoothstep(0.30, 1.0, length(vWp.xz) / uRad); vec3 base = uCol;
      if (uSt > 0.5 && uSt < 1.5) { float pl = floor(vWp.z / 95.); float g = vn(vec2(vWp.x * 0.012 + pl * 5.1, vWp.z * 0.55)) * 0.6 + vn(vec2(vWp.x * 0.06 + pl * 2.3, vWp.z * 2.4)) * 0.4; base *= 0.78 + 0.4 * g; float fz = fract(vWp.z / 95.); base *= 1. - 0.35 * (smoothstep(0.02, 0., fz) + smoothstep(0.98, 1., fz)); }
      else if (uSt > 1.5 && uSt < 2.5) { base *= 0.88 + 0.22 * vn(vWp.xz * 1.7) * vn(vWp.xz * 0.37 + 3.); }
      else if (uSt > 2.5) { base *= 0.80 + 0.3 * vn(vWp.xz * 0.045) + 0.1 * vn(vWp.xz * 0.7); }
      vec3 c = base * uLit * (1.0 - (1.0 - getShadowMask()) * uSh);
      vec3 fv = normalize(cameraPosition - vWp); vec4 rf = texture2D(uRefl, vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y), 1.4);
      c = mix(c, pow(max(rf.rgb, 0.0), vec3(0.4545)), clamp(rf.a, 0.0, 1.0) * clamp(uMir * (0.7 + 1.5 * pow(1.0 - max(fv.y, 0.0), 3.0)), 0.0, 0.9));
      gl_FragColor = vec4(s2l(mix(uBg, c, fall)), 1.0); }`;
    /* what a thick clear plate adds to the light: bright bands where the light it pipes comes out along its edges, a soft streak sliding over its faces, and on its
       polished sides the wavy glints of the inside. These layers are drawn before the refracting surfaces, so the far ones are seen, bent, through the near ones. */
    const OV_V = "varying vec2 vU; varying vec3 vN, vW; void main(){ vU = uv; vN = mat3(modelMatrix) * normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
    const OV_H = "varying vec2 vU; varying vec3 vN, vW; uniform vec4 uEs, uR, uP; uniform vec3 uTint, uKeyD, uDimK; uniform float uEa, uGl, uA;\nfloat rr(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }\nfloat ln(float dd, float w, float px){ return 1.-smoothstep(w, w+px, abs(dd)); }\nvoid main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N, V) < 0.0) N = -N; vec3 Rf = reflect(-V, N); float lit = 0.74 + 0.26 * max(dot(N, uKeyD), 0.0);\n";
    const OV_FACE = OV_H + `vec2 ep = abs((vU - 0.5) * uEs.xy) - (uEs.xy * 0.5 - uEs.z); float ed = uEs.z - length(max(ep, 0.0)) - min(max(ep.x, ep.y), 0.0); float eg = uEs.w > 0.0 ? smoothstep(uEs.w, 0.0, ed) : 0.0;
      float tt = (vU.x - 0.5) + (vU.y - 0.5) * 0.6 + Rf.x * 1.6 + Rf.y * 0.9; float shn = uGl * (exp(-pow((tt - 0.15) * 4.5, 2.0)) + 0.5 * exp(-pow((tt + 0.42) * 9.0, 2.0)));
      gl_FragColor = vec4(uTint * uDimK * lit, clamp(eg * eg * uEa * 0.8 + shn * 0.04, 0.0, 1.0));\n #include <encodings_fragment>\n }`;
    const OV_EDGE = OV_H + `float e = abs(vU.y - 0.5) * 2.0, l2 = smoothstep(0.5, 1.0, e), pipe = 0.5 + 0.5 * sin(vU.x * 31.4 + Rf.x * 5.0 + Rf.z * 4.0), fres = pow(1.0 - abs(dot(N, V)), 4.0);
      gl_FragColor = vec4((uTint * lit + vec3(pow(pipe, 6.0) * 0.22)) * uDimK, clamp(uA * (0.5 + 0.8 * pipe) + l2 * 0.46 + fres * 0.25, 0.0, 0.9));\n #include <encodings_fragment>\n }`;
    /* moulded clear shells: what is engraved in them is drawn as fine light lines with their shadow line, over a body that is clearer above the card.
       12: a magnetic holder (well, inner step, side rails, clips, pull tab, magnet seat). 14: a graded slab (card well with its step, label window, inner rim). */
    const OV_SHEEN = "float tt = (vU.x - 0.5) + (vU.y - 0.5) * 0.6 + Rf.x * 1.6 + Rf.y * 0.9; float sheen = exp(-pow((tt - 0.15) * 4.5, 2.0)) + 0.45 * exp(-pow((tt + 0.42) * 9.0, 2.0));\n";
    const OV_OUT = "gl_FragColor = vec4(uTint * uDimK * lit * sa / max(al, 1e-4), al);\n #include <encodings_fragment>\n }";
    const OV_OT = OV_H + `vec2 q = (vU - 0.5) * uEs.xy, hs = uEs.xy * 0.5; float d = rr(q, hs, uEs.z), cy = uR.z; vec2 wh = uR.xy; float top = cy + wh.y, px = max(fwidth(q.x), fwidth(q.y)) * 1.1;
      float dW = rr(q - vec2(0., cy), wh, 1.2);
      float dIn = min(rr(q - vec2(0., (top - hs.y + 1.8) * 0.5), vec2(hs.x - 1.8, (top + hs.y - 1.8) * 0.5), 1.3), rr(q - vec2(0., top + 1.6), vec2(hs.x - 7.4, 2.2), 0.9));
      float dRail = rr(vec2(abs(q.x) - (hs.x - 3.35), q.y - cy), vec2(0.7, wh.y - 7.), 0.6), dClip = rr(vec2(abs(q.x) - hs.x * 0.48, q.y + hs.y - 4.3), vec2(2.9, 2.1), 0.6);
      float dTab = rr(q - vec2(0., hs.y - 0.4), vec2(7.6, 1.5), 0.7), dSeat = length(q - vec2(0., hs.y - 5.2)) - 2.05;
      float lb = max(max(ln(dW, 0.15, px), ln(dIn, 0.12, px)), max(max(ln(dRail, 0.1, px), ln(dClip, 0.12, px)), max(ln(dTab, 0.11, px), ln(dSeat, 0.13, px))));
      float o2 = 0.34, ld = max(max(ln(dW - o2, 0.2, px), ln(dIn + o2, 0.16, px)), max(max(ln(dRail + o2, 0.12, px), ln(dClip + o2, 0.14, px)), max(ln(dTab + o2, 0.12, px), ln(dSeat - o2, 0.16, px))));
      float outl = smoothstep(-1., 0., d), outd = ln(d + 1.5, 0.3, px), fr = smoothstep(-px, px, dW), seat = (1. - smoothstep(-px, px, dSeat)) * 0.2;
      ` + OV_SHEEN + `float sa = clamp(mix(uP.w, uP.z, fr) + seat + outl * 0.42 + lb * uP.y + sheen * 0.03, 0., 1.), al = clamp(sa + (ld * 0.26 + outd * 0.2) * (1. - lb), 0., 1.);
      ` + OV_OUT;
    const OV_SLAB = OV_H + `vec2 q = (vU - 0.5) * uEs.xy, hs = uEs.xy * 0.5; float d = rr(q, hs, uEs.z), px = max(fwidth(q.x), fwidth(q.y)) * 1.1;
      float dW = rr(q - vec2(0., uR.z), uR.xy, 2.6), dW2 = rr(q - vec2(0., uR.z), uR.xy + vec2(2.4), 3.4), dL = rr(q - vec2(0., uR.w), vec2(hs.x - 4.1, 11.9), 1.3), dR = d + 3.2;
      float lb = max(max(ln(dW, 0.14, px), ln(dW2, 0.1, px)), max(ln(dL, 0.14, px), ln(dR, 0.12, px))), o2 = 0.34, ld = max(max(ln(dW - o2, 0.2, px), ln(dW2 + o2, 0.14, px)), max(ln(dL - o2, 0.2, px), ln(dR + o2, 0.16, px)));
      float clear = min(smoothstep(-px, px, dW), smoothstep(-px, px, dL));
      ` + OV_SHEEN + `float sa = clamp(mix(uP.w, uP.z, clear) + lb * uP.y + sheen * 0.03, 0., 1.), al = clamp(sa + ld * 0.24 * (1. - lb), 0., 1.);
      ` + OV_OUT;
    /* light coming out of a lit base and fading up a clear plate */
    const OV_GLOW = GLSL + "varying vec2 vU; uniform vec3 uTint; uniform vec4 uP;\nvoid main(){ float gy = uP.z > 0.5 ? 1.0 - vU.y : vU.y; float g = pow(clamp(gy, 0., 1.), uP.y) * smoothstep(0., 0.06, vU.x) * smoothstep(1., 0.94, vU.x); gl_FragColor = vec4(s2l(clamp(uTint * uP.x * g, 0., 1.)), 1.0);\n #include <encodings_fragment>\n }";
    /* soft sleeves, toploaders, semi-rigid holders: a thin clear sheet with its welded border (a band, and the line of the weld), and the lip of its opening */
    const OV_PLAST = OV_H + `vec2 q = (vU - 0.5) * uEs.xy; float d = rr(q, uEs.xy * 0.5, uEs.z), edge = uP.y > 0. ? smoothstep(-uP.y, 0., d) : 0.;
      float sx = uEs.x * 0.5 - abs(q.x), sb = q.y + uEs.y * 0.5, st = uEs.y * 0.5 - q.y, si = uR.y;
      float band = si > 0. ? max(1. - smoothstep(si - 0.2, si + 0.2, sx), 1. - smoothstep(si * 0.8 - 0.2, si * 0.8 + 0.2, sb)) : 0.;
      float l2 = si > 0. ? max(exp(-pow((sx - si) / 0.3, 2.)), exp(-pow((sb - si * 0.8) / 0.3, 2.))) : 0.; if (uR.w > 0.) l2 = max(l2, exp(-pow((st - uR.w) / 0.32, 2.)) * step(si, sx));
      ` + OV_SHEEN + `float sa = clamp(uA + band * uR.z * 0.45 + uP.w + edge * uP.z + l2 * uR.z + sheen * uR.x * 0.1, 0., 1.), al = sa;
      ` + OV_OUT;
    /* a mat board with its window cut on a bevel (the white core of the board shows), and a foil pack with its crimped, zig-zag cut ends */
    const HOOK_V = ["varying vec2 vCu;\n", "#include <begin_vertex>\n vCu = uv;"], HOOK_F = "varying vec2 vCu; uniform vec4 uCp, uCr; uniform vec2 uCs; uniform vec3 uCc; float lyIn, lyRidge;\nfloat rr(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }\n";
    const MAT8 = `{ vec2 q = (vCu - 0.5) * uCs; float dh = rr(q, uCr.xy, uCr.z), cov = clamp(0.5 + dh / max(fwidth(dh), 1e-4), 0., 1.); if (cov <= 0.003) discard;
      vec3 base = uCc * (1. + (vn(q * uCp.y) - 0.5) * uCp.z); float bev = 1. - smoothstep(uCp.w * 0.85, uCp.w, dh); base = mix(base, vec3(0.97, 0.96, 0.93) * (0.86 + 0.14 * smoothstep(0., uCp.w, dh)), bev); diffuseColor = vec4(s2l(clamp(base, 0., 1.)), cov); }`;
    const PACK9 = `{ float yy = min(vCu.y, 1. - vCu.y); if (uCp.w > 0.5 && yy * uCs.y < abs(fract(vCu.x * uCs.x / 2.2) - 0.5) * 2.4) discard;
      lyIn = 1. - smoothstep(uCp.y - 0.004, uCp.y + 0.004, yy); lyRidge = sin(vCu.y * uCs.y * 6.2832 / 1.3); diffuseColor.rgb *= mix(1., 0.84 + 0.28 * lyRidge, lyIn * 0.7); }`;
    /* what a plain colour can carry: a grain, the rings and fibres of wood (along each side of a frame), a gradient from another colour, glitter */
    const PAT = `{ vec3 base = uPc; lyGl = 0.0;
      if (uPu.w > 1.5) { if (uPu.w < 2.5 || uPu.w > 3.5) base = mix(uPu.xyz, base, clamp((vPw.y - uPp.y) * uPp.z, 0., 1.));
        if (uPu.w > 2.5) { vec3 c3 = floor(vPw * 2.6); float hh = fract(sin(dot(c3, vec3(12.9898, 78.233, 37.719))) * 43758.5453), ph = fract(hh * 17.3 + dot(normalize(cameraPosition - vPw), vec3(3.1, 2.3, 1.7)) * 2.2); lyGl = step(0.86, hh) * pow(max(0., 1. - abs(ph - 0.5) * 3.6), 3.) * 2.4; } }
      else if (uPp.y > 0.) { vec2 q = uPs.x > 0. ? (vPu - 0.5) * uPs : vPu * 120.; base *= 1. + (vn(q * uPp.y) - 0.5) * uPp.z; }
      else if (uPp.y < 0.) { bool straight = uPp.y < -50.; float s = straight ? -uPp.y - 100. : -uPp.y; vec2 q = uPs.x > 0. ? (vPu - 0.5) * uPs : vPu * vec2(220., 24.);
        bool hz = straight || uPs.x <= 0. || min(vPu.y, 1. - vPu.y) * uPs.y < min(vPu.x, 1. - vPu.x) * uPs.x; vec2 g = hz ? q : q.yx;
        float warp = vn(vec2(g.x * 0.011, g.y * 0.05) * s) * 7., rings = 0.5 + 0.5 * sin((g.y * 0.42 * s + warp) * 6.2831), fib = vn(vec2(g.x * 0.06, g.y * 2.6) * s), pore = vn(vec2(g.x * 0.5, g.y * 7.) * s);
        base *= (1. - uPp.z * 0.75) + uPp.z * (0.52 * smoothstep(0.1, 0.9, rings) + 0.5 * fib) + 0.07 * (pore - 0.5); }
      diffuseColor.rgb = s2l(clamp(base, 0., 1.)); }`;
    function create(canvas) {
      const T = window.THREE; if (!T) throw new Error("three.js absent");
      /* Everything is drawn in linear light into one picture, which is then put on screen in a single step (tone curve, screen encoding). Every pass, the one
         the clear surfaces read and the one the floor reflects included, then uses the same programs: there are half as many to prepare when the page opens.
         The tone curve keeps colours as they are and only rolls off the highlights, so the backdrop and the artwork keep the colours that were chosen. */
      const R = new T.WebGLRenderer({ canvas, antialias: true /* three.js smooths the picture its clear surfaces read only when this is set: without it the thin edge of a card breaks into dashes */, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
      R.outputEncoding = T.LinearEncoding; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap; R.shadowMap.autoUpdate = false; /* the shadows only change with the scene or the light, not with the point of view */ R.setClearColor(0x000000, 0);
      const gl2 = R.capabilities.isWebGL2, hf = gl2 && (R.extensions.has("EXT_color_buffer_half_float") || R.extensions.has("EXT_color_buffer_float"));
      const main = new T.WebGLRenderTarget(4, 4, { type: hf ? T.HalfFloatType : T.UnsignedByteType, samples: gl2 ? 4 : 0, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
      const post = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { tMap: { value: main.texture }, uExp: { value: 1 } }, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
        fragmentShader: "varying vec2 vU; uniform sampler2D tMap; uniform float uExp;\nvoid main(){ vec3 c = max(texture2D(tMap, vU).rgb, 0.0) * uExp, a = vec3(0.9); c = mix(c, a + (1.0 - a) * (1.0 - exp(-(c - a) / (1.0 - a))), step(a, c)); gl_FragColor = vec4(mix(pow(c, vec3(0.41666)) * 1.055 - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))), 1.0); }" })), postS = new T.Scene(), postC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); post.frustumCulled = false; postS.add(post);
      const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 4, 9000), vcam = new T.PerspectiveCamera(26, 1, 4, 9000), world = new T.Group(), root = new T.Group(); world.add(root); S.add(world); vcam.matrixAutoUpdate = false;
      const col = (c, k = 1) => new T.Color(s2l(Math.min(1, c[0] * k)), s2l(Math.min(1, c[1] * k)), s2l(Math.min(1, c[2] * k)));
      /* the backdrop is a real surface: what is seen through clear plastic is then the same colour as what is seen beside it */
      let chrome = null; const back = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false })); back.renderOrder = -10; back.frustumCulled = false; S.add(back);
      /* the studio every surface reflects: a grey room, a large soft box overhead, two strips at the sides, a low one behind */
      { const env = new T.Scene(), box = (w, h, d, x, y, z, e) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(e, e, e * 1.02), side: T.DoubleSide })); m.position.set(x, y, z); env.add(m); };
        env.add(new T.Mesh(new T.BoxGeometry(40, 30, 40), new T.MeshBasicMaterial({ color: new T.Color(0.22, 0.22, 0.235), side: T.BackSide })));
        box(18, 0.2, 14, 0, 14.5, 2, 10); box(0.2, 13, 5, -19.5, 5, 6, 7); box(0.2, 15, 3.5, 19.5, 4, -4, 5.5); box(14, 5, 0.2, 2, 2, -19.5, 2.6); box(13, 7, 0.2, -4, 5, 19.5, 1.5); box(13, 20, 0.2, 12.5, 0, 19.4, 0.5); box(10, 18, 0.2, 12.5, 0, 19.3, 0.6); box(7, 16, 0.2, 12.5, 0, 19.2, 0.7); box(4, 14, 0.2, 12.5, 0, 19.1, 0.8); box(0.2, 20, 12, 19.4, 0, 13, 1.2); box(30, 0.2, 30, 0, -14.8, 0, 0.6);
        const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(env, 0.03).texture;
        /* polished metal wants contrast: the same room nearly dark, with narrow lights */
        const e2 = new T.Scene(), b2 = (w, h, d, x, y, z, e) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(e, e, e * 1.03), side: T.DoubleSide })); m.position.set(x, y, z); e2.add(m); };
        e2.add(new T.Mesh(new T.BoxGeometry(40, 30, 40), new T.MeshBasicMaterial({ color: new T.Color(0.11, 0.11, 0.12), side: T.BackSide })));
        b2(16, 0.2, 10, 0, 14.5, 3, 9); b2(0.2, 14, 3.5, -19.5, 4, 5, 8); b2(0.2, 14, 2.5, 19.5, 4, -3, 6); b2(10, 6, 0.2, -5, 6, 19.5, 3.2); b2(1.4, 18, 0.2, 10, 2, 19.5, 7); b2(14, 3, 0.2, 2, 3, -19.5, 3); b2(40, 0.2, 40, 0, -14.8, 0, 0.9);
        chrome = pm.fromScene(e2, 0.02).texture; pm.dispose(); }
      const key = new T.DirectionalLight(0xffffff, 1), fill = new T.DirectionalLight(0xffffff, 0.3), rim = new T.DirectionalLight(0xffffff, 0.3), amb = new T.HemisphereLight(0xffffff, 0xa6a6ae, 0.4);
      key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.5; key.shadow.blurSamples = 18; world.add(key, key.target, fill, fill.target, rim, rim.target, amb);
      const refl = new T.WebGLRenderTarget(4, 4, { generateMipmaps: gl2, minFilter: gl2 ? T.LinearMipmapLinearFilter : T.LinearFilter, magFilter: T.LinearFilter, type: hf ? T.HalfFloatType : T.UnsignedByteType });
      const dimU = { value: new T.Vector3(1, 1, 1) }, keyU = { value: new T.Vector3(0, 1, 0) }, bgU = { value: new T.Color(1, 1, 1) }, litU = { value: new T.Color(1, 1, 1) }, shU = { value: 0.5 }, mirU = { value: 0 }, resU = { value: new T.Vector2(1, 1) }, reflU = { value: refl.texture };
      /* geometry: the unit quad, rounded quads (a card, a label), and the meshes the scenes register */
      const geos = new Map(), meshes = new Map(), mats = new Map(), texes = new Map(), maps = new Map();
      const plane = new T.PlaneGeometry(1, 1);
      function rounded(rx, ry) { const k = "rr:" + rx.toFixed(3) + ":" + ry.toFixed(3); let g = geos.get(k); if (g) return g; rx = Math.min(0.5, rx); ry = Math.min(0.5, ry);
        const s = new T.Shape(); s.moveTo(-0.5 + rx, -0.5); s.lineTo(0.5 - rx, -0.5); s.absellipse(0.5 - rx, -0.5 + ry, rx, ry, -Math.PI / 2, 0, false); s.lineTo(0.5, 0.5 - ry); s.absellipse(0.5 - rx, 0.5 - ry, rx, ry, 0, Math.PI / 2, false); s.lineTo(-0.5 + rx, 0.5); s.absellipse(-0.5 + rx, 0.5 - ry, rx, ry, Math.PI / 2, Math.PI, false); s.lineTo(-0.5, -0.5 + ry); s.absellipse(-0.5 + rx, -0.5 + ry, rx, ry, Math.PI, Math.PI * 1.5, false);
        g = new T.ShapeGeometry(s, 10); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) + 0.5); geos.set(k, g); return g; }
      function mesh(key, build) { let m = meshes.get(key); if (!m) { const d = build(), ib = new T.InterleavedBuffer(d.v instanceof Float32Array ? d.v : new Float32Array(d.v), 8), idx = new T.BufferAttribute(d.i instanceof Uint16Array || d.i instanceof Uint32Array ? d.i : new Uint16Array(d.i), 1);
          m = { groups: d.groups, g: {}, make(name) { let g = this.g[name]; if (g) return g; const r = this.groups[name]; if (!r) return null; g = new T.BufferGeometry(); g.setAttribute("position", new T.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute("normal", new T.InterleavedBufferAttribute(ib, 3, 3)); g.setAttribute("uv", new T.InterleavedBufferAttribute(ib, 2, 6)); g.setIndex(idx); g.setDrawRange(r[0], r[1]); g.computeBoundingSphere(); this.g[name] = g; return g; } }; meshes.set(key, m); } return m; }
      function geometry(q) { if (q.mesh && q.mesh !== "quad") { const m = meshes.get(q.mesh); return m ? m.make(q.group || "all") : null; }
        if (q.clip && q.size && q.rad > 0.01) return rounded(q.rad / q.size[0], q.rad / q.size[1]); return plane; }
      /* a button-head screw, turned: a low dome with a flat top and its hexagonal socket. The item is a 1 × 1 square scaled to the head, heights are in millimetres */
      const screwDome = new T.LatheGeometry([[0.5, 0], [0.492, 0.42], [0.455, 0.78], [0.385, 1.0], [0.3, 1.09], [0.2, 1.12], [0, 1.12]].map(p => new T.Vector2(p[0], p[1])), 40).rotateX(Math.PI / 2), screwHex = new T.CircleGeometry(0.155, 6).translate(0, 0, 1.13);
      /* textures: the scenes hand over canvases that are reused, so each texture keeps its own copy */
      function tex(key) { let t = texes.get(key); if (!t) { const [c, x] = cv2(2, 2); x.fillStyle = "#78787e"; x.fillRect(0, 0, 2, 2); const tx = new T.CanvasTexture(c); tx.flipY = false; tx.encoding = T.sRGBEncoding; tx.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); t = { t: tx, c, w: 2, h: 2, key, v: 0 }; texes.set(key, t); } return t; }
      function upload(t, src) { const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height; if (t.c.width !== w || t.c.height !== h) { t.c.width = w; t.c.height = h; t.t.dispose(); for (const [k, m] of maps) if (k.indexOf(t.key + "|") === 0) m.dispose(); /* the graphics card keeps a texture at the size it first had */ } const x = t.c.getContext("2d"); x.clearRect(0, 0, w, h); x.drawImage(src, 0, 0, w, h); t.w = w; t.h = h; t.v++; t.t.needsUpdate = true; for (const [k, m] of maps) if (k.indexOf(t.key + "|") === 0) m.needsUpdate = true; }
      function mapFor(q) { if (!q.tex) return null; const uv = q.uv || [0, 1, 1, -1], k = q.tex.key + "|" + uv.join(","); let m = maps.get(k); if (!m) { m = q.tex.t.clone(); m.flipY = false; m.encoding = T.sRGBEncoding; m.offset.set(uv[0], uv[1]); m.repeat.set(uv[2], uv[3]); m.needsUpdate = true; maps.set(k, m); } return m; }
      /* a soft patch: the contact shadow under an object */
      const gen = new Map(), genTex = (k, make) => { let t = gen.get(k); if (!t) { t = new T.CanvasTexture(make()); gen.set(k, t); } return t; };
      const patch = (w, h, rad, blur) => genTex("patch:" + [w, h, rad, blur].map(v => v.toFixed(1)).join(":"), () => { const s = 256 / Math.max(w, h), W = Math.max(8, Math.round(w * s)), H = Math.max(8, Math.round(h * s)), [c, x] = cv2(W, H), b = Math.min(blur * 2.4 * s, Math.min(W, H) * 0.42) /* a strip thinner than its own blur keeps a core */, r = Math.max(1, (rad - blur * 1.2) * s); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.filter = `blur(${(b * 0.55).toFixed(1)}px)`; x.fillStyle = "#fff"; x.beginPath(); const x0 = b, y0 = b, ww = W - 2 * b, hh = H - 2 * b, rr = Math.max(0, Math.min(r, ww / 2, hh / 2)); x.moveTo(x0 + rr, y0); x.arcTo(x0 + ww, y0, x0 + ww, y0 + hh, rr); x.arcTo(x0 + ww, y0 + hh, x0, y0 + hh, rr); x.arcTo(x0, y0 + hh, x0, y0, rr); x.arcTo(x0, y0, x0 + ww, y0, rr); x.fill(); return c; });
      /* a see-through layer drawn with the solid objects, in the order of its layer: it is then part of what the refracting surfaces show */
      const blend = m => { m.transparent = false; m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.depthWrite = false; return m; };
      const glows = []; /* objects standing on a lit base: in a dark room they keep at least the light of their LEDs */
      const over = (frag, u) => blend(new T.ShaderMaterial({ vertexShader: OV_V, fragmentShader: frag, uniforms: Object.assign({ uEs: { value: new T.Vector4(1, 1, 0, 0) }, uR: { value: new T.Vector4(0, 0, 0, 0) }, uP: { value: new T.Vector4(0, 0, 0, 0) }, uTint: { value: new T.Color(1, 1, 1) }, uEa: { value: 0 }, uGl: { value: 1 }, uA: { value: 0.3 }, uKeyD: keyU, uDimK: dimU }, u), side: T.DoubleSide }));
      /* one material per distinct description */
      function material(q) {
        const k = q.kind, p = q.p || [0, 0, 0, 0], c = q.color || [1, 1, 1, 1];
        const sig = [k, c.map(v => (+v).toFixed(3)).join(), p.map(v => (+v).toFixed(3)).join(), q.tex ? q.tex.key : "", q.uv ? q.uv.join() : "", q.size ? q.size.map(v => v.toFixed(1)).join() : "", (q.rad || 0).toFixed(2), q.glow ? q.glow.join() : "", q.layer, q.w || 1, q.h || 1].join("|");
        let m = mats.get(sig); if (m) return m; const sc = Math.max(q.w || 1, q.h || 1), mm = v => v / sc; /* a quad is a unit square scaled to its size: three.js multiplies the thickness by that scale */
        if (k === 0) { m = new T.MeshPhysicalMaterial({ map: mapFor(q), roughness: 0.62 - 0.3 * p[0], metalness: 0, clearcoat: 0.45 * p[0], clearcoatRoughness: 0.16, envMapIntensity: 0.42, side: T.DoubleSide });
          /* a printed picture keeps its colours under any lighting: strong lights add gloss, they do not wash the ink out */
          m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;", "vec3 totalDiffuse = min(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, diffuseColor.rgb * 1.16);"); }; m.customProgramCacheKey = () => "ly-print"; }
        else if (k === 1) { const metal = p[3] > 0.5; m = new T.MeshPhysicalMaterial({ color: col(c, metal ? 0.95 : 0.88 /* a white board keeps its shading under three lamps */), roughness: metal ? 0.36 - 0.26 * p[0] : 0.6 - 0.5 * p[0], metalness: metal ? 1 : 0, envMap: metal ? chrome : null, envMapIntensity: metal ? 1.1 : 0.35, side: T.DoubleSide });
          /* three lamps and the sky add up to more than white on a pale board: the light is folded back under white, so every face keeps its own value */
          if (!metal) { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;", "vec3 totalDiffuse = diffuseColor.rgb * 1.2 * (1. - exp(-(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb, vec3(1e-3)) / 1.15));"); }; m.customProgramCacheKey = () => "ly-solid"; } if (c[3] < 1) m = blend(new T.MeshBasicMaterial({ color: col(c), opacity: c[3], toneMapped: false, side: T.DoubleSide })); /* a veil is not lit: in the picture the clear surfaces read, a lit white would burn */
          else if ((q.uv && q.uv[3] > 1.5) || p[1] !== 0) { const uv = q.uv || [0, 0, 0, 0], u = { uPc: { value: new T.Vector3(c[0], c[1], c[2]) }, uPp: { value: new T.Vector4(p[0], p[1], p[2], p[3]) }, uPu: { value: new T.Vector4(uv[0], uv[1], uv[2], uv[3] > 1.5 ? uv[3] : 0) }, uPs: { value: new T.Vector2(q.size ? q.size[0] : 0, q.size ? q.size[1] : 0) } };
            m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = "varying vec2 vPu; varying vec3 vPw;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPu = uv; vPw = (modelMatrix * vec4(position, 1.0)).xyz;");
              sh.fragmentShader = "varying vec2 vPu; varying vec3 vPw; uniform vec3 uPc; uniform vec4 uPp, uPu; uniform vec2 uPs; float lyGl;\n" + GLSL + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + PAT).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(lyGl) * 0.6;"); }; m.customProgramCacheKey = () => "ly-pat"; } }
        else if (k === 2) { const frost = p[3], body = c[3], t = 0.12 + 0.88 * Math.min(1, body * 2.2), solidM = q.mesh && q.mesh !== "quad";
          m = new T.MeshPhysicalMaterial({ color: col([1 - (1 - c[0]) * t, 1 - (1 - c[1]) * t, 1 - (1 - c[2]) * t]), transmission: 1 - Math.min(0.6, Math.max(0, body - 0.07) * 1.2), thickness: mm(solidM ? 4.5 + frost * 4 : 1.2 + frost * 5), ior: 1.49, roughness: frost > 0.01 ? 0.03 + frost * 0.6 : 0, metalness: 0, envMapIntensity: 1.05 * (p[0] || 1), side: T.DoubleSide });
          if (q.size && frost < 0.2) m.userData.over = over(OV_FACE, { uEs: { value: new T.Vector4(q.size[0], q.size[1], q.rad || 0, p[1]) }, uEa: { value: p[2] }, uGl: { value: p[0] || 0 }, uTint: { value: col([1 - (1 - c[0]) * 0.3, 1 - (1 - c[1]) * 0.3, 1 - (1 - c[2]) * 0.3]) } }); }
        else if (k === 13) { m = new T.MeshPhysicalMaterial({ color: col([1 - (1 - c[0]) * 0.3, 1 - (1 - c[1]) * 0.3, 1 - (1 - c[2]) * 0.3]), transmission: 1, thickness: mm(3), ior: 1.49, roughness: 0.1, metalness: 0, envMapIntensity: 1.2, side: T.DoubleSide });
          m.userData.over = over(OV_EDGE, { uA: { value: c[3] }, uTint: { value: col(c) } }); }
        else if (k === 12 || k === 14) { m = new T.MeshPhysicalMaterial({ color: col([1 - (1 - c[0]) * 0.15, 1 - (1 - c[1]) * 0.15, 1 - (1 - c[2]) * 0.15]), transmission: 1, thickness: mm(1.8), ior: 1.49, roughness: 0, metalness: 0, envMapIntensity: 1.05 * (p[0] || 1), side: T.DoubleSide });
          if (q.size) m.userData.over = over(k === 12 ? OV_OT : OV_SLAB, { uEs: { value: new T.Vector4(q.size[0], q.size[1], q.rad || 0, 0) }, uR: { value: new T.Vector4(...(q.uv || [0, 0, 0, 0])) }, uP: { value: new T.Vector4(p[0], p[1], p[2], p[3]) }, uTint: { value: col(c) } }); }
        else if (k === 11) { const fr = p[3]; m = new T.MeshPhysicalMaterial({ color: col([1 - (1 - c[0]) * 0.2, 1 - (1 - c[1]) * 0.2, 1 - (1 - c[2]) * 0.2]), transmission: 1, thickness: mm(0.6), ior: 1.5, roughness: fr > 0.02 ? Math.min(0.5, 0.04 + fr * 3) : 0, metalness: 0, envMapIntensity: 1.05 * (p[0] || 0.3), side: T.DoubleSide });
          if (q.size) m.userData.over = over(OV_PLAST, { uEs: { value: new T.Vector4(q.size[0], q.size[1], q.rad || 0, 0) }, uR: { value: new T.Vector4(...(q.uv || [0, 0, 0, 0])) }, uP: { value: new T.Vector4(p[0], p[1], p[2], p[3]) }, uA: { value: c[3] }, uTint: { value: col(c) } }); }
        else if (k === 8 || k === 9) { const uv = q.uv || [0, 0, 0, 0], u = { uCp: { value: new T.Vector4(p[0], p[1], p[2], p[3]) }, uCr: { value: new T.Vector4(uv[0], uv[1], uv[2], uv[3]) }, uCs: { value: new T.Vector2(q.size ? q.size[0] : 1, q.size ? q.size[1] : 1) }, uCc: { value: new T.Vector3(c[0], c[1], c[2]) } };
          if (k === 8) { m = new T.MeshStandardMaterial({ roughness: 0.92, metalness: 0, envMapIntensity: 0.3, side: T.DoubleSide }); blend(m); m.depthWrite = true; }
          else m = new T.MeshPhysicalMaterial({ map: mapFor({ tex: q.tex }), roughness: 0.3, metalness: 0.25, clearcoat: 0.6 * p[0], clearcoatRoughness: 0.2, envMapIntensity: 0.9, side: T.DoubleSide });
          m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = HOOK_V[0] + sh.vertexShader.replace("#include <begin_vertex>", HOOK_V[1]);
            sh.fragmentShader = HOOK_F + GLSL + (k === 8 ? sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n" + MAT8) : sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n" + PACK9).replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n normal = normalize(normal + (viewMatrix * vec4(0., 1., 0., 0.)).xyz * lyRidge * 0.6 * lyIn);").replace("vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;", "vec3 totalDiffuse = min(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, diffuseColor.rgb * 1.3);")); }; m.customProgramCacheKey = () => "ly-k" + k; }
        else if (k === 6) { m = new T.MeshStandardMaterial({ color: col(c, p[0] > 0.5 ? 1 : 0.9), roughness: p[0] > 0.5 ? 0.3 : 0.85, metalness: p[0] > 0.5 ? 1 : 0, envMap: p[0] > 0.5 ? chrome : null, envMapIntensity: p[0] > 0.5 ? 1 : 0.3, side: T.DoubleSide });
          /* the edge of a card is a third of a millimetre: often less than a pixel. Burnt by the light it would break into dashes, so it never gets brighter than its paper */
          m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;", "vec3 totalDiffuse = min(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, diffuseColor.rgb * 0.92);"); }; m.customProgramCacheKey = () => "ly-edge6"; }
        else if (k === 7) m = blend(new T.MeshBasicMaterial({ map: mapFor(q), opacity: c[3], toneMapped: false, side: T.DoubleSide }));
        else if (k === 3) m = blend(new T.MeshBasicMaterial({ color: col(c), alphaMap: patch(q.size ? q.size[0] : 10, q.size ? q.size[1] : 10, q.rad || 1, p[0] || 1), opacity: Math.min(1, c[3] * 0.6), toneMapped: false }));
        else if (k === 4) m = [new T.MeshPhysicalMaterial({ color: col(c, 0.95), roughness: 0.2, metalness: 1, envMap: chrome, envMapIntensity: 1.1 }), new T.MeshPhysicalMaterial({ color: new T.Color(0.045, 0.045, 0.05), roughness: 0.6, metalness: 0.7, envMapIntensity: 0.6 })];
        else if (k === 5) { m = new T.ShadowMaterial(); m.transparent = false; m.toneMapped = false; const u = { uCol: { value: new T.Color(c[0], c[1], c[2]) }, uSt: { value: p[3] }, uRad: { value: p[2] || 300 }, uBg: bgU, uLit: litU, uSh: shU, uMir: mirU, uRes: resU, uRefl: reflU };
          m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = "varying vec3 vWp;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vWp = (modelMatrix * vec4(position, 1.0)).xyz;");
            sh.fragmentShader = "varying vec3 vWp; uniform vec3 uCol, uBg, uLit; uniform float uSt, uRad, uSh, uMir; uniform vec2 uRes; uniform sampler2D uRefl;\n" + GLSL + sh.fragmentShader.replace("gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );", FLOOR); }; m.customProgramCacheKey = () => "ly-floor"; }
        else if (k === 10) { if (p[1] > 0) { m = new T.ShaderMaterial({ vertexShader: OV_V, fragmentShader: OV_GLOW, uniforms: { uTint: { value: new T.Vector3(c[0], c[1], c[2]) }, uP: { value: new T.Vector4(p[0], p[1], p[2], p[3]) } }, side: T.DoubleSide }); m.blending = T.CustomBlending; m.blendSrc = T.OneFactor; m.blendDst = T.OneFactor; m.depthWrite = false; }
          else m = new T.MeshBasicMaterial({ color: col(c, Math.max(0.4, p[0])), toneMapped: false, side: T.DoubleSide }); }
        else { m = new T.MeshPhysicalMaterial({ color: col(c), roughness: 0.5, metalness: 0, opacity: c[3], side: T.DoubleSide }); if (c[3] < 1) blend(m); }
        if (q.glow) for (const x of Array.isArray(m) ? m : [m]) { if (x.emissive && !x.transmission) { if (x.map) { x.emissiveMap = x.map; x.emissive = new T.Color(1, 1, 1); } else x.emissive = x.color.clone(); x.emissiveIntensity = 0; glows.push({ m: x, g: q.glow }); }
          const ov = x.userData.over; if (ov) { ov.uniforms.uDimK = { value: new T.Vector3(1, 1, 1) }; glows.push({ u: ov.uniforms.uDimK, g: q.glow, m: x }); } }
        mats.set(sig, m); return m;
      }
      let cur = null, ents = [], lows = [], clears = [], used = new Set(), low = false, shKey = "", shNew = false;
      const MIR = new T.Matrix4(), FLIP = new T.Matrix4().makeScale(1, -1, 1);
      function rebuild(scene) {
        root.clear(); ents = []; lows = []; clears = []; used = new Set();
        for (const q of scene.items) { const k = q.kind, c = q.color || [1, 1, 1, 1], p = q.p || [0, 0, 0, 0]; if (k === 2 && c[3] < 0.004 && p[3] < 0.01 && q.mesh === "quad") continue; /* a sheen with no body: the reflections of the real surface already give it */
          const mt = material(q); let o;
          if (k === 4) { o = new T.Group(); const a = new T.Mesh(screwDome, mt[0]), b = new T.Mesh(screwHex, mt[1]); a.castShadow = true; a.frustumCulled = b.frustumCulled = false; o.add(a, b); }
          else { const g = geometry(q); if (!g) continue; o = new T.Mesh(g, mt); const cast = q.cast === undefined ? (q.layer === 2 ? 1 : 0) : q.cast; o.castShadow = cast >= 0.5 && k !== 3 && k !== 5 && k !== 10 && k !== 8 /* the window of a mat is cut in the picture, not in the shape: its shadow would cover the card */; o.receiveShadow = k === 5 || k === 0 || k === 6 || k === 8 || k === 9 || (k === 1 && c[3] >= 1); o.frustumCulled = false;
            if (mt.userData.over) { const ov = new T.Mesh(g, mt.userData.over); ov.frustumCulled = false; ov.matrixAutoUpdate = false; ov.renderOrder = (q.layer === undefined ? 2 : q.layer) + 0.5; o.userData.ov = ov; } }
          const f = q.f, sx = q.w || 1, sy = q.h || 1, x = f.x, y = f.y, z = f.z, e = f.o; o.matrixAutoUpdate = false; o.matrix.set(x[0] * sx, y[0] * sy, z[0], e[0], x[1] * sx, y[1] * sy, z[1], e[1], x[2] * sx, y[2] * sy, z[2], e[2], 0, 0, 0, 1);
          o.renderOrder = q.layer === undefined ? 2 : q.layer; root.add(o); if (o.isMesh && mt.transmission > 0) clears.push(o); if (o.userData.ov) { o.userData.ov.matrix.copy(o.matrix); root.add(o.userData.ov); } ents.push({ o, q }); if ((q.layer === undefined ? 2 : q.layer) < 2) lows.push(o); for (const x of Array.isArray(mt) ? mt : [mt]) used.add(x); }
      }
      /* scenes that move describe new materials at every step (a gradient that follows a lid, a pack that opens): those no scene uses any more are released */
      function purge() { if (mats.size < 260) return; for (const [sig, m] of mats) { const list = Array.isArray(m) ? m : [m]; if (list.some(x => used.has(x))) continue; for (const x of list) { if (x.userData.over) x.userData.over.dispose(); x.dispose(); } mats.delete(sig); }
        const alive = new Set(); for (const m of mats.values()) for (const x of Array.isArray(m) ? m : [m]) alive.add(x); for (let i = glows.length - 1; i >= 0; i--) if (!alive.has(glows[i].m)) glows.splice(i, 1); }
      function camera(view) {
        const y = view.yaw * D, p = view.pitch * D, tgt = [view.tx, view.ty, view.tz], back = [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], eye = add(tgt, mul(back, view.dist));
        const right = norm(cross([0, 1, 0], back)), up = cross(back, right); return { eye, tgt, right, up, back };
      }
      function resize(scale, lq) {
        low = lq === undefined ? (scale || 1) < 1 : !!lq; const sz = low ? 1024 : 2048; if (key.shadow.mapSize.x !== sz) { key.shadow.mapSize.set(sz, sz); for (const n of ["map", "mapPass"]) if (key.shadow[n]) { key.shadow[n].dispose(); key.shadow[n] = null; } key.shadow.blurSamples = low ? 10 : 18; }
        const dpr = Math.min(window.devicePixelRatio || 1, 2) * (scale || 1), w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) { R.setSize(w, h, false); return true; } return false;
      }
      function draw(scene, view, L) {
        const w = canvas.width, h = canvas.height, c = camera(view); if (scene !== cur) { rebuild(scene); purge(); cur = scene; shKey = ""; }
        cam.fov = view.fov || 26; cam.aspect = w / Math.max(1, h); cam.near = Math.max(4, view.dist * 0.04); cam.far = view.dist * 5 + 3000; cam.position.set(c.eye[0], c.eye[1], c.eye[2]); cam.up.set(0, 1, 0); cam.lookAt(c.tgt[0], c.tgt[1], c.tgt[2]); cam.updateProjectionMatrix();
        const dim = L.dim || [1, 1, 1], ex = L.exp || 1, dk = (dim[0] + dim[1] + dim[2]) / 3, bg = scene.bg || [0.9, 0.9, 0.9], tg = scene.target || [0, 0, 0], Rr = scene.shadowR || 400, fy = scene.floorY || 0, mx = v => Math.max(v[0], v[1], v[2], 1e-3), lc = v => new T.Color(v[0] / mx(v), v[1] / mx(v), v[2] / mx(v));
        bgU.value.setRGB(bg[0] * dim[0], bg[1] * dim[1], bg[2] * dim[2]); back.material.color.setRGB(s2l(bgU.value.r), s2l(bgU.value.g), s2l(bgU.value.b)); back.position.copy(cam.position); back.scale.setScalar(cam.far * 0.4);
        const fd = norm(add(add(mul(c.back, 0.75), mul(c.up, 0.45)), mul(c.right, 0.25))), rd = norm(add(add(mul(c.back, -0.8), mul(c.up, 0.5)), mul(c.right, -0.25)));
        key.color = lc(L.keyCol); key.intensity = mx(L.keyCol) * KEY * dk; key.position.set(tg[0] + L.key[0] * Rr * 3, tg[1] + L.key[1] * Rr * 3, tg[2] + L.key[2] * Rr * 3); key.target.position.set(tg[0], tg[1], tg[2]);
        const sc = key.shadow.camera; sc.left = -Rr * 1.25; sc.right = Rr * 1.25; sc.top = Rr * 1.25; sc.bottom = -Rr * 1.25; sc.near = Rr * 0.5; sc.far = Rr * 6; sc.updateProjectionMatrix(); key.shadow.radius = (low ? 13 : 26) * (L.soft === undefined ? 1 : L.soft);
        { const k = [L.key.join(), tg.join(), Rr, key.shadow.radius, key.shadow.mapSize.x].join("|"); if (k !== shKey) { shKey = k; R.shadowMap.needsUpdate = true; shNew = true; } }
        fill.color = lc(L.fillCol); fill.intensity = mx(L.fillCol) * FILL * dk; fill.position.set(tg[0] + fd[0] * 900, tg[1] + fd[1] * 900, tg[2] + fd[2] * 900); fill.target.position.set(tg[0], tg[1], tg[2]);
        rim.color = lc(L.rimCol); rim.intensity = mx(L.rimCol) * RIM * dk; rim.position.set(tg[0] + rd[0] * 900, tg[1] + rd[1] * 900, tg[2] + rd[2] * 900); rim.target.position.set(tg[0], tg[1], tg[2]);
        amb.color = lc(L.ambCol); amb.intensity = mx(L.ambCol) * AMB * dk;
        /* the floor, as the first engine lights it */
        const up = i => (0.5 + 0.5 * (L.keyCol[i] * Math.max(0, L.key[1]) + L.fillCol[i] * (0.5 + 0.5 * fd[1]) + L.ambCol[i])) * dim[i] * ex; litU.value.setRGB(up(0), up(1), up(2)); dimU.value.set(dim[0] * ex, dim[1] * ex, dim[2] * ex); keyU.value.set(L.key[0], L.key[1], L.key[2]);
        for (const e of glows) { const g = e.g; if (e.u) e.u.value.set(Math.max(dim[0], g[0]) * ex, Math.max(dim[1], g[1]) * ex, Math.max(dim[2], g[2]) * ex); else e.m.emissiveIntensity = Math.max(0, (g[0] + g[1] + g[2]) / 3 - dk) * 0.9; } shU.value = (L.shadow === undefined ? 0.5 : L.shadow) * 0.42; resU.value.set(w, h);
        const env = (L.env === undefined ? 1 : L.env) * dk; for (const mt of used) if (mt.envMapIntensity !== undefined) { if (mt.userData.e0 === undefined) mt.userData.e0 = mt.envMapIntensity; mt.envMapIntensity = mt.userData.e0 * env; }
        for (const { o, q } of ents) if (q.cull) { const z = q.f.z, e = q.f.o; o.visible = z[0] * (c.eye[0] - e[0]) + z[1] * (c.eye[1] - e[1]) + z[2] * (c.eye[2] - e[2]) > 0; }
        const above = c.eye[1] > fy + 0.5, mir = above ? (L.mirror || 0) : 0; if (main.width !== w || main.height !== h) main.setSize(w, h);
        /* what the floor reflects: the scene seen from the point of view mirrored under the floor (the picture comes out upside down, the floor reads it so).
           Nothing is moved, so the shadows are not computed again. The clear surfaces are left out: under a blur, at a fifth of its strength, what they
           bend cannot be told, and the pass they need is the costly one. */
        if (shNew) { shNew = false; for (const o of lows) o.visible = above; R.setRenderTarget(main); R.render(S, cam); /* new shadows are computed with everything in place, in a first pass whose picture is not kept */ }
        if (mir > 0.01) { const rw = Math.max(4, w >> 1), rh = Math.max(4, h >> 1); if (refl.width !== rw || refl.height !== rh) refl.setSize(rw, rh);
          cam.updateMatrixWorld(); MIR.set(1, 0, 0, 0, 0, -1, 0, 2 * fy, 0, 0, 1, 0, 0, 0, 0, 1); vcam.matrixWorld.copy(MIR).multiply(cam.matrixWorld).multiply(FLIP); vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert(); vcam.projectionMatrix.copy(cam.projectionMatrix); vcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
          back.visible = false; for (const o of lows) o.visible = false; for (const o of clears) if (!o.castShadow) o.visible = false; R.setRenderTarget(refl); R.clear(); R.render(S, vcam); back.visible = true; for (const o of clears) o.visible = true; }
        for (const o of lows) o.visible = above; mirU.value = mir; R.setRenderTarget(main); R.clear(); R.render(S, cam); R.setRenderTarget(null); post.material.uniforms.uExp.value = ex; R.render(postS, postC);
      }
      return { three: true, canvas, tex, upload, mesh, draw, camera, resize };
    }
    const KEY = 1.5, FILL = 0.9, RIM = 0.9, AMB = 0.75;
    return { create };
  })();
