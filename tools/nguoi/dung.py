"""Dựng một người rồi xuất ra game: python dung.py <id> [thư mục game]. Cần bpy, pillow, dữ liệu MPFB (biến MPFB)."""
import sys, os, json, time, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from PIL import Image
from lap import *; from nhanvat import NV; from mat import *; from quanao import cat, roi, NoiSuy, min_trong; from chitiet import *; from toc import Dau, AZ as TOC_AZ; from mu import khan_van as mu_khan
GAME = sys.argv[2] if len(sys.argv) > 2 else os.path.join(O, '../../game'); TAM = os.environ.get('TAM', '/tmp')
def A(vai, mau, tay=.62, **k): return dict(dict(vai=vai, mau=mau, tay=tay, noi=.012, noi_tay=.014, dai=.045, suong=1.05, co='somi', co_rong=.034, khuy=5, khuy_mau='cfc6b0'), **k)
def Q(vai, mau, ong=1.93, rong=.050, **k): return dict(dict(vai=vai, mau=mau, ong=ong, rong=rong, noi=.010), **k)
DO = {
 'ti':  dict(ao=A('phinTrang', 'd9d1bf', .62, co='sen', co_rong=.042, dai=.03, noi_tay=.018), quan=Q('xanhThan', '252c48', 1.95, .050), dep=('nhua', 'cfc5b0', 'd8cfba'), khan='9c241c'),
 'ba':  dict(ao=A('nauNon', '6b4433', 2.0, co='tron', dai=.07, xoe=.03, suong=1.06, noi=.014, noi_tay=.017, khuy_mau='3a2820', tui_duoi=1, va=[(.075, .80, .05, .06, (112, 122, 128), 0)]), quan=Q('luaDen', '19181b', 1.96, .060, bong=1)),
 'teo': dict(ao=A('detKim', 'c9bc9f', 0, co='mayo', dai=.03, khuy=0, nach=.004, suong=1.04), quan=Q('xanhBac', '42597c', .86, .060, va=[(-.05, .40, .06, .05, (120, 128, 140), 1)]), tron_da=1),
 'him': dict(ao=A('hoaNhi', 'b8747a', 1.95, co='sen', co_rong=.030, dai=.05, tui_duoi=1), quan=Q('luaDen', '1d1c1f', 1.94, .048, va=[(.05, .45, .05, .06, (150, 150, 152), 1)]), dep=('le', '8d7f8c', '8d7f8c')),
 'bi':  dict(ao=A('vangUa', 'b7963e', .72, co='tron', dai=.05, khuy=0, noi=.016, noi_tay=.02, ban=.5), quan=Q('thoNau', '6b4c42', .72, .066, va=[(.05, .45, .05, .05, (150, 120, 110), 1)])),
 'suu': dict(ao=A('xanhLa', '4a5c3c', .74, co='tron', dai=.04, khuy=0, noi_tay=.018), quan=Q('xam', '57544f', .84, .058)),
 'dan': dict(ao=A('camNau', '94512b', .74, co='tron', dai=.04, khuy=0, noi_tay=.018, va=[(.04, .3, .05, .05, (150, 130, 118), 1)]), quan=Q('xam', '57544f', .84, .058)),
 'lam': dict(ao=A('xanhXam', '61708a', .84, dai=.045, noi_tay=.019, tui=[(-1, 0)]), quan=Q('xam', '56544f', 1.97, .049), dep=('lop', '1f1c1a', '1c1a19')),
 'truong': dict(ao=A('kaki', '5b6040', 1.22, dai=.045, noi_tay=.018, tui=[(-1, 1), (1, 1)], xan=1, khuy_mau='4a4a34'), quan=Q('kaki', '555a3c', 1.97, .052), dep=('lop', '1f1c1a', '1c1a19')),
 'lang': dict(ao=A('theDen', '211d1b', 2.0, co='dung', co_rong=.030, dai=.25, xoe=.012, suong=1.05, noi_tay=.02, khuy=0, lech=1, ho_suon=1), quan=Q('trangNga', 'd3c8b0', 1.97, .056), dep=('guoc', '7b5232', '3a2a1e')),
 'ban': dict(ao=A('xanhNhat', '9fb2c6', 1.80, co_rong=.036, dai=.05, khuy_mau='e2ddd0'), quan=Q('luaDen', '1b1a1d', 1.96, .052, bong=1), dep=('le', '6b4c34', '6b4c34')),
 'dl':  dict(ao=A('nauSong', '4d3829', 1.35, dai=.05, xan=1, va=[(-.06, .25, .06, .07, (108, 112, 112), 1)], khuy_mau='2c211a'), quan=Q('nauSong', '3c2e25', 1.62, .056, xan=1)),
 'dn':  dict(ao=A('nauDo', '6e3831', 1.72, co='tron', dai=.05, khuy_mau='3a201c', tui_duoi=1), quan=Q('luaDen', '1b1a1d', 1.94, .054, bong=1, ban=.5)),
 'co':  dict(ao=A('thoNau', '6c5442', 1.32, dai=.05, noi=.018, noi_tay=.02, rach=1, va=[(.05, .35, .06, .06, (108, 104, 96), 1), (-.05, .6, .05, .07, (146, 134, 118), 1), (.04, .45, .08, .08, (110, 112, 112), 0)], khuy=3), quan=Q('thoNau', '453930', .84, .060, rach=1)),
 'nhai':dict(ao=A('thoNau', '674c3f', 1.92, dai=.05, noi=.016, noi_tay=.018, va=[(-.06, .62, .055, .055, (150, 154, 156), 1), (.055, .30, .06, .06, (120, 84, 78), 1), (.03, .35, .07, .08, (104, 108, 110), 0)], khuy=4), quan=Q('luaDen', '242125', 1.86, .054, ban=.4)),
 'babi':dict(ao=A('tuiRach', '4e3d2f', 1.70, dai=.07, noi=.016, noi_tay=.02, rach=1, va=[(-.06, .30, .08, .10, (100, 96, 88), 1), (.07, .45, .07, .09, (152, 140, 122), 1), (0, .4, .12, .12, (108, 100, 92), 0)], khuy=4, khuy_mau='2a2018'), quan=Q('tuiRach', '4b3a30', 1.72, .055, rach=1, va=[(.06, .55, .07, .10, (156, 138, 118), 1), (-.07, .38, .07, .08, (100, 98, 96), 1), (-.06, .7, .06, .07, (140, 118, 104), 1), (.06, .4, .09, .1, (108, 104, 98), 0)])),
 'ba45':dict(ao=A('thoNau', '5c4836', 1.75, dai=.06, noi=.014, noi_tay=.018, va=[(.06, .4, .06, .07, (108, 108, 106), 1)], khuy=4, khuy_mau='2a2018'), quan=Q('thoNau', '3a2e26', 1.75, .054, va=[(-.07, .45, .07, .08, (142, 128, 114), 1)])),
}
def boc(P, N, che, xa=.07):   # điểm nào nằm dưới vải
    o = np.zeros(len(P), bool); R = che.b.ray_cast
    for i in range(len(P)): o[i] = R(Vector(P[i] + N[i] * .0008), Vector(N[i]), xa)[0] is not None
    return o
