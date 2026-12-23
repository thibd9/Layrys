"""The packaging of the mock-ups, modelled in Blender: pressed tin, wrapped boxes, corrugated box, padded binder boards, thermoformed shell.
   Each one is a closed solid with real edges (rolled rims, folded paper, fillets), smoothed by Blender, with the light its hollows lose measured point by point.
   python shapes.py ../../src/shapes.js [preview.blend]          sizes in millimetres; x to the right, y up, z towards the viewer
   The solids are the same on both sides: a quarter is kept, the app mirrors it. The app may also stretch one: `keep` is the part next to each edge that keeps its size."""
import sys, math, base64, random, numpy as np, bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def arc(ci, cy, r, a0, a1, n, tag=None):
    """points of a round edge: ci is how far inside the outline its centre is; 0 degrees looks outwards, 90 up"""
    out = []
    for k in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * k / n); out.append((ci - r * math.cos(a), cy + r * math.sin(a), tag))
    return out

def outline(w, d, r, inset, seg, fx, fz):
    """a quarter of a rounded rectangle, from the middle of the front to the middle of the right side"""
    a, b = w / 2 - inset, d / 2 - inset; r = max(0.0, min(r - inset, a, b)); a, b = max(a, 0), max(b, 0); pts = []
    for f in fx: pts.append((f * (a - r), b, 0))
    for k in range(1, seg): t = math.radians(90 * k / seg); pts.append((a - r + r * math.sin(t), b - r + r * math.cos(t), 0 if k < seg / 2 else 1))
    for f in reversed(fz): pts.append((a, f * (b - r), 1))
    return pts

def loft(name, w, d, r, prof, seg=8, fx=(0, .3, .6, .82, .94, 1), fz=(0, .3, .6, .82, .94, 1), angle=35, ground=False, reach=60, mirror=True):
    """prof: (inset, height, tag) from the middle of the underside, up the outside, down the inside. A tag names the band that starts at that point;
       'wall' is split into its four sides"""
    rows = [outline(w, d, r, min(i, min(w, d) / 2), seg, fx, fz) for i, _, _ in prof]; bm = bmesh.new(); tags = []; V = []
    for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1)): V.append([[bm.verts.new((sx * x, prof[j][1], sz * z)) for x, z, _ in row] for j, row in enumerate(rows)])
    names = []; lay = bm.faces.layers.int.new("tag")
    def tag_id(t):
        if t not in names: names.append(t)
        return names.index(t)
    for q, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for j in range(len(rows) - 1):
            t = prof[j][2]
            for i in range(len(rows[0]) - 1):
                side = rows[j][i][2] if rows[j][i][2] == rows[j][i + 1][2] else (0 if i + .5 < len(fx) - 1 + seg / 2 else 1); vs = [V[q][j][i], V[q][j][i + 1], V[q][j + 1][i + 1], V[q][j + 1][i]]; n = t if t != "wall" else (("pz" if sz > 0 else "nz") if side == 0 else ("px" if sx > 0 else "nx"))
                f = bm.faces.new(vs); f[lay] = tag_id(n); f.smooth = True
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bm.calc_volume(signed=True) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); me.set_sharp_from_angle(angle=math.radians(angle))
    wn = ob.modifiers.new("flat faces stay flat", "WEIGHTED_NORMAL"); wn.keep_sharp = True; wn.weight = 80
    ob["names"] = names; ob["ground"] = ground; ob["reach"] = reach; ob["dims"] = (w, max(p[1] for p in prof), d); return ob

