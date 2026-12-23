"""Pictures of a simulated pack (Cycles, on the processor), and the check that the film and the packet never cross.   python preview.py in.npz out.png [frames,comma]"""
import sys, math, numpy as np, bpy
d = np.load(sys.argv[1]); fr, co, pk, fid, bid = d["f"], d["co"], d["pack"], d["fid"], d["bid"]; W, H, CR, CW, CH, CT, NX, NY = d["dims"]
worst = 0
for f, c, y in zip(fr, co, pk):
    ins = np.minimum(np.minimum(CW / 2 - np.abs(c[:, 0]), CH / 2 - np.abs(c[:, 1] - y)), CT / 2 - np.abs(c[:, 2])); cr = (c[bid][:, 1:-1, 2] - c[fid][:, 1:-1, 2]).max(); worst = max(worst, ins.max())
    if f % 15 == 1: print(f"frame {f}: deepest point in the packet {max(0, ins.max()):.2f} mm, sheets crossing {max(0, cr):.2f} mm, thickness {np.ptp(c[:, 2]):.1f} mm, width at the lips {np.ptp(c[fid[-1]][:, 0]):.1f}")
print("worst", round(float(worst), 2))
want = [int(v) for v in sys.argv[3].split(",")] if len(sys.argv) > 3 else [40, 70, 94, 130, 160, 235]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.resolution_x = 300 * len(want); sc.render.resolution_y = 520; sc.view_settings.view_transform = "Standard"
def mat(name, rgb, metal, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough; return m
foil, paper = mat("foil", (0.35, 0.3, 0.75), 0.9, 0.28), mat("paper", (0.9, 0.85, 0.75), 0, 0.6); F = []
for j in range(int(NY)):
    for i in range(int(NX)): F += [(fid[j, i], fid[j, i + 1], fid[j + 1, i + 1], fid[j + 1, i]), (bid[j, i], bid[j + 1, i], bid[j + 1, i + 1], bid[j, i + 1])]
for n, f in enumerate(want):
    k = int(np.argmin(np.abs(fr - f))); a = math.radians(-24); c = co[k]; x, z = c[:, 0], c[:, 2]; P = np.stack([x * math.cos(a) + z * math.sin(a) + n * 95, -(-x * math.sin(a) + z * math.cos(a)), c[:, 1]], 1)
    me = bpy.data.meshes.new("m"); me.from_pydata(P.tolist(), [], [tuple(int(v) for v in q) for q in F]); me.shade_smooth(); me.materials.append(foil); o = bpy.data.objects.new("m", me); sc.collection.objects.link(o)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(n * 95, 0, pk[k]), rotation=(0, 0, a)); b = bpy.context.object; b.scale = (CW, CT, CH); b.data.materials.append(paper)
bpy.ops.mesh.primitive_plane_add(size=4000, location=(0, 0, -2))
bpy.context.object.data.materials.append(mat("floor", (0.7, 0.7, 0.7), 0, 0.9))
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.5, 0.55, 1); wd.node_tree.nodes["Background"].inputs[1].default_value = 0.5
for loc, e, sz in (((-250, -300, 350), 4e6, 160), ((350, -150, 200), 2.2e6, 60)):
    bpy.ops.object.light_add(type="AREA", location=loc); l = bpy.context.object; l.data.energy = e; l.data.size = sz; v = (np.array([95 * (len(want) - 1) / 2, 0, 60]) - np.array(loc)); import mathutils; l.rotation_euler = mathutils.Vector(v).to_track_quat("-Z", "Y").to_euler()
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); cd.type = "ORTHO"; cd.ortho_scale = max(95 * len(want), 165); cam.location = (95 * (len(want) - 1) / 2, -600, 190); cam.rotation_euler = (math.radians(80), 0, 0); cd.clip_end = 5000; sc.camera = cam; sc.render.filepath = sys.argv[2]; bpy.ops.render.render(write_still=True)
