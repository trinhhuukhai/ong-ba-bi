"""Con trâu. python trau.py <thư mục ra>"""
from khoi import *
ra = sys.argv[1]; V = Vat(.022)
V.xuong('than', (0, 1.0, -.1)); V.xuong('co', (0, 1.06, .72), 'than'); V.xuong('dau', (0, 1.16, 1.20), 'co'); V.xuong('duoi1', (0, 1.17, -1.0), 'than'); V.xuong('duoi2', (0, .84, -1.10), 'duoi1')
for s, k in (('p', 1), ('t', -1)): V.xuong('vai_' + s, (.2 * k, .92, .52), 'than'); V.xuong('goi_' + s, (.2 * k, .47, .52), 'vai_' + s); V.xuong('co_' + s, (.2 * k, .15, .50), 'goi_' + s); V.xuong('dui_' + s, (.2 * k, .92, -.66), 'than'); V.xuong('nhuong_' + s, (.2 * k, .54, -.86), 'dui_' + s); V.xuong('mong_' + s, (.2 * k, .15, -.80), 'nhuong_' + s); V.xuong('tai_' + s, (.13 * k, 1.17, 1.20), 'dau')
V.them(tr((0, .90, .40), (.325, .43, .44)), 'than').them(tr((0, .84, -.08), (.41, .42, .60)), 'than', .12).them(tr((0, .98, -.62), (.31, .32, .42)), 'than', .12).them(oc((0, 1.22, .50), (0, 1.17, -.25), .10, .09), 'than', .16).them(oc((0, 1.19, -.25), (0, 1.15, -.86), .09, .10), 'than', .14)
V.giua(tr((.19, 1.13, -.50), (.10, .10, .12)), 'than', .12).giua(tr((.11, 1.04, -.96), (.08, .10, .08)), 'than', .10).them(tr((0, .56, -.02), (.24, .16, .50)), 'than', .10)
V.hai(tr((.225, .93, .52), (.13, .34, .20), (8, 0, 0)), 'vai', .08).hai(oc((.215, .74, .54), (.205, .49, .52), .115, .072), 'vai', .06).hai(tr((.205, .47, .53), (.072, .08, .075)), 'goi', .04).hai(oc((.205, .45, .52), (.20, .19, .50), .062, .046), 'goi', .03).hai(tr((.20, .155, .50), (.056, .05, .064)), 'co', .03).hai(oc((.20, .13, .51), (.20, .06, .53), .050, .066), 'co', .02).hai(tr((.20, .030, .535), (.078, .052, .092)), 'co', .012)
V.hai(tr((.20, .88, -.68), (.145, .34, .25), (-10, 0, 0)), 'dui', .09).hai(oc((.205, .74, -.70), (.20, .56, -.83), .135, .082), 'dui', .07).hai(oc((.20, .56, -.86), (.20, .50, -.845), .064, .064), 'nhuong', .05).hai(oc((.20, .52, -.85), (.20, .19, -.80), .060, .046), 'nhuong', .03).hai(tr((.20, .155, -.80), (.056, .05, .064)), 'mong', .03).hai(oc((.20, .13, -.79), (.20, .06, -.77), .050, .064), 'mong', .02).hai(tr((.20, .030, -.765), (.076, .052, .090)), 'mong', .012)
V.them(oc((0, 1.00, .66), (0, 1.10, 1.14), .27, .165), 'co', .13).them(oc((0, .80, .74), (0, .96, 1.12), .13, .09), 'co', .12).them(oc((0, 1.20, .66), (0, 1.22, 1.10), .10, .09), 'co', .12)
V.them(tr((0, 1.17, 1.24), (.145, .13, .15)), 'dau', .08).them(oc((0, 1.13, 1.27), (0, .925, 1.555), .125, .086), 'dau', .05).them(tr((0, 1.13, 1.38), (.135, .06, .10), (40, 0, 0)), 'dau', .05).them(tr((0, .893, 1.60), (.098, .072, .085), (30, 0, 0)), 'dau', .04).them(oc((0, 1.00, 1.24), (0, .84, 1.50), .085, .058), 'dau', .05).giua(tr((.115, 1.115, 1.36), (.045, .042, .055)), 'dau', .03).giua(tr((.095, 1.03, 1.30), (.05, .085, .10)), 'dau', .05).giua(tr((.095, 1.235, 1.18), (.075, .06, .065)), 'dau', .04)
V.bot += [(tr((.048, .915, 1.672), (.020, .015, .03), (0, 20, 0)), .012), (doi(tr((.048, .915, 1.672), (.020, .015, .03), (0, 20, 0))), .012), (tr((0, .845, 1.60), (.11, .0045, .09), (32, 0, 0)), .012), (tr((.142, 1.108, 1.385), (.022, .016, .026)), .012), (doi(tr((.142, 1.108, 1.385), (.022, .016, .026))), .012)]
P, T = V.luoi(11500); N = V.grad(P, .006); W = V.trong_so(P, .035); TX = list(V.X); phan = np.zeros(len(P)); print('thân', len(P), len(T))
def gan(p, t, x, loai, tu=None):   # nối thêm mảnh rời
    global P, T, N, W, phan
    w = np.zeros((len(p), len(TX)));
    if isinstance(x, str): w[:, TX.index(x)] = 1
    else: w = x
    a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]; n = phap(p, t); T = np.vstack([T, t + len(P)]); P = np.vstack([P, p]); N = np.vstack([N, n]); W = np.vstack([W, w]); phan = np.concatenate([phan, np.full(len(p), loai)])
