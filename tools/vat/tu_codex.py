"""Chó, gà mái, gà trống lấy dáng và màu từ GLB của Codex, hàn các khối rời thành một da liền rồi gắn bộ xương mềm của game.
python tu_codex.py <thư mục GLB> <thư mục ra> [cho ga ga_trong]"""
from khoi import *
from scipy.spatial import cKDTree
vao, ra = sys.argv[1:3]
def doc(ten):   # mỗi mảnh khép kín: (node, đỉnh, mặt, uv theo góc); và ảnh màu
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{vao}/{ten}.glb'); O = []
    for ob in sorted((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: o.name):
        me = ob.data; v = np.array([ob.matrix_world @ x.co for x in me.vertices]); v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); me.calc_loop_triangles(); T = np.array([t.vertices[:] for t in me.loop_triangles]); uv = np.zeros(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); UV = uv.reshape(-1, 2)[np.array([t.loops[:] for t in me.loop_triangles])]
        _, iv = np.unique(np.round(v * 1e5).astype(int), axis=0, return_inverse=True); iv = iv.ravel(); p = np.arange(iv.max() + 1); P = np.zeros((len(p), 3)); P[iv] = v; F = iv[T]
        def g(a):
            while p[a] != a: p[a] = p[p[a]]; a = p[a]
            return a
        for a, b, c in F: p[g(b)] = g(a); p[g(c)] = g(a)
        L = np.array([g(a) for a in F[:, 0]])
        for l in np.unique(L): k = L == l; u, q = np.unique(F[k], return_inverse=True); O.append((ob.name.split('.')[0], P[u], q.reshape(-1, 3), UV[k], len(np.unique(T[k]))))   # số cuối: số đỉnh thô, dùng để nhận ra mảnh
    im = next(i for i in bpy.data.images if i.size[0] > 8); w, h = im.size; px = np.zeros(w * h * 4, np.float32); im.pixels.foreach_get(px); return O, px.reshape(h, w, 4)[..., :3]
def khoi(p, t, o=.004, mem=.9):   # mảnh lưới -> hàm khoảng cách có dấu, làm mịn cho hết cạnh gãy
    bv = bvhtree.BVHTree.FromPolygons(p.tolist(), t.tolist()); lo = p.min(0) - 6 * o; n = np.ceil((p.max(0) + 6 * o - lo) / o).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * o for i in range(3)]; D = np.zeros(n); S = np.ones(n)
    for j in range(n[1]):
        for k in range(n[2]):
            q = Vector((lo[0] - o, ax[1][j] + 1.3e-5, ax[2][k] + 1.7e-5)); x = []
            while len(x) < 24:
                h = bv.ray_cast(q, (1, 0, 0))
                if h[0] is None: break
                x.append(h[0].x); q.x = h[0].x + 1e-5
            S[:, j, k] = np.where(np.searchsorted(x, ax[0]) % 2, -1, 1) if x else 1
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = gaussian_filter(np.array([bv.find_nearest(q)[3] for q in G.tolist()]).reshape(n) * S, mem); hi = lo + (n - 1) * o
    def f(P): c = np.clip(P, lo, hi); return map_coordinates(D, ((c - lo) / o).T, order=1, mode='nearest') + np.linalg.norm(P - c, axis=1)
    f.hop = (p.min(0), p.max(0)); return f
def cat(f, *pl):   # cắt khối bằng các mặt phẳng (điểm, hướng giữ lại), để chia xương
    g = lambda P: np.max([f(P)] + [-(P - A(*a)) @ dv(A(*n)) for a, n in pl], 0); g.hop = f.hop; return g
