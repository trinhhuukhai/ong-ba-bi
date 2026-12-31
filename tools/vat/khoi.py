"""Dựng con vật bằng khối mềm: gộp khối trơn -> lưới -> giảm mặt -> trải UV -> nướng màu, gồ ghề, bóng khe kẽ vào ảnh -> .bin cho game."""
import sys, os, json, struct; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nguoi'))
import bpy, numpy as np
from mathutils import Vector, bvhtree
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
from PIL import Image
A = lambda *v: np.array(v, float)
dv = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
muot = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
_g = np.random.default_rng(7).random((48, 48, 48)).astype(np.float32)
_R = [np.linalg.qr(np.random.default_rng(i + 1).normal(size=(3, 3)))[0] for i in range(12)]
def on(P, f, lop=1, seed=0):   # nhiễu 3 chiều 0..1, mỗi lớp xoay một hướng cho khỏi lộ ô
    o = 0; k = 0
    for i in range(lop): q = (P @ _R[(i * 3 + seed) % 12] * f * 2.03 ** i + 13.7 * seed + 5.1 * i) % 48; o = o + map_coordinates(_g, q.T, order=1, mode='grid-wrap') / 2 ** i; k += 1 / 2 ** i
    return o / k
# ---- khối: mỗi khối (hàm khoảng cách, xương, độ mềm)
def oc(a, b, ra, rb):   # khối thuôn hai đầu tròn
    a, b = A(*a), A(*b); ab = b - a; L2 = ab @ ab
    def f(P): t = np.clip((P - a) @ ab / L2, 0, 1); return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
    f.hop = (np.minimum(a - ra, b - rb), np.maximum(a + ra, b + rb)); return f
def tr(c, r, xoay=(0, 0, 0)):   # khối trứng
    c, r = A(*c), A(*r); from mathutils import Euler; R = np.array(Euler(np.radians(xoay)).to_matrix())
    def f(P): q = (P - c) @ R; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / r ** 2, axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    m = r.max(); f.hop = (c - m, c + m); return f
def doi(f):   # khối soi gương
    g = lambda P: f(P * A(-1, 1, 1)); a, b = f.hop; g.hop = (A(-b[0], a[1], a[2]), A(-a[0], b[1], b[2])); return g