def bo_khuat(P, T, che, vong=2):
    N = phap(P, T); c = boc(P, N, che); u = np.zeros(len(P), bool); u[np.unique(T)] = 1; h = u & ~c
    for _ in range(vong): t = h[T].any(1); h[T[t]] = 1
    return T[h[T].any(1)]
def gon(m):   # bỏ đỉnh thừa
    u = np.unique(m['T']); q = -np.ones(len(m['P']), int); q[u] = np.arange(len(u)); m['T'] = q[m['T']]
    for a in ('P', 'W', 'UV', 'C', 'N'): m[a] = m[a][u]
    m['M'] = {k: v[u] for k, v in m['M'].items()}; return m
def tach(m, tr):   # trải mặt trước, mặt sau lên tranh chi tiết
    nz = np.cross(m['P'][m['T'][:, 1]] - m['P'][m['T'][:, 0]], m['P'][m['T'][:, 2]] - m['P'][m['T'][:, 0]])[:, 2] >= 0; n = len(m['P']); T = m['T'] + np.where(nz, 0, n)[:, None]
    for a in ('P', 'W', 'C', 'N'): m[a] = np.vstack([m[a]] * 2)
    m['UV'] = np.vstack([tr.uv(m['P'][:n], np.ones(n, bool)), tr.uv(m['P'][:n], np.zeros(n, bool))]); m['T'] = T; return gon(m)
def duong_muc(P, T, w, muc):   # đường đồng mức trên lưới
    o = []; N = phap(P, T)
    for t in T:
        a = w[t] - muc
        if (a > 0).all() or (a <= 0).all(): continue
        q = [P[t[i]] + (P[t[(i + 1) % 3]] - P[t[i]]) * a[i] / (a[i] - a[(i + 1) % 3]) for i in range(3) if (a[i] > 0) != (a[(i + 1) % 3] > 0)]; o.append((q[0], q[1], N[t].mean(0)[2] >= 0))
    return o
def duong_may(P, T, w, muc):   # đường ráp tay áo: vuốt đường đồng mức thành một nét trơn cho mỗi bên, mỗi mặt
    o = []; S = duong_muc(P, T, w, muc)
    for sd in (True, False):
        for sg in (1, -1):
            q = np.array([(a + b) / 2 for a, b, f in S if f == sd and np.sign(a[0]) == sg])
            if len(q) < 8: continue
            y = q[:, 1]; y0, y1 = np.percentile(y, [6, 97]); k = (y >= y0) & (y <= y1); c = np.polyfit((y[k] - y0) / (y1 - y0), q[k][:, 0], 3); t = np.linspace(0, 1, 26); o.append(([(float(np.polyval(c, u)), float(y0 + (y1 - y0) * u)) for u in t], sd))
    return o
