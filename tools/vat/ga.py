"""Gà mái, gà trống. python ga.py <thư mục ra>"""
from khoi import *
from scipy.spatial import cKDTree
ra = sys.argv[1]
def dung(ten, trong):
    V = Vat(.0045); k = 1.; q = 1.12 if trong else 1.
    V.xuong('than', (0, .20, 0)); V.xuong('co', (0, .245, .085), 'than'); V.xuong('dau', (0, .335, .13), 'co'); V.xuong('duoi', (0, .245, -.13), 'than')
    for s, g in (('p', 1), ('t', -1)): V.xuong('canh_' + s, (.055 * g, .245, .045), 'than'); V.xuong('dui_' + s, (.04 * g, .165, .0), 'than'); V.xuong('cang_' + s, (.042 * g, .10, .004), 'dui_' + s)
    V.them(tr((0, .205, -.01), (.070, .076, .122), (12, 0, 0)), 'than').them(tr((0, .20, .068), (.060, .066, .066)), 'than', .04).them(tr((0, .238, -.115), (.040, .040, .062), (24, 0, 0)), 'duoi', .04)
    V.them(oc((0, .235, .085), (0, .333, .134), .050 if trong else .044, .025), 'co', .035).them(tr((0, .352, .148), (.0195, .021, .026)), 'dau', .012)
    V.hai(tr((.064, .218, -.028), (.017, .048, .104), (14, 4, 0)), 'canh', .006).hai(oc((.040, .165, .006), (.042, .112, .008), .037, .014), 'dui', .02)
    P, T = V.luoi(5200 if trong else 4600); N = V.grad(P, .002); W = V.trong_so(P, .010); TX = list(V.X); phan = np.zeros(len(P)); L = dict(P=P, T=T, N=N, W=W, f=phan, U=np.zeros((len(P), 2)))
    def gan(p, t, x, loai, uv=None, n=None): w = np.zeros((len(p), len(TX))); w[:, TX.index(x)] = 1; L.update(T=np.vstack([L['T'], t + len(L['P'])]), P=np.vstack([L['P'], p]), N=np.vstack([L['N'], phap(p, t) if n is None else n]), W=np.vstack([L['W'], w]), f=np.concatenate([L['f'], np.full(len(p), loai)]), U=np.vstack([L['U'], uv if uv is not None else np.zeros((len(p), 2))]))
    def ongg(Q, R, m, n, x, loai):
        D = duong(Q, m); p, t = ong(D, np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(R)), R), n); a = p[t[:, 0]]; ct = D[np.argmin(np.linalg.norm(a[:, None] - D[None], axis=2), 1)]; t = t if (np.cross(p[t[:, 1]] - a, p[t[:, 2]] - a) * (a - ct)).sum() > 0 else t[:, ::-1]; gan(p, t, x, loai)
    def long(Q, rong, x, loai, ng, cong=.25, m=9):   # một chiếc lông: dải cong hai mặt
        D = duong(Q, m); t = dv(np.gradient(D, axis=0)); e = dv(np.cross(t, ng)); u = np.linspace(0, 1, m); r = rong * np.sin(np.pi * np.clip(u * .80 + .16, 0, 1)) ** .65; up = dv(np.cross(e, t)); p = np.concatenate([[D[i] + e[i] * r[i] * s - up[i] * abs(s) * r[i] * cong for s in (-1, 0, 1)] for i in range(m)]); uv = np.array([[s, v] for v in u for s in (-1, 0, 1)]); tt = np.array([z for i in range(m - 1) for j in (0, 1) for z in ((i * 3 + j, i * 3 + j + 1, i * 3 + j + 3), (i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3))]); n = phap(p, tt); gan(p, tt, x, loai, uv, n); gan(p - n * .0008, tt[:, ::-1], x, loai, uv, -n)
    ongg([(0, .354, .166), (0, .351, .182), (0, .342, .194)], [.0085, .0062, .0012], 8, 8, 'dau', 2)
    mh = 1.45 if trong else .8
    d = np.linspace(0, 1, 15); g = np.array([[(0, .366 + .004 * np.sin(np.pi * u), .172 - .052 * u), (0, .366 + (.013 + .010 * abs(np.sin(u * np.pi * 4.5)) + .006 * u) * mh, .176 - .060 * u - .006 * mh * u)] for u in d]); p = np.concatenate([g[:, 0], g[:, 1]]); t = np.array([z for i in range(14) for z in ((i, i + 1, i + 15), (i + 1, i + 16, i + 15))]); xx = A(.0022, 0, 0); q1 = p + xx * np.r_[np.full(15, 1.6), np.full(15, .5)][:, None]; q2 = p - xx * np.r_[np.full(15, 1.6), np.full(15, .5)][:, None]; n1 = phap(q1, t); s = np.sign(n1[:, 0].mean()); gan(q1, t if s > 0 else t[:, ::-1], 'dau', 3); gan(q2, t[:, ::-1] if s > 0 else t, 'dau', 3)
    for sg in (1, -1):
        ongg([(.006 * sg, .338, .168), (.008 * sg, .330 - .006 * mh, .168), (.007 * sg, .327 - .014 * mh, .165)], [.004, .0062 * (.7 + .3 * mh), .002], 6, 7, 'dau', 3); ongg([(.0175 * sg, .357, .156), (.0215 * sg, .357, .1562)], [.0052, .0030], 3, 10, 'dau', 4); s = 'p' if sg > 0 else 't'
        ongg([(.042 * sg, .118, .008), (.042 * sg, .07, .002), (.042 * sg, .018, .004)], [.0085, .0062, .0066], 8, 8, 'cang_' + s, 5)
        for a in (-.55, 0, .55, 3.14): l = .048 if a == 0 else .040 if a < 3 else .022; ongg([(.042 * sg, .014, .004), (.042 * sg + np.sin(a) * l * .5, .010, .004 + np.cos(a) * l * .5), (.042 * sg + np.sin(a) * l, .005, .004 + np.cos(a) * l)], [.0062, .0046, .0014], 6, 6, 'cang_' + s, 5)
        if trong: ongg([(.040 * sg, .045, -.002), (.036 * sg, .046, -.020)], [.004, .0008], 4, 6, 'cang_' + s, 5)
        for i in range(7): z0 = -.045 - .013 * i; long([(.073 * sg - .004 * i * sg, .226 - .008 * i + .012, z0 + .03), (.071 * sg - .004 * i * sg, .214 - .006 * i + .012, z0 - .03), (.052 * sg - .003 * i * sg, .208 - .002 * i + .010, z0 - .085)], .0115, 'canh_' + s, 6, A(sg, .25, 0))   # lông cánh
    r = np.random.default_rng(5)
    if trong:
        for i in range(15): u = i / 14 * 2 - 1; l = .155 + .10 * (1 - abs(u)) + .02 * r.random(); long([(.012 * u, .255, -.150), (.030 * u, .30 + .11 * (1 - abs(u) * .4) * l / .22, -.195 - .02 * r.random()), (.060 * u, .315 + .10 * (1 - .8 * abs(u)) * l / .22, -.195 - l * .55), (.075 * u, .235 + .05 * (1 - abs(u)), -.20 - l * .92)], .0145, 'duoi', 7, A(u * 1.6, .4, -.25), .3, 13)
    else:
        for i in range(13): u = i / 12 * 2 - 1; long([(.012 * u, .250, -.145), (.026 * u, .283 - .012 * u * u, -.180), (.044 * u, .318 - .030 * u * u, -.222 + .008 * abs(u))], .0155, 'duoi', 7, A(u * 1.2, .55, -.4), .2, 7)
    for i in range(70 if trong else 54):   # lông cổ / lông lưng rủ
        a = (r.random() * 2 - 1) * 2.4; y = .25 + .05 * r.random(); rr = .040 + (.30 - y) * .28; c = A(0, y, .10 + (y - .25) * .45); o_ = A(np.sin(a), 0, np.cos(a) * .9 - .15); l = .050 if trong else .034; long([c + o_ * rr * .92 + A(0, .012, 0), c + o_ * (rr + .008) - A(0, l * .5, .008), c + o_ * (rr + .012) - A(0, l, .018)], .0062, 'co' if y > .272 else 'than', 8, o_, .15, 5)
    P, T, N, W, f, U = (L[k_] for k_ in 'PTNWfU'); T = T.astype(int); bv = bvhtree.BVHTree.FromPolygons(P.tolist(), T.tolist()); O = ao(P, N, bv, 40, .06, .75, False); O[(f == 4)] = 1; O = np.maximum(O, np.where(f >= 6, .55, .2)); UV = trai(P, T, .004); cay = cKDTree(P)
    def vay(p):   # ô lông vảy cá trên thân
        s = -p[:, 2] + .25 * (.2 - p[:, 1]); a = np.arctan2(p[:, 0], p[:, 1] - .19) * .075; c = .0165; r_ = s / c; i = np.floor(r_); b = a / c * 1.15 + .5 * (i % 2); fx = b - np.floor(b) - .5; fy = r_ - i; d = np.hypot(fx * 1.05, (fy - .12) * .95); return np.clip(d * 1.75, 0, 1), fx, fy, on(np.stack([i * 1.7, np.floor(b) * 2.3, 0 * i], 1), 1., 1, 4)
    dd = (lambda *c: A(*c))
    def mau(p, n):
        i_ = cay.query(p)[1]; g = f[i_]; uv = U[i_]; e, fx, fy, rd = vay(p); h = on(p, 420, 2, 2)[:, None]; e = e[:, None]; rd = rd[:, None]
        if trong: bd = muot(-.012, .012, p[:, 1] - .205 + .02 * (rd[:, 0] - .5) + .10 * np.clip(p[:, 2], -.05, .05))[:, None]; C = dd(.052, .036, .028) * (1 - bd) + dd(.40, .125, .028) * bd; C = C * (1 - muot(.21, .27, p[:, 1])[:, None]) + dd(.50, .165, .030) * muot(.21, .27, p[:, 1])[:, None]
        else: C = dd(.36, .185, .070) * (.75 + .5 * rd); C = C * (1 - .55 * muot(.17, .235, p[:, 1])[:, None]) + dd(.17, .078, .030) * .55 * muot(.17, .235, p[:, 1])[:, None]
        C = C * (1.12 - .55 * e ** 3) * (.75 + .5 * h) * (1 + .25 * np.exp(-(fx[:, None] / .06) ** 2)); hd = muot(.30, .325, p[:, 1])[:, None]; C = C * (1 - hd) + (dd(.42, .14, .035) if trong else dd(.32, .155, .055)) * (.7 + .6 * h) * hd; mt = np.exp(-((np.abs(p[:, 0]) - .017) / .009) ** 2 - ((p[:, 1] - .353) / .012) ** 2 - ((p[:, 2] - .162) / .013) ** 2)[:, None]; mt = np.clip(mt * 1.5, 0, 1); C = C * (1 - mt) + dd(.45, .075, .045) * mt
        so = np.exp(-(uv[:, [0]] / .10) ** 2); L6 = (dd(.20, .055, .018) if trong else dd(.24, .105, .038)); L7 = (dd(.016, .040, .030) if trong else dd(.060, .040, .028)); L8 = dd(.60, .215, .035) if trong else dd(.40, .20, .065); vn = (.75 + .5 * on(p, 700, 1, 6)[:, None]) * (1 + .5 * so) * (1.1 - .35 * np.abs(uv[:, [0]]))
        for m_, c_ in ((2, dd(.38, .235, .080)), (3, dd(.50, .030, .022) * (.8 + .4 * h)), (4, dd(.030, .014, .006)), (5, dd(.42, .285, .095) * (.55 + .6 * np.abs(np.sin(p[:, [1]] * 900)) ** .5)), (6, L6 * vn), (7, L7 * vn), (8, L8 * vn)): C = np.where((g == m_)[:, None], c_, C)
        d4 = np.linalg.norm(p - np.where(p[:, [0]] > 0, A(.0215, .357, .1562), A(-.0215, .357, .1562)), axis=1)[:, None]; C = np.where((g == 4)[:, None] & (d4 > .0032) , dd(.46, .20, .035), C); return C ** (1 / 2.2)
    def cao(p): i_ = cay.query(p)[1]; g = f[i_]; e, fx, fy, rd = vay(p); uv = U[i_]; return np.where(g == 0, .0011 * (1 - e ** 2) * (p[:, 1] < .32) + .00025 * np.sin(fx * 40 + fy * 25) * (p[:, 1] < .32), np.where(g >= 6, .0004 * np.exp(-(uv[:, 0] / .12) ** 2) + .00012 * on(p, 900, 1), .0003 * on(p, 500, 1)))
    P0 = P * q; V.X = {a: (b[0] * q, b[1]) for a, b in V.X.items()}; nuong(ten, P, T, N, UV, O, mau, cao, 1024, ra); xuat(ten, V, P0, T, N, UV, W, ra)
for a in sys.argv[2:] or ['ga', 'ga_trong']: dung(a, a == 'ga_trong')
