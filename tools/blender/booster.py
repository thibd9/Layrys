"""The foil pack, simulated in Blender (cloth): two sheets welded at the bottom and along the sides, around a packet of cards that pushes them.
The lips of the mouth are led by hand (closed, torn from left to right, opened, held around the cards, let go); everything below follows from the simulation.
   python booster.py out.npz [quick]
Units: 1 mm = 0.02 Blender units. The pack is 67 x 117 mm, its welds 10 mm; the packet is 63 x 88 x 2.4 mm."""
import sys, math, numpy as np, bpy
OUT = sys.argv[1]; QUICK = len(sys.argv) > 2
S = 0.02; W, H, CR = 67.0, 117.0, 10.0; TOP = H - CR; CW, CH, CT = 63.0, 88.0, 2.4
NX, NY = (32, 52) if QUICK else (64, 104)
F_TEAR, F_GAPE, F_OUT, F_END = (50, 95), (95, 130), (130, 205), 235   # moments, in frames; before 50 the closed pack settles
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))

def lips(A, p, L=W):
    """half of a rounded mouth of height A whose outline keeps the length of the film: x(s), z(s) for s in 0..1 along the row"""
    n = 400; u = np.linspace(0, math.pi, n)
    def curve(c):
        x = -np.sign(np.cos(u)) * np.abs(np.cos(u)) ** (2 / p) * c / 2; z = np.abs(np.sin(u)) ** (2 / p) * A; d = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]; return x, z, d
    if A < 0.02: s = np.linspace(0, 1, NX + 1); return (s - 0.5) * L, np.zeros(NX + 1)
    lo, hi = L * 0.4, L
    for _ in range(40):
        c = (lo + hi) / 2; d = curve(c)[2][-1]
        if d > L: hi = c
        else: lo = c
    x, z, d = curve(c); s = np.linspace(0, d[-1], NX + 1); return np.interp(s, d, x), np.interp(s, d, z)

def mouth(f):
    """the row of the lips at frame f: x, z of the front sheet, z of the back sheet, rise in y"""
    s = np.linspace(0, 1, NX + 1); flat = (s - 0.5) * W; tear = -0.12 + 1.3 * sm(*F_TEAR, f)
    open_ = np.clip((tear - s) / 0.42, 0, 1); open_ = open_ * open_ * (3 - 2 * open_)
    g = sm(*F_GAPE, f); o = sm(F_OUT[0] - 14, F_OUT[0] + 6, f); e = sm(F_OUT[1] - 4, F_END, f)
    A = 3.2 + 7.3 * g; p = 2.0; A = A * (1 - o) + 2.7 * o; p = p * (1 - o) + 5.0 * o; A = A * (1 - e) + 5.5 * e; p = p * (1 - e) + 2.2 * e
    x, z = lips(A, p); k = open_ if f < F_GAPE[1] else np.ones_like(s)
    tent = np.exp(-((s - tear) / 0.1) ** 2) * (1 if F_TEAR[0] < f < F_TEAR[1] + 6 else 0) * sm(F_TEAR[0], F_TEAR[0] + 8, f) * (1 - sm(F_TEAR[1] - 6, F_TEAR[1] + 6, f))
    xx = flat * (1 - k) + x * k; zf = 0.07 + z * k + 2.6 * tent; zb = -0.07 - z * k * 0.85 - 0.2 * tent
    return xx, zf, zb, 1.1 * tent

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = F_END; sc.gravity = (0, 0, 0)
# ---- the film: the row j=0 is the bottom edge, j=NY the lips; the two sheets share their side edges
ys = np.linspace(0, TOP, NY + 1); s = np.linspace(-W / 2, W / 2, NX + 1); fid = np.zeros((NY + 1, NX + 1), int); bid = np.zeros_like(fid); V = []; Z = {}
def add(v): V.append(v); return len(V) - 1
def z0(x, y):   # a gently swollen start, so the packet is inside from the first frame
    e = min(1, max(0, (W / 2 - abs(x)) / 2.4)) ** 0.6; t = min(1, max(0, (y - CR) / 9)) * min(1, max(0, (TOP - y) / 9)); return 0.07 + 1.75 * e * math.sin(t * math.pi / 2)
for j, y in enumerate(ys):
    for i, x in enumerate(s):
        fid[j, i] = add((x * S, y * S, 0.07 * S if 0 < i < NX else 0)); bid[j, i] = fid[j, i] if i in (0, NX) else add((x * S, y * S, -0.07 * S))
        if 0 < i < NX: Z[int(fid[j, i])] = z0(x, y) * S; Z[int(bid[j, i])] = -z0(x, y) * S
F = []
for j in range(NY):
    for i in range(NX):
        F.append((fid[j, i], fid[j, i + 1], fid[j + 1, i + 1], fid[j + 1, i])); F.append((bid[j, i], bid[j + 1, i], bid[j + 1, i + 1], bid[j, i + 1]))
