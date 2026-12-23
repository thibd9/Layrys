"""Turns the simulated pack (booster.py) into src/film.js: one point out of two each way, a mean shape and twelve ways of moving away from it, one byte per number.
   python pack_film.py in.npz ../../src/film.js"""
import sys, base64, numpy as np
d = np.load(sys.argv[1]); fr, co, pk, fid, bid = d["f"], d["co"].astype(np.float64), d["pack"], d["fid"], d["bid"]; W, H, CR, CW, CH, CT, NX, NY = d["dims"]; K = 12
g = np.stack([co[:, fid[::2, ::2]], co[:, bid[::2, ::2]]], 1); F, _, R, C, _ = g.shape                                  # frames, sheet, rows, columns, xyz
X = g.reshape(F, -1); m = X.mean(0); U, S, V = np.linalg.svd(X - m, full_matrices=False); A = U[:, :K] * S[:K]; B = V[:K]; s = np.abs(B).max(1); Q = np.round(B / s[:, None] * 127).astype(np.int8); A = A * s
ms = np.abs(m).max(); M = np.round(m / ms * 32767).astype("<i2"); a_s = np.abs(A).max(0); AQ = np.round(A / a_s * 32767).astype("<i2"); back = M / 32767 * ms + (AQ / 32767 * a_s) @ (Q / 127.0)
print("frames", F, "grid", R, C, "worst error %.2f mm, usual %.3f mm" % (np.abs(back - X).max(), np.sqrt(((back - X) ** 2).mean())))
b = lambda a: base64.b64encode(a.tobytes()).decode()
js = '{ f: [%s], pack: [%s], rows: %d, cols: %d, k: %d, w: %g, top: %g, crimp: %g, cw: %g, ch: %g, ct: %g, ms: %.5f, as: [%s], mean: "%s", coef: "%s", modes: "%s" }' % (",".join(str(int(v)) for v in fr), ",".join("%.2f" % v for v in pk), R, C, K, W, H - CR, CR, CW, CH, CT, ms, ",".join("%.4f" % v for v in a_s), b(M), b(AQ), b(Q))
src = open(sys.argv[2], encoding="utf8").read(); a = src.index("/*DATA*/"); z = src.index("/*END*/"); open(sys.argv[2], "w", encoding="utf8").write(src[:a] + "/*DATA*/" + js + src[z:]); print("data", len(js) // 1024, "KB")