def gap_nep(P, T, h, kieu, X, hat, luc=1.):   # nếp gấp thật trên lưới: tay áo và gối dồn vòng, vạt áo và ống quần buông dọc
    g = np.random.default_rng(hat); f = g.uniform(0, 6.28, 24); N = phap(P, T); y = P[:, 1] / h; d = np.zeros(len(P)); E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); c = np.bincount(E.ravel(), minlength=len(P))
    for _ in range(6): s_ = np.zeros_like(N); np.add.at(s_, E[:, 0], N[E[:, 1]]); np.add.at(s_, E[:, 1], N[E[:, 0]]); N = dv(N + s_ / np.maximum(c, 1)[:, None])
    gai = lambda q, k=1.6: (np.cos(q) * .5 + .5) ** k
    if kieu == 'ao':
        ys, ye = X['aR'][1] / h, X['eR'][1] / h
        for sg, a, e in ((1, 'aR', 'eR'), (-1, 'aL', 'eL')):
            A_, B_ = np.array(X[a]), np.array(X[e]); ax = B_ - A_; L = np.linalg.norm(ax); ax /= L; r = P - A_; t = r @ ax / L; v = r - (r @ ax)[:, None] * ax; ph = np.arctan2(v[:, 2], v[:, 0] * sg); m = ss(.085, .112, np.abs(P[:, 0]) / h) * (np.sign(P[:, 0]) == sg)
            vung = .35 * ss(.05, .35, t) + .9 * np.exp(-((t - 1.0) / .34) ** 2) + .45 * np.exp(-((t - .20) / .16) ** 2); q = t * L / .047 * 6.28 + 1.5 * np.sin(ph + f[0 + sg]) + .9 * np.sin(2 * ph + f[3 + sg]) + 1.2 * np.sin(t * 5 + f[5]); d += m * vung * .0062 * gai(q) * (.45 + .55 * np.sin(ph * 1.5 + t * 7 + f[6 + sg]) ** 2)
        m = 1 - ss(.085, .105, np.abs(P[:, 0]) / h); th = np.arctan2(P[:, 0], P[:, 2] - P[:, 2].mean()); vat = ss(.72, .52, y); u = y * h
        d += m * vat * .0085 * (gai(6 * th + f[8] + 2.2 * np.sin(u * 9 + f[9])) * .6 + gai(11 * th + f[10] + 1.7 * np.sin(u * 13 + f[11])) * .35)
        d += m * .0042 * np.exp(-((y - .60) / .035) ** 2) * gai(u / .038 * 6.28 + 1.6 * np.sin(2 * th + f[12]) + 1.1 * np.sin(5 * th + f[13])) * (.4 + .6 * np.sin(1.5 * th + f[14]) ** 2)
    else:
        for sg, a, k_, e in ((1, 'lR', 'kR', 'fR'), (-1, 'lL', 'kL', 'fL')):
            m = (np.sign(P[:, 0]) == sg) * ss(.52, .46, y); cx = np.interp(P[:, 1], [X[e][1], X[k_][1], X[a][1]], [X[e][0], X[k_][0], X[a][0]]); cz = np.interp(P[:, 1], [X[e][1], X[k_][1], X[a][1]], [X[e][2], X[k_][2], X[a][2]]); ph = np.arctan2(P[:, 0] - cx, P[:, 2] - cz); u = y * h
            d += m * .0066 * ss(.50, .12, y) * (gai(4 * ph + f[15 + sg] + 1.4 * np.sin(u * 7 + f[17])) * .6 + gai(7 * ph + f[18] + 1.6 * np.sin(u * 11 + f[19 + (sg > 0)])) * .4)
            vung = np.exp(-((y - X[k_][1] / h) / .035) ** 2) * (.55 + .45 * np.cos(ph + 3.14)) + 1.15 * np.exp(-((y - .095) / .035) ** 2); d += m * vung * .0062 * gai(u / .043 * 6.28 + 1.5 * np.sin(ph + f[21]) + 1.0 * np.sin(3 * ph + f[22]))
        d += .0045 * np.exp(-((y - .50) / .03) ** 2) * gai(9 * np.arctan2(P[:, 0], P[:, 2]) + f[23] + 20 * (y - .5))
    B = np.zeros(len(P)); B[np.unique(np.concatenate(bien(T)))] = 1
    for _ in range(3): q = B.copy(); np.maximum.at(q, E[:, 0], B[E[:, 1]] * .6); np.maximum.at(q, E[:, 1], B[E[:, 0]] * .6); B = q
    return P + N * (d * luc * (1 - .75 * B))[:, None]
def nep_trong(PQ, TQ, PA, TA, ho=.010):   # cạp và ống quần nằm gọn dưới vạt áo ít nhất `ho` mét, khỏi lòi ra khi lệch hông
    from mathutils.bvhtree import BVHTree
    B = BVHTree.FromPolygons([tuple(map(float, p)) for p in PA], [tuple(map(int, t)) for t in TA]); n = np.cross(PA[TA[:, 1]] - PA[TA[:, 0]], PA[TA[:, 2]] - PA[TA[:, 0]]); n = dv(n); D = np.zeros_like(PQ); c = PA.mean(0); y0 = PA[:, 1].min()
    for i in np.where(PQ[:, 1] > y0 - .004)[0]:
        q, _, k, xa = B.find_nearest(Vector(PQ[i]), .07)
        if q is None or PQ[i, 1] < q[1] - .004: continue
        N = n[k].copy(); N[1] *= .2; N /= max(np.linalg.norm(N), 1e-9)
        if N[0] * (q[0] - c[0]) + N[2] * (q[2] - c[2]) < 0: continue
        d = float((PQ[i] - np.array(q)) @ N)
        if d > -ho: D[i] = -N * min(ho + d, ho + .030)
    E = np.vstack([TQ[:, [0, 1]], TQ[:, [1, 2]], TQ[:, [2, 0]]]); m = np.bincount(E.ravel(), minlength=len(PQ)); m = np.maximum(m, 1)[:, None]; L0 = np.linalg.norm(D, axis=1, keepdims=True); G = D.copy()
    for _ in range(8):
        s_ = np.zeros_like(G); np.add.at(s_, E[:, 0], G[E[:, 1]]); np.add.at(s_, E[:, 1], G[E[:, 0]]); G = .5 * G + .5 * s_ / m; l = np.linalg.norm(G, axis=1, keepdims=True); G = np.where(l < L0, D, G)
    return PQ + G
def ve_mep(tr, P, T, R, sau=.013):
    N = phap(P, T); y0 = {}; tam = {}
    ring = {int(v) for r in R for v in r}; d = {v: np.zeros(3) for v in ring}
    for t in T:
        for i in range(3):
            if int(t[i]) in ring:
                for j in (1, 2):
                    b = int(t[(i + j) % 3])
                    if b not in ring: d[int(t[i])] += P[b] - P[t[i]]
    for r in R:
        q = P[r] + dv(np.array([d[int(v)] for v in r]) + 1e-9) * sau; f = N[r][:, 2] >= 0; m = len(r)
        for sd in (True, False):
            run = []
            for i in range(m + 1):
                k = i % m
                if f[k] == sd: run.append(q[k][:2])
                else:
                    if len(run) > 1: tr.chi(run, sd)
                    run = []
            if len(run) > 1: tr.chi(run, sd)