me = bpy.data.meshes.new("film"); me.from_pydata(V, [], F); me.update(); film = bpy.data.objects.new("film", me); sc.collection.objects.link(film)
pin = film.vertex_groups.new(name="pin"); low = [int(v) for j, y in enumerate(ys) if y <= CR + 0.01 for v in {*fid[j], *bid[j]}]; top = [int(v) for v in {*fid[NY], *bid[NY]}]; pin.add(low + top, 1.0, "REPLACE")
# the led rows follow shape keys, one every five frames
film.shape_key_add(name="Basis"); base = np.array(V); keys = list(range(1, F_END + 1, 5)) + [F_END]; keys = sorted(set(keys))
for n, f in enumerate(keys):
    k = film.shape_key_add(name=f"k{f}"); co = base.copy(); x, zf, zb, dy = mouth(f)
    for i in range(NX + 1):
        for v, z in ((fid[NY, i], zf[i]), (bid[NY, i], zb[i])): co[v] = (x[i] * S, (TOP + dy[i]) * S, (z if 0 < i < NX else 0.5 * (zf[i] + zb[i])) * S)
    for j, y in enumerate(ys):
        if y <= CR + 0.01:
            for i in range(NX + 1): co[fid[j, i]][2] = 0.07 * S if 0 < i < NX else 0; co[bid[j, i]][2] = -0.07 * S if 0 < i < NX else 0
    if n < 2:
        for v, z in Z.items(): co[v][2] = z if abs(co[v][2]) < abs(z) else co[v][2]
    k.data.foreach_set("co", co.ravel()); k.value = 0
    for g, v in ((keys[n - 1] if n else f - 1, 0), (f, 1), (keys[n + 1] if n + 1 < len(keys) else f + 1, 0)):
        k.value = v; k.keyframe_insert("value", frame=g)
act = film.data.shape_keys.animation_data.action
try: curves = act.fcurves
except AttributeError: curves = [c for l in act.layers for st in l.strips for b in st.channelbags for c in b.fcurves]
for c in curves:
    for kp in c.keyframe_points: kp.interpolation = "LINEAR"
# ---- the packet of cards: it rests on the bottom weld, then goes straight up and out
import bmesh
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=((CW - 0.6) * S, CH * S, (CT + 0.3) * S), verts=bm.verts); bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co).z) > 1e-6], offset=3 * S, segments=4, affect="EDGES")
bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 0.4], cuts=6, use_grid_fill=True); pm = bpy.data.meshes.new("packet"); bm.to_mesh(pm); box = bpy.data.objects.new("packet", pm); sc.collection.objects.link(box)
y0 = CR + CH / 2 + 1.0; rise = lambda f: (TOP + 6 + CH / 2 - y0) * sm(*F_OUT, f)
for f in range(1, F_END + 1, 3): box.location = (0, (y0 + rise(f)) * S, 0); box.keyframe_insert("location", frame=f)
col = box.modifiers.new("Collision", "COLLISION"); box.collision.thickness_outer = 0.014; box.collision.cloth_friction = 0.5
cl = film.modifiers.new("Cloth", "CLOTH"); c = cl.settings; c.quality = 8 if QUICK else 12; c.mass = 0.12; c.air_damping = 3; c.tension_stiffness = 60; c.compression_stiffness = 25; c.shear_stiffness = 12; c.bending_model = "ANGULAR"; c.bending_stiffness = 0.8; c.tension_damping = c.compression_damping = 12; c.shear_damping = 8; c.bending_damping = 0.6
c.rest_shape_key = film.data.shape_keys.key_blocks["Basis"]; c.vertex_group_mass = "pin"; c.pin_stiffness = 40; c.use_pressure = True; c.uniform_pressure_force = 0.9; c.keyframe_insert("uniform_pressure_force", frame=F_TEAR[0]); c.uniform_pressure_force = 0.25; c.keyframe_insert("uniform_pressure_force", frame=F_GAPE[0])
q = cl.collision_settings; q.use_collision = True; q.collision_quality = 6; q.distance_min = 0.008; q.use_self_collision = not QUICK; q.self_distance_min = 0.004
cl.point_cache.frame_start = 1; cl.point_cache.frame_end = F_END
frames, packs = [], []; import time; t0 = time.time()
for f in range(1, F_END + 1):
    sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); ev = film.evaluated_get(dg); m = ev.to_mesh(); co = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get("co", co); ev.to_mesh_clear()
    if f >= 40 and (f % 3 == 1 or f == F_END): frames.append((f, co.reshape(-1, 3) / S)); packs.append(box.matrix_world.translation.y / S)
    if f % 40 == 0: print("frame", f, round(time.time() - t0, 1), "s", flush=True)
np.savez_compressed(OUT, f=np.array([a for a, _ in frames]), co=np.array([b for _, b in frames]), pack=np.array(packs), fid=fid, bid=bid, dims=np.array([W, H, CR, CW, CH, CT, NX, NY])); bpy.ops.wm.save_as_mainfile(filepath=OUT.replace(".npz", ".blend")); print("done", len(frames), round(time.time() - t0, 1))