class Vat:
    def __init__(s, o=.02): s.K = []; s.o = o; s.X = {}; s.bot = []
    def xuong(s, ten, p, me=None): s.X[ten] = (A(*p), me)
    def them(s, f, x, k=.05, gop=0): s.K.append((f, x, k, gop)); return s
    def hai(s, f, x, k=.05, gop=0): s.them(f, x + '_p', k, gop); return s.them(doi(f), x + '_t', k, gop)
    def giua(s, f, x, k=.05): s.them(f, x, k); return s.them(doi(f), x, k)
    def d(s, P):
        D = np.full(len(P), 9.)
        for f, x, k, gop in s.K:
            e = f(P); h = np.clip(.5 + .5 * (D - e) / k, 0, 1); D = D * (1 - h) + e * h - k * h * (1 - h)
        for f, k in s.bot: e = -f(P); h = np.clip(.5 + .5 * (e - D) / k, 0, 1); D = D * (1 - h) + e * h + k * h * (1 - h)
        return D
    def trong_so(s, P, mem=.06):
        T = list(s.X); W = np.zeros((len(P), len(T)))
        for f, x, k, gop in s.K: i = T.index(x); W[:, i] = np.maximum(W[:, i], np.exp(-np.maximum(f(P), -.02) / mem))
        W[W < W.max(1, keepdims=True) * .04] = 0; return W / W.sum(1, keepdims=True)
    def luoi(s, tam_giac):
        lo = np.min([f.hop[0] for f, *_ in s.K], 0) - .06; hi = np.max([f.hop[1] for f, *_ in s.K], 0) + .06; n = np.ceil((hi - lo) / s.o).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * s.o for i in range(3)]
        G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = np.concatenate([s.d(G[i:i + 400000]) for i in range(0, len(G), 400000)]).reshape(n); P, T, _, _ = marching_cubes(D, 0, spacing=(s.o,) * 3); P = P + lo
        me = bpy.data.meshes.new('v'); me.from_pydata(P.tolist(), [], T[:, ::-1].tolist()); ob = bpy.data.objects.new('v', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
        m = ob.modifiers.new('g', 'DECIMATE'); m.ratio = min(1, tam_giac / len(T)); m.use_symmetry = True; m.symmetry_axis = 'X'; e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([v.co[:] for v in e.vertices]); T = np.array([[p.vertices[0], p.vertices[i], p.vertices[i + 1]] for p in e.polygons for i in range(1, len(p.vertices) - 1)])
        for _ in range(2): P = P - s.d(P)[:, None] * s.grad(P)
        a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; T = T if (np.cross(b - a, c - a) * s.grad((a + b + c) / 3)).sum(1).mean() > 0 else T[:, ::-1]; return P, T
    def grad(s, P, e=.004): return dv(np.stack([s.d(P + v) - s.d(P - v) for v in np.eye(3) * e], 1))
def ong(D, R, n=10, tiet=None, dau=True):   # ống theo đường cong: sừng, đuôi, cẳng gà
    D = np.array(D, float); m = len(D); t = dv(np.gradient(D, axis=0)); u = np.cross(t[0], [0, 1, .01]); u = u / np.linalg.norm(u); P = []; T = []
    for i in range(m):
        u = u - t[i] * (u @ t[i]); u /= np.linalg.norm(u); w = np.cross(t[i], u)
        for j in range(n): a = 2 * np.pi * j / n; k = tiet(a, i / (m - 1)) if tiet else 1; P.append(D[i] + (u * np.cos(a) + w * np.sin(a)) * R[i] * k)
    for i in range(m - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; T += [(a, a + n, b), (b, a + n, b + n)]
    if dau:
        for i, s in ((0, 1), (m - 1, -1)): c = len(P); P.append(D[i]); T += [((i * n + j), i * n + (j + 1) % n, c)[::s] for j in range(n)]
    P, T = np.array(P), np.array(T); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; return (P, T) if (np.cross(b - a, c - a) * a).sum() > 0 or True else (P, T[:, ::-1])
def duong(Q, m):   # cong trơn qua các điểm
    Q = np.array(Q, float); k = len(Q) - 1; o = []
    for x in np.linspace(0, k, m):
        i = min(int(x), k - 1); t = x - i; p0, p1, p2, p3 = Q[max(i - 1, 0)], Q[i], Q[i + 1], Q[min(i + 2, k)]; o.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return np.array(o)
def phap(P, T): N = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); [np.add.at(N, T[:, i], f) for i in range(3)]; return dv(N)
def ao(P, N, bv, so=48, xa=.35, mu=.85, dat=True):
    g = np.random.default_rng(1); u = g.random((so, 2)); ph = u[:, 0] * 2 * np.pi; z = np.sqrt(1 - u[:, 1]); r = np.sqrt(u[:, 1]); H = np.stack([r * np.cos(ph), r * np.sin(ph), z], 1); a = np.where(np.abs(N[:, [1]]) < .9, [[0, 1., 0]], [[1., 0, 0]]); X = dv(np.cross(a, N)); Y = np.cross(N, X); o = np.zeros(len(P))
    for i in range(len(P)):
        p = Vector(P[i] + N[i] * .004); k = 0.
        for q in (H @ np.stack([X[i], Y[i], N[i]])).tolist():
            h = bv.ray_cast(p, q, xa); k += (1 - h[3] / xa) if h[0] else (max(0, 1 - p.y / max(-q[1], .01) / xa) * .8 if dat and q[1] < -.01 else 0)
        o[i] = k / so
    return np.clip(1 - o * mu, .1, 1)
def trai(P, T, le=.006):   # trải UV bằng Blender, trả về UV theo góc
    me = bpy.data.meshes.new('u'); me.from_pydata(P.tolist(), [], T.tolist()); ob = bpy.data.objects.new('u', me); bpy.context.collection.objects.link(ob); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(62), island_margin=le, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT'); u = np.zeros(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', u); return u.reshape(-1, 3, 2)