def lam(id):
    t0 = time.time(); D = DO[id]; c = dict(NV[id]); h = c.pop('h'); mat_ = {'dan': 'suu', 'ba45': 'khach'}.get(id, id); f = f'{TAM}/{id}.pkl'; g = np.random.default_rng(len(id) * 7 + ord(id[0]))
    V = than(**c).astype(float); b = V[:13380]; s = h / (b[:, 1].max() - b[:, 1].min()); V *= s; V = phong_dau(V, id); V, G = nan_dau(V, mat_, id); G['s'] = s; H = hinh(V, G); V = tha_ngon(V); V = khep_chan(V, .075 if D['quan']['ong'] < 1 else .06); day = 0.; dy = V[:13380, 1].min(); V[:, 1] -= dy; G['e'] = G['e'] - [0, dy, 0]
    if os.path.exists(f) and not os.environ.get('MOI'): PQ, FQ, XQ, PA, FA, XA = pickle.load(open(f, 'rb'))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True); q = dict(D['quan'], h=h); bm, _ = cat(V, 'quan', q); PQ, FQ, XQ = roi(V, bm, q, 'quan'); q = dict(D['ao'], h=h); bm, _ = cat(V, 'ao', q); PA, FA, XA = roi(V, bm, q, 'ao', va_cham=[(PQ, FQ)]); pickle.dump((PQ, FQ, XQ, PA, FA, XA), open(f, 'wb'))
    print(id, 'vải', len(PQ), len(PA), round(time.time() - t0, 1)); VP, JK = ha_tay(V); he = he_so(); J = {n: tam_khop(V, n) for n in ('l-upper-leg', 'r-upper-leg', 'l-knee', 'r-knee', 'l-ankle', 'r-ankle', 'neck', 'head')}
    # xương (trong game L là phía x âm)
    yh = J['l-upper-leg'][1]; X = {'hip': [0, yh, J['l-upper-leg'][2]], 'tor': [0, yh + .055 * h, J['l-upper-leg'][2] * .6], 'head': (J['neck'] * .45 + J['head'] * .55) * [0, 1, 1]}
    for a, n, S in (('L', 'r', 'R'), ('R', 'l', 'L')): X['a' + a], X['e' + a], X['w' + a] = JK[S]; X['l' + a], X['k' + a], X['f' + a] = J[n + '-upper-leg'], J[n + '-knee'], J[n + '-ankle']
    W = np.zeros((len(V), 15), np.float32)
    for a, S in (('L', 'R'), ('R', 'L')):
        W[:, IX['a' + a]] = np.clip(he['tay' + S] - he['cang' + S], 0, 1); W[:, IX['e' + a]] = np.clip(he['cang' + S] - he['ban' + S], 0, 1); W[:, IX['w' + a]] = he['ban' + S]; W[:, IX['l' + a]] = he['dui' + S]; W[:, IX['k' + a]] = he['ong' + S]; W[:, IX['f' + a]] = he['chan' + S]
    W[:, IX['head']] = he['dau']; W[:, 0] = np.clip(can_xuong(['root', 'pelvis.L', 'pelvis.R']) + .75 * can_xuong(['spine05']) + .25 * can_xuong(['spine04']), 0, 1); W[:, 1] = np.clip(1 - W.sum(1), 0, 1); W /= W.sum(1, keepdims=True)
    TB = tam_giac([F0[i] for i in G0['body']]); B0 = 13380; ns = NoiSuy(V, ['body']); M = []
    # quần áo
    def may(P, F, X0, o, kieu):
        T = tam_giac(F); R = bien(T); P = gap_nep(muot_bien(P, T, R, 10 if not o.get('rach') else 3), T, h, kieu, X, len(id) * 31 + ord(id[0]) + ord(id[-1]) * 3 + (kieu == 'ao'), {'detKim': .45, 'theDen': .8}.get(o['vai'], 1.)); w = ns(X0, {k: W[:, i] for i, k in enumerate(XUONG)}); E = np.array(list({tuple(sorted((int(t[i]), int(t[(i + 1) % 3])))) for t in T for i in range(3)})); w = min_trong(w, E, len(P), 5); w = np.stack([w[k] for k in XUONG], 1)
        if kieu == 'ao':
            bam = .90 if o.get('dai', 0) > .15 else .58
            for a in 'LR': k = w[:, IX['l' + a]] * (1 - bam) + w[:, IX['k' + a]] * (.25 if bam > .8 else 1); w[:, 0] += k; w[:, IX['l' + a]] = w[:, IX['l' + a]] * bam + w[:, IX['k' + a]] * (.75 if bam > .8 else 0); w[:, IX['k' + a]] = 0
            w[:, 1] += w[:, 2] * .85; w[:, 2] *= .15; w[:, [IX['aL'], IX['eL'], IX['wL']]] *= 1
        w /= np.maximum(w.sum(1, keepdims=True), 1e-6); return P, T, R, w
    PA, TA, RA, WA = may(PA, FA, XA, D['ao'], 'ao'); PQ, TQ, RQ, WQ = may(PQ, FQ, XQ, D['quan'], 'quan'); PQ0 = PQ; PQ = nep_trong(PQ, TQ, PA, TA, .034 if D['ao'].get('dai', 0) > .15 else .017)
    d = PA - VP[:B0].mean(0); bva = Tia((PA, TA)); bvq = Tia((PQ0, TQ)); vai = Tia((PA, TA), (PQ0, TQ)); vai_da = vai if not D.get('tron_da') else bvq
    TB2 = bo_khuat(VP[:B0], TB, vai_da, 2); TQ2 = bo_khuat(PQ, TQ, bva, 3); print('  da còn', len(TB2), 'quần còn', len(TQ2), len(TQ))
    # dép: nhấc người lên bằng bề dày đế
    DP = []
    if D.get('dep'):
        k, mq, md = D['dep']
        for sg in (1, -1):
            L, day = dep(VP, sg, k, h); fn = 'fR' if sg > 0 else 'fL'
            for P, T, t in L: DP.append(mon('dep_' + t, 'mau:' + (md if t == 'de' else mq) + ':.5', P, T, fn))
    # áo: tranh chi tiết
    def tranh(ten, P, T, R, w, o, kieu):
        N = phap(P, T); tr = Tranh(P, N); r = vong_co(P, R); tr.loang(hash(ten) % 97 if False else len(ten) * 13 + ord(ten[0]), .32); yo = lambda k: P[:, 1].min() + (P[:, 1].max() - P[:, 1].min()) * k; mx = lambda x: x
        if kieu == 'ao':
            tay = w[:, [IX[k] for k in ('aL', 'eL', 'wL', 'aR', 'eR', 'wR')]].sum(1)
            if o['tay'] > 0:
                for Q_, sd in duong_may(P, T, tay, .55): tr.net(Q_, sd, (66, 66, 66, 125), 2.0); tr.net([(x + np.sign(x) * .0035, y) for x, y in Q_], sd, (150, 149, 146, 90), 1.2)
            yc = P[r][np.argmax(P[r][:, 2])][1]; yb = P[r][np.argmin(P[r][:, 2])][1]; than_ = np.abs(P[:, 0]) < .03; y1 = P[than_ & (N[:, 2] > 0)][:, 1].min()
            if o['co'] in ('somi', 'sen', 'tron') and o['khuy']:
                for x, m in ((-.015, 1), (.015, 0)): tr.net([(x, yc), (x, y1)], True, (64, 64, 64, 165 if m else 90), 2.2 if m else 1.2); tr.chi([(x * .8, yc), (x * .8, y1)], True)
            if o['co'] == 'somi': tr.net([(x, yb - .055 * h + .006 * np.cos(x * 20)) for x in np.linspace(-.13, .13, 12)], False, (62, 62, 62, 140), 1.8); tr.chi([(x, yb - .055 * h - .003) for x in np.linspace(-.13, .13, 12)], False)
            if o['co'] == 'tron' and o['khuy']: tr.net([(0, yb), (0, y1)], False, (70, 70, 70, 110), 1.6)
            xs = .062 * h
            for sg, nap in o.get('tui', []): tr.tui(sg * -xs, yc - .085 * h, .062 * h, .072 * h, bool(nap))
            if o.get('tui_duoi'): [tr.tui(sg * .060 * h, y1 + .125 * h, .070 * h, .078 * h) for sg in (1, -1)]
            if o.get('lech'):
                Q_ = [(0, yc), (.035 * h, yc - .025 * h), (.075 * h, yc - .055 * h), (.088 * h, yc - .10 * h), (.092 * h, y1 + .02)]; tr.net(Q_, True, (50, 50, 50, 210), 2.6); tr.chi([(x - .004, y - .002) for x, y in Q_], True)
            if o['co'] == 'mayo':
                ys = JK['L'][0][1]; dA = ImageDraw.Draw(tr.a); G_ = lambda cx, cy, rx, ry, sd: (tr.p(cx - (rx if sd else -rx), cy + ry, sd), tr.p(cx + (rx if sd else -rx), cy - ry, sd))
                for sd, cy, ry in ((True, ys + .045 * h, .100 * h), (False, ys + .055 * h, .070 * h)):
                    for cx, y, rx, r2 in ((0, cy, .052 * h, ry), (.122 * h, ys - .010 * h, .046 * h, .078 * h), (-.122 * h, ys - .010 * h, .046 * h, .078 * h)):
                        (ax, ay), (bx, by) = G_(cx, y, rx, r2, sd); bo = (min(ax, bx), min(ay, by), max(ax, bx), max(ay, by)); dA.ellipse(bo, fill=0); e = 9; tr.d.ellipse((bo[0] - e, bo[1] - e, bo[2] + e, bo[3] + e), outline=(92, 90, 86, 200), width=2); tr.d.ellipse((bo[0] - 2, bo[1] - 2, bo[2] + 2, bo[3] + 2), outline=(150, 148, 142, 255), width=6)
                for q in range(9): x, y = g.uniform(-.09, .09) * h, g.uniform(P[:, 1].min() + .03, ys - .10 * h); a, b_ = tr.p(x, y, g.random() < .6); z = g.uniform(2, 6); dA.ellipse((a - z, b_ - z * 1.3, a + z, b_ + z), fill=0); tr.d.ellipse((a - z - 3, b_ - z - 4, a + z + 3, b_ + z + 3), outline=(84, 80, 72, 180), width=2)
        else:
            tr.net([(0, yo(1)), (0, J['l-upper-leg'][1] - .02 * h)], True, (60, 60, 60, 150), 1.8); tr.net([(0, yo(1)), (0, J['l-upper-leg'][1] - .03 * h)], False, (60, 60, 60, 150), 1.8)
            if o['ong'] > 1.3:
                for sg in (1, -1): kn = J['l-knee' if sg > 0 else 'r-knee']; yy, xx = np.mgrid[0:tr.H, 0:tr.W // 2]; cx, cy = tr.p(kn[0], kn[1], True); a = np.exp(-(((xx - cx) / (.05 * tr.pm)) ** 2 + ((yy - cy) / (.055 * h / (tr.y1 - tr.y0) * tr.H)) ** 2)); K = np.ones((tr.H, tr.W)); K[:, :tr.W // 2] += a * .16; tr.nhan(K)
        for cx, ky, vw, vh, mau, sd in o.get('va', []): tr.va(cx * h / 1.2, yo(ky), vw, vh, mau, bool(sd), g.uniform(-.25, .25), g)
        ve_mep(tr, P, T, [q for q in R if o['co'] != 'mayo' or q is not r] if kieu == 'ao' else [q for q in R if q is not r]); 
        if o.get('xan'):
            for q in R:
                if q is r: continue
                pass
        lam_ban = o.get('ban', .30 if kieu == 'quan' else .10); tr.ban(yo(0), yo(.45 if kieu == 'quan' else .3), lam_ban, 5)
        if o.get('rach'):   # gấu tơi
            a = np.asarray(tr.a).astype(float); gg = np.random.default_rng(8)
            for q in R:
                if q is r and kieu == 'ao': continue
                if q is r: continue
                dA = ImageDraw.Draw(tr.a)
                for v in q[::1]:
                    for _ in range(2): x, y = P[v][0] + gg.normal() * .008, P[v][1]; sd = N[v][2] >= 0; ax, ay = tr.p(x, y, sd); l = gg.uniform(4, 26) * (1.7 if gg.random() < .12 else 1); w_ = gg.uniform(2, 6); dA.polygon([(ax - w_, ay + 30), (ax + w_, ay + 30), (ax + gg.normal() * 3, ay - l)], fill=0)
        co_a = np.asarray(tr.a).min() < 250; os.makedirs(GAME + '/nguoi', exist_ok=True); ft = f'{id}_{kieu}.webp'; im = tr.im.filter(ImageFilter.GaussianBlur(.5))
        if co_a: im = im.convert('RGBA'); im.putalpha(tr.a)
        im.save(f'{GAME}/nguoi/{ft}', quality=82, method=4); return tr, ft
    trA, fA = tranh('ao' + id, PA, TA, RA, WA, D['ao'], 'ao'); trQ, fQ = tranh('quan' + id, PQ, TQ, RQ, WQ, D['quan'], 'quan')
    P, T, w = mep_gap(PQ, TQ2, [r for r in RQ if r is not vong_co(PQ, RQ)], WQ); M.append(tach(mon('quan', f"vai:{D['quan']['vai']}:{D['quan']['mau']}:{fQ}", P, T, w), trQ)); P, T, w = mep_gap(PA, TA, RA if D['ao']['co'] != 'mayo' else [r for r in RA if r is not vong_co(PA, RA)][:0], WA); mA = f"vai:{D['ao']['vai']}:{D['ao']['mau']}:{fA}"; M.append(tach(mon('ao', mA, P, T, w), trA))
    nhanA = lambda P: bva.gan_dinh(P, WA); vn = trA.uv(np.zeros((1, 3)) + [[0, -9, 0]], np.array([True]))[0] * 0 + [-1, -1]
    rc = PA[vong_co(PA, RA)]
    for _ in range(12): rc = .5 * rc + .25 * (np.roll(rc, 1, 0) + np.roll(rc, -1, 0))
    mf = f"vai:{D['ao']['vai']}:{D['ao']['mau']}:"
    if D['ao']['co'] != 'mayo':
        for P, T, UV in co_ao(D['ao']['co'], bva, rc, D['ao']['co_rong'] * (h / 1.5) ** .5, None, .05 if D['ao']['co'] == 'sen' else .13, Tia((V, TB))): M.append(mon('co', mf, P, T, nhanA(P)))
    if D['ao']['khuy']:
        yc = rc[:, 1][np.argmax(rc[:, 2])]; y1 = PA[(np.abs(PA[:, 0]) < .03) & (bva.Nv[:, 2] > 0)][:, 1].min(); n = D['ao']['khuy']
        for y in np.linspace(yc - .035, y1 + .055, n):
            p, nn = bva.ban((.0, y, 1), (0, 0, -1))
            if p is None: continue
            nn = nn * np.sign(nn[2]); P, T = dia(p + nn * .0008, nn, .0056); M.append(mon('khuy', 'mau:' + D['ao']['khuy_mau'] + ':.35', P, T, nhanA(P)))
    if D.get('khan'):
        for P, T in khan(bva, rc, h): M.append(mon('khan', 'vai:khanDo:' + D['khan'] + ':', P, T, nhanA(P)))
    if D['ao'].get('xan') or D['quan'].get('xan'):   # vải xắn: vòng gấp dày
        for P0, R_, bv, mm, ok, Wx in ((PA, RA, bva, mf, D['ao'].get('xan'), nhanA), (PQ, RQ, bvq, f"vai:{D['quan']['vai']}:{D['quan']['mau']}:", D['quan'].get('xan'), lambda P: bvq.gan_dinh(P, WQ))):
            if not ok: continue
            for r in R_:
                q = P0[r]
                if r is vong_co(P0, R_) or np.abs(q[:, 0].mean()) < .03: continue
                c_ = q.mean(0); o_ = dv((q - c_) * [1, 0, 1]); pts = [(.000, .003), (.004, -.004), (.0065, .010), (.006, .026), (.002, .033)]; L = np.array([q + o_ * a + [0, b_, 0] for a, b_ in pts]); L = np.concatenate([L, L[:, :1]], 1); m, n = L.shape[:2]; T = np.array([t for i in range(m - 1) for j in range(n - 1) for t in ((i * n + j, i * n + j + 1, (i + 1) * n + j + 1), (i * n + j, (i + 1) * n + j + 1, (i + 1) * n + j))]); P = L.reshape(-1, 3) + np.random.default_rng(2).normal(size=(m * n, 3)) * .0004; N = phap(P, T); T = T[:, [0, 2, 1]] if ((P - c_) * N).sum() < 0 else T; M.append(mon('xan', mm, P, T, Wx(P)))
    # da: thân và đầu
    hd = lambda t: (he['dau'][t].mean(1) > .02) | (VP[t][:, :, 1].mean(1) > J['neck'][1] + .01 * h); k = hd(TB2) & (VP[TB2][:, :, 1].mean(1) > J['neck'][1] - .06 * h); mau = np.asarray(Image.open(f'{GAME}/assets/face/{mat_}_thuong.jpg').convert('RGB')).astype(float); cs = [mau[a:b_, c_:d_].reshape(-1, 3) for a, b_ in ((4, 60), (-60, -4)) for c_, d_ in ((4, 60), (-60, -4))]; skin = np.median(np.vstack(cs), 0)
    N0 = phap(VP[:B0], TB); Wd = G['W'][:B0]; rr = np.maximum(np.abs(Wd[:, 0]) / .36, np.abs(Wd[:, 1] + .06) / .46); fw = ss(1., .70, rr) * ss(.02, .38, N0[:, 2]) * (Wd[:, 2] > -.12)
    # trong miệng
    bvb = Tia((VP[:B0], TB)); C = np.ones((B0, 4)); C[:, 0] = fw; tr_ = np.zeros(B0); ym = -.278 + 0; pm = anh(mat_ + '_thuong'); lip = pm[13][1]
    for i in np.where((np.abs(Wd[:, 0]) < .20) & (np.abs(Wd[:, 1] - lip) < .17) & (Wd[:, 2] > -.9))[0]:
        p, n_ = bvb.ban(VP[i] + [0, 0, 1], (0, 0, -1)); dz = (p[2] - VP[i][2]) / G['k'] if p is not None else 0
        if dz > .006: tr_[i] = min(1, dz / .035)
    C[:, 1] = tr_
    HM = {k_: v[:B0] for k_, v in H.items()}; md = mon('dau', 'da', VP[:B0], TB2[k], W[:B0], np.stack([Wd[:, 0] + .5, .48 - Wd[:, 1]], 1), C.copy(), N0, HM); mt = mon('than', 'da', VP[:B0], TB2[~k], W[:B0], np.stack([Wd[:, 0] + .5, .48 - Wd[:, 1]], 1), C * [0, 0, 1, 1], N0); M += [gon(md), gon(mt)]
    # răng, lưỡi
    zl = Wd[(np.abs(Wd[:, 0]) < .02) & (np.abs(Wd[:, 1] - lip) < .012)][:, 2].max(); tx = lambda q: q * G['k'] + G['e']; jm = np.argmin(np.linalg.norm(Wd - [0, lip - .02, zl], axis=1))
    for ten, y0, y1, z, dich_ in (('tren', lip + .030, lip - .014, zl - .040, 0), ('duoi', lip - .016, lip - .050, zl - .052, 1)):
        P, T, UV = tam_luoi(20, 3, lambda u, v: tx(np.array([(u - .5) * .165, y0 + (y1 - y0) * v, z - 6.2 * ((u - .5) * .165) ** 2 + .004 * np.sin(v * 3)]))); UV[:, 1] = UV[:, 1] * .5 + (.5 if dich_ else 0); m = mon('rang_' + ten, 'rang', P, T, 'head', UV); m['N'][:] = [0, .1, 1]; m['M'] = {q: np.repeat(H[q][jm][None] * (.92 if q == 'O' else 0), len(P), 0) for q in 'ORWMB' if dich_ or q == 'O' and False} if dich_ else {}; M.append(m)
    P, T, UV = tam_luoi(10, 8, lambda u, v: tx(np.array([(u - .5) * .10 * (1 - .5 * v ** 3), lip - .040 + .014 * np.sin(v * 2.4) - .012 * (2 * u - 1) ** 2, zl - .14 + v * .085]))); m = mon('luoi', 'luoi', P, T, 'head', UV); m['M'] = {'O': np.repeat(H['O'][jm][None] * .8, len(P), 0)}; M.append(m)
    # tóc
    VT = VP.copy(); GT = dict(G); hd_ = Dau(VT, GT, vai if id in ('ti', 'him', 'nhai', 'ban', 'babi') else None, seed=ord(id[0]) + len(id)); tc = []
    if id in ('teo', 'suu', 'dan', 'co', 'dl', 'lam', 'truong', 'ba45'): hd_.yv = np.interp(np.degrees(TOC_AZ), [0, 35, 52, 58, 64, 71, 77, 84, 90, 112, 120, 150, 180], [.27, .25, .19, .10, -.015, -.075, -.085, .005, .035, .035, -.10, -.27, -.30]); hd_.min_ = .055   # tóc mai ngang, sát vành tai
    if id in ('him', 'nhai'): hd_.yv[:3] -= [.036, .030, .012]
    if id in ('ti', 'him', 'nhai'): tc = hd_.bim(day=.006 if id != 'nhai' else .004, mai=id == 'ti', L=dict(ti=.24, him=.27, nhai=.24)[id], rho=dict(ti=.0070, him=.0072, nhai=.0058)[id], no=None if id != 'ti' else 1)
    elif id in ('teo', 'suu', 'dan'): tc = hd_.cua(.021, .008, 120)
    elif id == 'co': tc = hd_.cua(.030, .018, 170, roi=.8, mai_dai=1.15)
    elif id == 'bi': tc = hd_.chom_dao()
    elif id == 'dl': tc = hd_.cua(.020, .009, 110)
    elif id in ('lam', 'truong'): tc = hd_.cua(.008, .009 if id == 'lam' else .005, 10)
    elif id == 'ba45': tc = hd_.cua(.034, .022, 180, roi=.7, mai_dai=1.2)
    elif id == 'ba': tc = hd_.keo_ve(hd_.huong((0, -.06, -.52)), .004, 9, 110) + mu_khan(hd_) + hd_.bui(hd_.huong((0, -.10, -.5)), .024, .6)
    elif id == 'dn': tc = hd_.keo_ve(hd_.huong((0, -.12, -.5)), .004, 9, 110) + hd_.bui(hd_.huong((0, -.12, -.5)), .025, .7)
    elif id == 'ban': tc = hd_.keo_ve(hd_.huong((0, -.16, -.48)), .006, 9, 170) + hd_.duoi_ngua(hd_.huong((0, -.17, -.48)), .27)
    elif id == 'lang': hd_.yv[:3] += [.07, .08, .05]; tc = hd_.keo_ve(hd_.huong((0, .0, -.55)), .0035, 9, 90, day_dac=.8) + hd_.bui(hd_.huong((0, .0, -.55)), .021, .7) + hd_.rau(.23, 64, .062, {'O': H['O'][:B0]})
    elif id == 'babi': hd_.yv[:3] += [.05, .06, .04]; tc = hd_.xoa(.15, 80) + hd_.rau(.21, 50, .066, {'O': H['O'][:B0]})
    import mu
    if id == 'lam': tc = mu.mu_vai(hd_, tc, GAME)
    if id == 'truong': tc = mu.mu_coi(hd_, tc, GAME)
    if id in ('him', 'dn'): hd_.bv_full = Tia((VT, tam_giac([F0[i] for i in G0['body'] if hd_.W[F0[i]][:, 1].min() > -.66 and np.abs(hd_.W[F0[i]][:, 0]).max() < .37 and hd_.W[F0[i]][:, 2].max() > -.62]))); tc += mu.quai_non(hd_, H['O'][:B0], {'him': '7d3350', 'dn': '8b7f6c'}[id], bam=(.105, .060) if id == 'him' else (.112, .066))
    # da đầu dưới tóc sẫm lại
    dm = next(m for m in M if m['ten'] == 'dau'); hh = hd_.cao_toc((dm['P'] - G['e']) / G['k']); tt_ = np.zeros(len(VP)); tt_[:] = hd_.tai; dd = 1 - np.minimum(1, [np.sqrt(((dm['P'][i] - VP[hd_.tai]) ** 2).sum(1).min()) < 1e-6 for i in range(len(dm['P']))]); dm['C'][:, 2] = 1 - ss(-.015, .06, hh) * dd * {'bi': .38}.get(id, .97)
    M += tc
    # bóng khe kẽ
    dac = [m for m in M if m['mat'] not in ('the', 'long', 'rang', 'luoi')]; che = Tia(*[(m['P'], m['T']) for m in dac]); 
    for m in dac:
        if m['mat'] == 'toc': continue
        ao_khe([m], che, 32 if m['ten'] != 'dau' else 40, .20 if m['ten'] != 'dau' else .10)
    for m in dac:
        if m['ten'] in ('co', 'khuy', 'khan'): m['C'][:, 3] = .35 + .65 * m['C'][:, 3]
    M += DP
    if day:
        for m in M: m['P'] = m['P'] + [0, day, 0]
        for q in X: X[q] = np.array(X[q]) + [0, day, 0]
        G['e'] = G['e'] + [0, day, 0]
    print('  lắp xong', round(time.time() - t0, 1)); xuat(id, M, X, h, skin, G, mat_, tc and hd_)
MOR = ['O', 'R', 'W', 'M', 'B', 'cuoi', 'so', 'buon']
def xuat(id, M, X, h, skin, G, mat_, hd):
    nh = {}
    for m in M:
        ma = m['mat'] if m['mat'] != 'da' else 'da:' + m['ten']
        if m['mat'] == 'the' and m['ten'].startswith('rau'): ma = 'the:rau'
        nh.setdefault(ma, []).append(m)
    buf = bytearray(); hdr = dict(id=id, h=h, mat=mat_, da='%02x%02x%02x' % tuple(int(round(v)) for v in skin), xuong={k: [round(float(v), 5) for v in X[k]] for k in XUONG}, dau=dict(k=round(float(G['k']), 6), e=[round(float(v), 5) for v in G['e']]), mon=[])
    hdr['mat_cau'] = {('L' if g == 'r' else 'R'): dict(c=[round(float(v), 5) for v in np.array(G['ball'][g][0]) * G['k'] + G['e']], r=round(float(G['ball'][g][1] * G['k']), 5), trong=round(float(G['ball'][g][2] * G['k']), 5), lech=[round(float(v * G['k']), 5) for v in G['ball'][g][3]]) for g in 'lr'}
    def ghi(a):
        while len(buf) % 4: buf.append(0)
        o = len(buf); buf.extend(a.tobytes()); return o
    tt = 0
    for ma, ds in nh.items():
        d = gop(ds) if len(ds) > 1 else ds[0]; P = d['P']; lo, hi = P.min(0), P.max(0); sc = np.maximum(hi - lo, 1e-6); n = len(P); w = d['W'].copy(); o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww /= ww.sum(1, keepdims=True); wi = np.round(ww * 255).astype(int); wi[:, 0] += 255 - wi.sum(1); uv = d['UV']; ul, us = uv.min(0), np.maximum(np.ptp(uv, 0), 1e-6); T = d['T']; ix = np.uint16 if n < 65536 else np.uint32; tt += len(T)
        e = dict(ma=ma, nv=n, nt=len(T), lo=[round(float(v), 5) for v in lo], sc=[round(float(v), 5) for v in sc], ul=[round(float(v), 5) for v in ul], us=[round(float(v), 5) for v in us], P=ghi(np.round((P - lo) / sc * 65535).astype(np.uint16)), N=ghi(np.pad(np.round(np.clip(dv(d['N']), -1, 1) * 127).astype(np.int8), ((0, 0), (0, 1)))), U=ghi(np.round((uv - ul) / us * 65535).astype(np.uint16)), C=ghi(np.round(np.clip(d['C'], 0, 1.275) / 1.275 * 255).astype(np.uint8)), J=ghi(o.astype(np.uint8)), W=ghi(wi.astype(np.uint8)), I=ghi(T.astype(ix)))
        mk = {k: v for k, v in d['M'].items() if np.abs(v).max() > 1e-6}
        if mk: e['M'] = {k: [ghi(np.pad(np.round(v / np.abs(v).max() * 127).astype(np.int8), ((0, 0), (0, 1)))), round(float(np.abs(v).max()), 6)] for k, v in mk.items()}
        hdr['mon'].append(e)
    j = json.dumps(hdr, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); os.makedirs(GAME + '/nguoi', exist_ok=True); open(f'{GAME}/nguoi/{id}.bin', 'wb').write(np.uint32(len(j)).tobytes() + j + bytes(buf)); print(f'  {id}: {tt} tam giác, {len(hdr["mon"])} nhóm, {(len(j) + len(buf)) // 1024} KB')
    import lapmieng; lapmieng.sua(f'{GAME}/nguoi/{id}.bin'); lapmieng.rang(f'{GAME}/nguoi/{id}.bin')
if __name__ == '__main__': lam(sys.argv[1])