def light(ob, extra=()):
    """how much of the sky each point sees, a wall giving back part of what it hides"""
    dg = bpy.context.evaluated_depsgraph_get(); me = ob.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); co = [v.co.copy() for v in me.vertices]; tree = BVHTree.FromPolygons(co, [tuple(t.vertices) for t in me.loop_triangles]); rng = random.Random(7); dirs = []
    for k in range(128):
        u, a = (k + .5) / 128, k * 2.399963; r = math.sqrt(u); dirs.append((r * math.cos(a), r * math.sin(a), math.sqrt(1 - u)))
    reach, ground, memo = ob["reach"], ob["ground"], {}; out = []
    for li, l in enumerate(me.loops):
        n = Vector(me.corner_normals[li].vector); p = co[l.vertex_index]; key = (l.vertex_index, round(n.x, 2), round(n.y, 2), round(n.z, 2))
        if key not in memo:
            t = n.orthogonal().normalized(); b = n.cross(t); o = p + n * 0.04; s = 0.0
            for dx, dy, dz in dirs:
                dv = t * dx + b * dy + n * dz; hit = tree.ray_cast(o, dv, reach)[3]
                if ground and dv.y < -1e-3: g = (o.y + 0.3) / -dv.y; hit = min(hit, g) if hit is not None else g
                if hit is not None and hit < reach: s += (1 - hit / reach) ** 0.8
            memo[key] = (1 - s / len(dirs)) ** 0.75
        out.append(memo[key])
    return me, out