def nuong(ten, P, T, N, UV, AO, mau, cao, co=1024, ra=None, manh=1., boi=2):
    """mau(P,N)->(rgb 0..1), cao(P)->mét. Vẽ ảnh màu và ảnh pháp tuyến."""
    c = co; Q = np.zeros((c, c, 3), np.float32); M = np.zeros((c, c), bool); Nq = np.zeros((c, c, 3), np.float32); Aq = np.ones((c, c), np.float32); S = UV * c - .5
    for i, t in enumerate(T):
        a, b, d = S[i]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), d) - 1).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), d) + 1).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, c - 1), min(y1, c - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); D = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])
        if abs(D) < 1e-9: continue
        w1 = ((X - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (Y - a[1])) / D; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / D; w0 = 1 - w1 - w2; k = (w0 > -.02) & (w1 > -.02) & (w2 > -.02); X, Y = X[k], Y[k]; w = np.stack([w0[k], w1[k], w2[k]], 1); Q[Y, X] = w @ P[t]; Nq[Y, X] = w @ N[t]; Aq[Y, X] = w @ AO[t]; M[Y, X] = 1
    p, n = Q[M].astype(float), dv(Nq[M].astype(float)); C = np.zeros((c, c, 3), np.float32); H = np.zeros((c, c), np.float32); C[M] = np.clip(mau(p, n), 0, 1) * Aq[M][:, None] ** np.array([1., 1.08, 1.15]); H[M] = cao(p)
    ix = distance_transform_edt(~M, return_distances=False, return_indices=True); C = C[ix[0], ix[1]]; H = H[ix[0], ix[1]]
    a = np.linalg.norm(P[T[:, 1]] - P[T[:, 0]], axis=1).sum() / np.linalg.norm(S[:, 1] - S[:, 0], axis=1).sum(); gy, gx = np.gradient(H); nn = dv(np.stack([-gx / a * manh, -gy / a * manh, np.ones_like(gx)], -1))
    Image.fromarray((np.clip(C, 0, 1) * 255).astype(np.uint8)).save(f'{ra}/{ten}.webp', quality=84); Image.fromarray(((nn * .5 + .5) * 255).astype(np.uint8)).save(f'{ra}/{ten}_n.webp', quality=82); print('  ảnh', ten, co, 'mm mỗi điểm', round(a * 1000, 2)); return C, nn
def xuat(ten, V, P, T, N, UV, W, ra, them=None):
    """tách đỉnh theo đường may UV rồi ghi .bin"""
    K = np.concatenate([T.reshape(-1, 1).astype(float), np.round(UV.reshape(-1, 2), 5)], 1); U, ix, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); v = U[:, 0].astype(int); I = inv.reshape(-1, 3); X = list(V.X); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    h = dict(n=len(v), t=len(I), xuong=[[t, [round(float(q), 4) for q in V.X[t][0]], X.index(V.X[t][1]) if V.X[t][1] else -1] for t in X], **(them or {})); j = json.dumps(h, ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
    b = struct.pack('<4sI', b'VAT1', len(j)) + j + P[v].astype('<f4').tobytes() + N[v].astype('<f4').tobytes() + U[:, 1:].astype('<f4').tobytes() + o[v].astype('u1').tobytes() + w8[v].astype('u1').tobytes() + I.astype('<u2').tobytes(); open(f'{ra}/{ten}.bin', 'wb').write(b); print(f'  {ten}: {len(I)} tam giác, {len(v)} đỉnh, {len(b) // 1024} KB')