for s, k in (('p', 1), ('t', -1)):
    D = duong([(.08 * k, 1.235, 1.20), (.24 * k, 1.27, 1.13), (.45 * k, 1.33, .95), (.57 * k, 1.42, .68), (.50 * k, 1.50, .42), (.36 * k, 1.53, .28)], 30); R = np.interp(np.linspace(0, 1, 30), [0, .12, .5, .85, 1], [.066, .062, .048, .024, .005]); p, t = ong(D, R, 12, lambda a, u: (1 + .16 * np.cos(3 * a + .6)) * (1 + .035 * np.sin(u * 95) * (1 - u))); 
    if k < 0: t = t
    a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]; ct = D[np.argmin(np.linalg.norm(a[:, None] - D[None], axis=2), 1)]; t = t if (np.cross(b - a, c - a) * (a - ct)).sum() > 0 else t[:, ::-1]; gan(p, t, 'dau', 1)
    # tai: lá cuộn
    m, q = 12, 9; g = []
    for i in range(m):
        u = i / (m - 1); r = .078 * np.sin(np.pi * min(1, u * .86 + .14)) ** .7 * (1 - .5 * u ** 3); c0 = A(.125 + .30 * u, 1.175 - .045 * u - .05 * u * u, 1.165 - .05 * u)
        for j in range(q): v = j / (q - 1) * 2 - 1; g.append(c0 + A(.0, v * r * .96, -abs(v) ** 1.6 * r * -.62 * (1 - .4 * u)) + A(0, 0, -.02))
    g = np.array(g) * A(k, 1, 1); t = np.array([x for i in range(m - 1) for j in range(q - 1) for x in ((i * q + j, i * q + j + 1, (i + 1) * q + j), (i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j))]); n = phap(g, t); g2 = g - n * .007; t2 = t[:, ::-1] + len(g); vien = [*range(q), *[i * q + q - 1 for i in range(1, m)], *[(m - 1) * q + j for j in range(q - 2, -1, -1)], *[i * q for i in range(m - 2, 0, -1)]]; L = len(g); t3 = np.array([x for i in range(len(vien)) for a_, b_ in [(vien[i], vien[(i + 1) % len(vien)])] for x in ((a_, a_ + L, b_), (b_, a_ + L, b_ + L))]); gan(np.vstack([g, g2]), np.vstack([t, t2, t3]), 'tai_' + s, 2)
    # mắt
    c = A(.138 * k, 1.108, 1.383); th, ph = np.meshgrid(np.linspace(0, np.pi, 9), np.linspace(0, 2 * np.pi, 13)[:-1], indexing='ij'); p = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3) * .0225 + c; t = np.array([x for i in range(8) for j in range(12) for x in ((i * 12 + j, i * 12 + (j + 1) % 12, (i + 1) * 12 + j), (i * 12 + (j + 1) % 12, (i + 1) * 12 + (j + 1) % 12, (i + 1) * 12 + j))]); gan(p, t, 'dau', 3)
D = duong([(0, 1.16, -.99), (0, 1.05, -1.075), (0, .84, -1.10), (0, .62, -1.09), (0, .50, -1.085)], 16); p, t = ong(D, np.interp(np.linspace(0, 1, 16), [0, .2, .8, 1], [.045, .032, .017, .014]), 8); a = p[t[:, 0]]; ct = D[np.argmin(np.linalg.norm(a[:, None] - D[None], axis=2), 1)]; t = t if (np.cross(p[t[:, 1]] - a, p[t[:, 2]] - a) * (a - ct)).sum() > 0 else t[:, ::-1]; w = np.zeros((len(p), len(TX))); u = np.clip((1.02 - p[:, 1]) / .36, 0, 1); w[:, TX.index('duoi1')] = 1 - u; w[:, TX.index('duoi2')] = u; gan(p, t, w, 4)
r = np.random.default_rng(3)
for i in range(26):   # túm lông đuôi
    a = r.random() * 6.28; o_ = A(np.cos(a), 0, np.sin(a)); L = .15 + .10 * r.random(); y0 = .60 - .11 * r.random(); D = [A(0, y0, -1.088) + o_ * .012, A(0, y0 - L * .5, -1.088) + o_ * .034, A(0, y0 - L, -1.088) + o_ * .02]; e = np.cross(o_, [0, 1, 0]) * .009; p = np.array([q + e * s * m_ for q, m_ in zip(D, (1, 1, .15)) for s in (-1, 1)]); t = np.array([(0, 1, 2), (1, 3, 2), (2, 3, 4), (3, 5, 4)]); gan(np.vstack([p, p + o_ * .001]), np.vstack([t, t[:, ::-1] + 6]), 'duoi2', 5)