def export(ob, keep, frame="xz"):
    me, ao = light(ob); names = list(ob["names"]); w, h, d = ob["dims"]; tag = me.attributes["tag"].data; P, N, A, G = [], [], [], {n: [] for n in names}; index = {}
    for t in me.loop_triangles:
        c = t.center; q = [me.vertices[i].co for i in t.vertices]
        if min(v.x for v in q) < -1e-3 or min(v.z for v in q) < -1e-3: continue
        n = names[tag[t.polygon_index].value]; ids = []
        for li in t.loops:
            v = me.vertices[me.loops[li].vertex_index].co; nn = me.corner_normals[li].vector; key = (n, round(v.x, 3), round(v.y, 3), round(v.z, 3), round(nn.x, 2), round(nn.y, 2), round(nn.z, 2))
            if key not in index: index[key] = len(P); P.append((v.x / (w / 2), v.y / h, v.z / (d / 2))); N.append(tuple(nn)); A.append(ao[li])
            ids.append(index[key])
        G[n].append(ids)
    P, N, A = np.array(P), np.array(N), np.array(A); I, groups, at = [], [], 0
    for n in names:
        if G[n]: I += G[n]; groups.append((n, at, 3 * len(G[n]))); at += 3 * len(G[n])
    e = N / np.abs(N).sum(1, keepdims=True); ox, oy = e[:, 0].copy(), e[:, 1].copy(); neg = e[:, 2] < 0; ox[neg], oy[neg] = (1 - np.abs(e[neg, 1])) * np.where(e[neg, 0] >= 0, 1, -1), (1 - np.abs(e[neg, 0])) * np.where(e[neg, 1] >= 0, 1, -1)
    q = lambda a, m, t: np.round(np.clip(a, -1, 1) * m).astype(t).tobytes(); raw = q(P, 32767, "<i2") + q(np.stack([ox, oy], 1), 32767, "<i2") + np.array(I, "<u2").tobytes() + np.round(np.clip(A, 0, 1) * 255).astype("u1").tobytes()
    print("%-7s %5d points %5d triangles, light %.2f to %.2f, %d KB" % (ob.name, len(P), len(I), A.min(), A.max(), len(raw) * 4 // 3 // 1024))
    return '%s: { size: [%g, %g, %g], keep: [%s], n: %d, m: %d, groups: { %s }, data: "%s" }' % (ob.name, w, h, d, ", ".join("%g" % k for k in keep), len(P), 3 * len(I), ", ".join("%s: [%d, %d]" % g for g in groups), base64.b64encode(raw).decode())

def wrapped(name, w, h, d, t, lid, bow=0.0, ground=False):
    """a rigid box: board wrapped in printed paper. The paper turns round every edge and over the rim, then goes down inside"""
    r = 0.9 if t > 1.4 else 0.75; far = min(w, d) / 2; caps = [(far, "u"), (far * .6, "u"), (far * .3, "u"), (9, "u"), (3, "u")]; p = []
    for i, _ in caps: p.append((i, 0, "cap"))
    p += arc(r, r, r, -90, 0, 4, "wall"); H = [f for f in (4, 12, 30, 60, 100) if f < h - 8]
    for y in H: p.append((0, y, "wall"))
    m = t / 2; p += [(0, h - m, "wall")]; rim = arc(m, h - m, m, 0, 180, 6, "edge"); p += [(a, b, "edge") for a, b, _ in rim[1:]]; p[-1] = (t, h - m, "inner")
    for y in reversed(H): p.append((t, max(y, t + 1), "inner"))
    p += [(t, t + 3, "inner"), (t, t, "inner"), (t + 3, t, "inner"), (t + 9, t, "inner"), (far * .4 + t, t, "inner"), (far * .7, t, "inner"), (far, t, "inner")]
    p = [q for k, q in enumerate(p) if k == 0 or q[:2] != p[k - 1][:2]]
    if lid: p = [(i, h - y, g) for i, y, g in p]
    return loft(name, w, d, r + 0.15, p, seg=6, fx=(0, .35, .68, .88, 1), fz=(0, .35, .68, .88, 1), ground=ground, reach=70)

def tin_body():
    w, h, d = 170, 46, 115; far = d / 2
    p = [(far, 0.9, "under"), (30, 0.9, "under"), (8, 0.9, "under"), (4.6, 0.9, "under"), (3.4, 0.35, "under")] + arc(1.0, 1.0, 1.0, -100, 65, 7, "wall")            # the seam that holds the bottom
    p += [(0.75, 2.5, "wall"), (0.75, 5, "wall"), (0.75, 14, "wall"), (0.75, 26, "wall"), (0.75, 32.2, "wall"), (1.0, 32.9, "wall"), (1.5, 33.6, "wall"), (1.5, 34.4, "wall"), (1.25, 35, "wall"), (1.2, 40, "wall"), (1.2, 44.4, "wall")]   # the wall, its swage, the neck under the lid
    p += arc(1.55, 45.3, 0.7, 10, 200, 7, "edge")[0:] + [(1.75, 43.6, "inner"), (1.75, 34, "inner"), (1.75, 20, "inner"), (1.75, 9, "inner"), (1.75, 4.2, "inner")] + arc(4.2, 3.55, 2.45, 180, 270, 5, "inner") + [(12, 1.1, "inner"), (30, 1.1, "inner"), (far, 1.1, "inner")]
    # the rounding of the bottom, from the inside: its centre is on the side of the hollow
    k = len(p) - 3 - 6
    for n in range(6): a = math.radians(90 * n / 5); p[k + n] = (4.2 - 2.45 * math.cos(a), 3.55 - 2.45 * math.sin(a), "inner")
    return loft("tinBody", w, d, 14, p, seg=14, ground=True, reach=50)

def tin_lid():
    w, h, d = 173.2, 10.7, 118.2; far = d / 2
    p = [(far, 9.75, "inner"), (30, 9.75, "inner"), (9, 9.75, "inner"), (4, 9.7, "inner"), (1.9, 9.2, "inner"), (1.05, 8.0, "inner"), (0.95, 4, "inner"), (0.95, 1.2, "inner")] + arc(0.55, 0.6, 0.55, 200, 360, 7, "side") + [(0.3, 1.5, "side"), (0.3, 5, "side"), (0.3, 7.6, "side")]                 # hem, skirt
    p += [(2.9 - 2.6 * math.cos(math.radians(a)), 7.6 + 2.6 * math.sin(math.radians(a)), "front" if a >= 40 else "side") for a in (13, 27, 40, 53, 66, 79, 90)]                                                                                                                                                # shoulder
    p += [(4.6, 10.2, "front"), (5.4, 10.13, "front"), (6.2, 10.13, "front"), (7.0, 10.3, "front"), (7.9, 10.58, "front"), (8.8, 10.7, "front"), (10, 10.7, "front"), (18, 10.7, "front"), (34, 10.7, "front"), (far, 10.7, "front")]                                                                              # a pressed line, then the raised picture
    return loft("tinLid", w, d, 15.6, p, seg=14, reach=30)

def storage():
    w, h, d, t = 381, 102, 76, 3.0; far = d / 2
    p = [(far, 0, "under"), (12, 0, "under"), (4, 0, "under")] + arc(1.6, 1.6, 1.6, -90, 0, 4, "wall") + [(0, 8, "wall"), (0, 30, "wall"), (0, 70, "wall"), (0, h - 1.5, "wall")] + [(a, b, "edge") for a, b, _ in arc(1.5, h - 1.5, 1.5, 0, 180, 6)[1:]]
    p[-1] = (t, h - 1.5, "inner"); p += [(t, 92, "inner"), (t, 70, "inner"), (t, 40, "inner"), (t, 16, "inner"), (t, t + 2, "inner"), (t, t, "inner"), (t + 3, t, "inner"), (t + 12, t, "inner"), (far, t, "inner")]
    return loft("storage", w, d, 2.0, p, seg=6, fx=(0, .4, .75, .92, .98, 1), ground=True, reach=80)

def board():
    """a cover of the binder: board, padding, leather turned over the edge and stitched 5 mm in; inside, the lining sits a little lower than the leather around it"""
    w, h, d = 253, 3.0, 311; far = w / 2
    p = [(far, 0.22, "back"), (60, 0.22, "back"), (16, 0.22, "back"), (12.4, 0.22, "turn"), (11.8, 0.02, "turn"), (11, 0.0, "turn"), (4, 0.0, "turn")] + arc(1.25, 1.2, 1.2, -90, 0, 5, "side")
    p += [(0.03, 1.5, "side")] + [(1.25 - 1.2 * math.cos(math.radians(a)), 1.45 + 1.0 * math.sin(math.radians(a)), "side" if a < 60 else "front") for a in (20, 40, 60, 75, 90)] + [(2.6, 2.52, "front"), (3.7, 2.56, "front"), (4.4, 2.5, "front"), (5.0, 2.34, "front"), (5.6, 2.5, "front"), (6.6, 2.68, "front"), (9, 2.86, "front"), (13, 2.96, "front"), (20, 3.0, "front"), (60, 3.0, "front"), (far, 3.0, "front")]
    return loft("board", w, d, 4, p, seg=8, reach=12)

def shell():
    """thermoformed PET: a flat rim glued to the card, walls that lean so that the part leaves its mould, generous fillets, a stiffening step"""
    w, h, d = 83, 8.6, 138; far = w / 2; t = 0.3
    p = [(0.0, 0.0, "rim"), (0.0, t, "rim"), (3.2, t, "rim")]
    p += [(3.2 + 1.4 * math.sin(math.radians(a)), t + 1.4 - 1.4 * math.cos(math.radians(a)), "wall") for a in (20, 40, 60, 78)]                              # hollow fillet at the foot
    p += [(5.0, 3.0, "wall"), (5.55, 5.9, "wall")] + [(8.1 - 2.55 * math.cos(math.radians(a)), 6.05 + 2.55 * math.sin(math.radians(a)), "wall") for a in (10, 25, 40, 55, 70, 82, 90)] + [(10, 8.6, "top"), (16, 8.6, "top"), (28, 8.6, "top"), (far, 8.6, "top")]
    p = [(i, y, "wall" if g == "wall" else g) for i, y, g in p]
    ob = loft("shell", w, d, 9, [(i, y, {"wall": "side"}.get(g, g)) for i, y, g in p], seg=12, reach=10); return ob

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
M = [(tin_body(), (20, 12, 20)), (tin_lid(), (22, 5, 22)), (wrapped("etbTray", 188, 39.84, 90, 1.6, False, ground=True), (10, 8, 10)), (wrapped("etbLid", 188, 126.16, 90, 1.6, True), (10, 8, 10)),
     (wrapped("deckTray", 76, 68.95, 75, 1.2, False, ground=True), (10, 8, 10)), (wrapped("deckLid", 76, 29.55, 75, 1.2, True), (10, 8, 10)), (storage(), (12, 12, 12)), (board(), (16, 1.4, 16)), (shell(), (18, 3, 18))]
body = ",\n      ".join(export(o, k) for o, k in M); src = open(sys.argv[1], encoding="utf8").read(); a = src.index("/*DATA*/"); z = src.index("/*END*/"); open(sys.argv[1], "w", encoding="utf8").write(src[:a] + "/*DATA*/{\n      " + body + "\n    }" + src[z:]); print("data", len(body) // 1024, "KB")
if len(sys.argv) > 2: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2])