def dung(ten):
    O, IM = doc(ten); V = Vat(.0055 if ten == 'cho' else .0042); B = Vat(); B.X = V.X; ga = ten != 'cho'; q = 1.22 if ten == 'ga_trong' else 1.; GAN = []
    if ga:
        V.xuong('than', (0, .22 * q, 0)); V.xuong('co', (0, .275 * q, .075 * q), 'than'); V.xuong('dau', (0, .355 * q, .130 * q), 'co'); V.xuong('duoi', (0, .245 * q, -.10 * q), 'than')
        for s, k in (('p', 1), ('t', -1)): V.xuong('canh_' + s, (.075 * k * q, .255 * q, .045 * q), 'than'); V.xuong('dui_' + s, (.046 * k * q, .165 * q, -.012 * q), 'than'); V.xuong('cang_' + s, (.046 * k * q, .118 * q, -.022 * q), 'dui_' + s)
        for nd, p, t, uv, n in O:
            lo, hi = p.min(0) / q, p.max(0) / q; s = '_p' if lo[0] + hi[0] > 0 else '_t'; c = (lo + hi) / 2
            if nd == 'dau':
                if n > 100: f = khoi(p, t, .0036); V.them(f, 'dau', .022); B.them(cat(f, ((0, .338 * q, .11 * q), (0, 1, .35))), 'dau').them(cat(f, ((0, .338 * q, .11 * q), (0, -1, -.35))), 'co')
                else: GAN.append((p, t, 'dau'))
            elif n > 180: f = khoi(p, t); V.K.insert(0, (f, 'than', .03, 0)); B.them(f, 'than')
            elif 130 < n < 150: f = khoi(p, t); V.them(f, 'co', .035); B.them(f, 'co')
            elif 100 < n < 112: f = khoi(p, t, .0034, .7); V.them(f, 'canh' + s, .008); B.them(f, 'canh' + s)
            elif n == 71 and lo[1] > .1: f = khoi(p, t); V.them(f, 'dui' + s, .022); B.them(f, 'dui' + s)
            elif hi[1] < .14: GAN.append((p, t, 'cang' + s))
            elif n < 40: GAN.append((p, t, 'canh' + s))
            else: GAN.append((p, t, 'duoi'))
    else:
        V.xuong('than', (0, .37, 0)); V.xuong('co', (0, .40, .17), 'than'); V.xuong('dau', (0, .495, .270), 'co'); V.xuong('ham', (0, .462, .300), 'dau'); V.xuong('duoi1', (0, .405, -.265), 'than'); V.xuong('duoi2', (.005, .515, -.300), 'duoi1')
        for s, k in (('p', 1), ('t', -1)): V.xuong('vai_' + s, (.062 * k, .355, .145), 'than'); V.xuong('goi_' + s, (.062 * k, .225, .130), 'vai_' + s); V.xuong('co_' + s, (.064 * k, .060, .155), 'goi_' + s); V.xuong('dui_' + s, (.062 * k, .355, -.185), 'than'); V.xuong('nhuong_' + s, (.066 * k, .215, -.150), 'dui_' + s); V.xuong('mong_' + s, (.066 * k, .140, -.235), 'nhuong_' + s); V.xuong('tai_' + s, (.055 * k, .540, .290), 'dau')
        for nd, p, t, uv, n in O:
            lo, hi = p.min(0), p.max(0); s = '_p' if lo[0] + hi[0] > 0 else '_t'
            if nd == 'than':
                f = khoi(p, t)
                if n > 250: V.K.insert(0, (f, 'than', .05, 0)); B.them(f, 'than')
                elif n > 145: V.them(f, 'co', .055); B.them(cat(f, ((0, .39, .16), (0, .35, 1))), 'co').them(cat(f, ((0, .39, .16), (0, -.35, -1))), 'than')
                else: V.them(f, 'than', .03); B.them(cat(f, ((0, .38, .2), (0, -1, -.2))), 'than').them(cat(f, ((0, .38, .2), (0, 1, .2))), 'co')
            elif nd in ('chan_1', 'chan_2'):
                f = khoi(p, t, .0036, .8); V.them(f, 'vai' + s, .035 if n > 150 else .008)
                if n > 150: B.them(cat(f, ((0, .225, 0), (0, 1, 0))), 'vai' + s).them(cat(f, ((0, .225, 0), (0, -1, 0)), ((0, .062, 0), (0, 1, 0))), 'goi' + s)
                else: B.them(f, 'co' + s)
            elif nd in ('chan_3', 'chan_4'):
                f = khoi(p, t, .0036, .8); V.them(f, 'dui' + s, .035 if n > 150 else .008)
                if n > 150: B.them(cat(f, ((0, .212, -.16), (0, 1, .25))), 'dui' + s).them(cat(f, ((0, .212, -.16), (0, -1, -.25)), ((0, .138, -.235), (0, 1, .5))), 'nhuong' + s).them(cat(f, ((0, .138, -.235), (0, -1, -.5))), 'mong' + s)
                else: B.them(f, 'mong' + s)
            elif nd == 'duoi': f = khoi(p, t, .0036, .7); V.them(f, 'duoi1', .022); B.them(cat(f, ((0, .515, -.3), (0, -1, 0)), ((0, 0, -.27), (0, .001, -1))), 'duoi1').them(cat(f, ((0, .50, -.3), (0, 1, 0))), 'duoi2')
            elif n > 200: f = khoi(p, t, .0036, .8); V.them(f, 'dau', .035); B.them(f, 'dau')
            elif n == 92: f = khoi(p, t, .003, .7); V.them(f, 'ham', .010); B.them(f, 'ham')
            elif n in (105, 108): GAN.append((p, t, 'tai' + s))
            elif n == 76: GAN.append((p, t, 'tai' + s))
            elif n == 72: continue
            else: GAN.append((p, t, 'dau'))
    P, T = V.luoi(3000 if ga else 8200); N = V.grad(P, .003); W = B.trong_so(P, .010 if ga else .014); TX = list(V.X); f = np.zeros(len(P))
    for p, t, x in GAN: w = np.zeros((len(p), len(TX))); w[:, TX.index(x)] = 1; T = np.vstack([T, t + len(P)]); P = np.vstack([P, p]); N = np.vstack([N, phap(p, t)]); W = np.vstack([W, w]); f = np.concatenate([f, np.ones(len(p))])
    bv = bvhtree.BVHTree.FromPolygons(P.tolist(), T.tolist()); K = ao(P, N, bv, 40, .06 if ga else .10, .5, not ga); K[f == 1] = np.maximum(K[f == 1], .8); UV = trai(P, T, .004); cay = cKDTree(P)
    # lấy màu: điểm gần nhất trên lưới gốc -> uv gốc -> ảnh gốc
    g0, m0, u0, r0 = [], [], [], 0
    for nd, p, t, uv, n in O: g0.append(p); m0.append(t + r0); u0.append(uv); r0 += len(p)
    g0, m0, u0 = np.vstack(g0), np.vstack(m0), np.vstack(u0); goc = bvhtree.BVHTree.FromPolygons(g0.tolist(), m0.tolist()); h, w = IM.shape[:2]
    def lay(p):
        o = np.zeros((len(p), 2)); 
        for i, c in enumerate(p.tolist()):
            l, _, k, _ = goc.find_nearest(c); a, b, d = g0[m0[k]]; e1, e2, e3 = b - a, d - a, A(*l) - a; d11, d12, d22, d31, d32 = e1 @ e1, e1 @ e2, e2 @ e2, e3 @ e1, e3 @ e2; z = d11 * d22 - d12 * d12 or 1e-12; y = np.clip((d22 * d31 - d12 * d32) / z, 0, 1); x = np.clip((d11 * d32 - d12 * d31) / z, 0, 1); o[i] = u0[k][0] * (1 - y - x) + u0[k][1] * y + u0[k][2] * x
        q_ = np.stack([o[:, 1] * h - .5, o[:, 0] * w - .5]); return np.stack([map_coordinates(IM[..., c], q_, order=1, mode='nearest') for c in range(3)], 1)
    r = np.random.default_rng(3)
    def mau(p, n):
        d = f[cay.query(p)[1]] == 1; C = lay(p); D = (C + sum(lay(p + r.normal(size=p.shape) * (.0035 if ga else .006)) for _ in range(3))) / 4; C = np.where(d[:, None], C, C * .55 + D * .45); return C if ga else np.where(d[:, None], C, C * (.80 + .40 * np.clip(on(p * A(1, 1, .16) + .010 * np.stack([on(p, 14, 2, 1), on(p, 14, 2, 2), 0 * p[:, 0]], 1), 260, 3, 3) * 1.9 - .45, 0, 1.2)[:, None]))
    def cao(p):
        d = f[cay.query(p)[1]] == 1
        if ga: return lay(p).mean(1) * .0016
        return np.where(d, .0002 * on(p, 800, 1), .0011 * on(p * A(1, 1, .16) + .010 * np.stack([on(p, 14, 2, 1), on(p, 14, 2, 2), 0 * p[:, 0]], 1), 260, 2, 3) + .0008 * on(p * A(1, 1, .3), 70, 1, 5))
    nuong(ten, P, T, N, UV, K, mau, cao, 1024, ra); xuat(ten, V, P, T, N, UV, W, ra)
for t in sys.argv[3:] or ['cho', 'ga', 'ga_trong']: dung(t)