bv = bvhtree.BVHTree.FromPolygons(P.tolist(), T.tolist()); O = ao(P, N, bv); O[phan == 3] = 1
UV = trai(P, T); KP = {}
from scipy.spatial import cKDTree; cay = cKDTree(P)
def mau(p, n):
    f = phan[cay.query(p)[1]]; g = on(p, 3, 3)[:, None]; h = on(p * A(1, .35, 1), 60, 2, 3)[:, None]; C = A(.150, .132, .118) * (.72 + .55 * g) * (.80 + .42 * h)
    bung = muot(.75, .5, p[:, 1]) * muot(.15, -.5, n[:, 1]); C = C * (1 - .35 * bung[:, None]) + A(.27, .215, .18) * .35 * bung[:, None]
    chan = muot(.50, .36, p[:, 1]) * muot(.10, .16, p[:, 1]); C = C * (1 - .55 * chan[:, None]) + A(.36, .325, .28) * (.7 + .5 * h) * .55 * chan[:, None]                    # vớ chân sáng
    kh = np.exp(-(((p[:, 1] - .84) - .25 * (p[:, 2] - .80)) / .035) ** 2) * muot(.70, .82, p[:, 2]) * muot(1.14, 1.05, p[:, 2]) * muot(.10, -.35, n[:, 1]); C = C * (1 - .7 * kh[:, None]) + A(.42, .37, .32) * .7 * kh[:, None]   # khoang cổ
    mm = muot(1.60, 1.66, p[:, 2] - (p[:, 1] - .9) * .4) * (p[:, 1] < 1.05); C = C * (1 - .75 * mm[:, None]) + A(.060, .054, .052) * .75 * mm[:, None]; vm = np.exp(-((p[:, 2] - (p[:, 1] - .9) * .4 - 1.565) / .028) ** 2) * (p[:, 1] < 1.0); C = C * (1 - .4 * vm[:, None]) + A(.36, .32, .28) * .4 * vm[:, None]
    b = muot(.52, .70, on(p, 5, 4, 9) + .30 * muot(.55, .05, p[:, 1]) + .10 * muot(.0, .4, np.abs(n[:, 0])))[:, None] * (p[:, 1] < 1.15)[:, None]; C = C * (1 - .62 * b) + A(.40, .315, .225) * (.75 + .5 * on(p, 34, 2, 5)[:, None]) * .62 * b   # bùn khô
    mo = muot(.062, .045, p[:, 1])[:, None] * (f == 0)[:, None]; C = C * (1 - mo) + A(.085, .075, .066) * (.7 + .6 * h) * mo
    s = (f == 1)[:, None]; rg = (.72 + .5 * on(p * A(1, 1, 1), 26, 3, 2))[:, None]; C = np.where(s, A(.215, .188, .155) * rg * (.6 + .8 * muot(.62, .25, np.abs(p[:, [0]]))), C)
    ti = (f == 2)[:, None]; C = np.where(ti, np.where((n[:, 2] > .1)[:, None], A(.30, .215, .18), A(.15, .132, .118)) * (.75 + .5 * h), C); C = np.where((f == 3)[:, None], A(.028, .018, .012), C); C = np.where((f == 5)[:, None], A(.045, .038, .034), C)
    hm = ((np.abs(p[:, 0]) > .02) & (np.abs(p[:, 0]) < .075) & (p[:, 1] > .895) & (p[:, 1] < .94) & (p[:, 2] > 1.655))[:, None] & (n[:, [2]] < .2); C = np.where(hm, C * .35, C); return C ** (1 / 2.2) * .94
def cao(p):
    f = phan[cay.query(p)[1]]; q = p * A(1, 1, 1.0); w = np.abs(on(q * A(1, 1.6, .7), 15, 2, 4) - .5) * 2; nh = np.abs(on(q, 46, 2, 6) - .5) * 2; lo = on(p * A(1, .25, 1), 190, 1, 2); co_ = np.exp(-((p[:, 2] - .92) / .20) ** 2); gap = co_ * np.abs(np.sin((p[:, 2] * 1.1 + p[:, 1] * .35 + .02 * on(p, 8, 2, 8)) * 62)) ** .6 * .0045
    return np.where(f == 0, -.0060 * (1 - w) ** 4 - .0022 * (1 - nh) ** 3 + .0010 * lo - gap * .8, np.where(f == 1, .0018 * on(p, 60, 2), .0005 * lo))
C, nn = nuong('trau', P, T, N, UV, O, mau, cao, 2048, ra)
xuat('trau', V, P, T, N, UV, W, ra)
