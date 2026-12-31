"""Nắn đầu 3D cho khớp ảnh mặt Codex vẽ, tạo các hình môi, mí mắt và nét mặt."""
import json, os
import numpy as np
from coso import *
O = os.path.dirname(os.path.abspath(__file__)) + '/'
MD = json.load(open(O + 'moc_dau.json')); MA = json.load(open(O + 'moc_anh.json')); MG = json.load(open(O + 'moc_dang.json'))
P2 = (33, [246, 161, 160, 159, 158, 157, 173], 133, [7, 163, 144, 145, 153, 154, 155]); T2 = (263, [466, 388, 387, 386, 385, 384, 398], 362, [249, 390, 373, 374, 380, 381, 382])   # mắt bên phải, bên trái người
QUANH = {33, 246, 161, 160, 159, 158, 157, 173, 133, 7, 163, 144, 145, 153, 154, 155, 130, 247, 30, 29, 27, 28, 56, 190, 243, 112, 26, 22, 23, 24, 110, 25, 226, 31, 228, 229, 230, 231, 232, 233, 244, 189, 221, 222, 223, 224, 225, 113}
QUANH |= {263, 466, 388, 387, 386, 385, 384, 398, 362, 249, 390, 373, 374, 380, 381, 382, 359, 467, 260, 259, 257, 258, 286, 414, 463, 341, 256, 252, 253, 254, 339, 255, 446, 261, 448, 449, 450, 451, 452, 453, 464, 413, 441, 442, 443, 444, 445, 342}
VIEN = {10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 8, 9, 151, 108, 337, 69, 299, 104, 333, 68, 298, 71, 301, 139, 368, 34, 264, 227, 447, 137, 366, 177, 401, 215, 435, 156, 383, 143, 372, 116, 345}
HAM = {152, 148, 377, 176, 400, 149, 378, 150, 379, 136, 365, 172, 397}
TRONG_MOI = {78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 95, 88, 178, 87, 14, 317, 402, 318, 324}
MOI_TREN = [61, 78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 291]; MOI_DUOI = [61, 78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 291]

class TPS:
    def __init__(s, A, D, lam=2e-4):
        n = len(A); r = np.linalg.norm(A[:, None] - A[None], axis=2); K = np.where(r > 0, r * r * np.log(r + 1e-12), 0); lam = np.broadcast_to(lam, n)
        M = np.zeros((n + 3, n + 3)); M[:n, :n] = K + np.diag(lam); M[:n, n] = 1; M[:n, n + 1:] = A; M[n, :n] = 1; M[n + 1:, :n] = A.T; s.c = np.linalg.solve(M, np.vstack([D, np.zeros((3, D.shape[1]))])); s.A = A
    def __call__(s, X):
        r = np.linalg.norm(X[:, None] - s.A[None], axis=2); return np.where(r > 0, r * r * np.log(r + 1e-12), 0) @ s.c[:-3] + s.c[-3] + X @ s.c[-2:]
def anh(ten):   # mốc ảnh -> khung đầu (gốc giữa hai mắt, hai mắt cách .24)
    P = np.array(MA[ten]); return np.stack([P[:, 0] - .5, .48 - P[:, 1]], 1)
def tren_duong(P, ids, t):   # điểm ở tỉ lệ ngang t trên đường gấp khúc
    q = P[ids]; x = (q[:, 0] - q[0, 0]) / (q[-1, 0] - q[0, 0]); x = np.maximum.accumulate(x) + np.arange(len(x)) * 1e-7; return np.stack([np.interp(t, x, q[:, 0]), np.interp(t, x, q[:, 1])], 1)

def khop_rong(N, P, id):   # bề ngang mặt theo bảng dáng
    D = MG.get(id)
    if not D: return N
    B = N[:13380]; ys, ks = [], []
    for n, l in (('td', 127), ('ma', 234), ('ham', 132), ('ham2', 172)):
        y = P[l][1]; q = B[(abs(B[:, 1] - y) < .02) & (B[:, 2] > -.12)]; ys.append(y); ks.append(np.clip(D[n] * .24 / (q[:, 0].max() - q[:, 0].min()), .88, 1.1))
    o = np.argsort(ys); k = np.interp(N[:, 1], np.array(ys)[o], np.array(ks)[o]); ax = abs(N[:, 0]); w = np.clip((ax - .10) / .14, 0, 1); w = w * w * (3 - 2 * w) * np.clip((N[:, 1] + .62) / .2, 0, 1); N[:, 0] *= 1 + (k - 1) * w; return N
def phong_dau(V, id):   # cỡ đầu so với người theo bảng dáng
    D = MG.get(id)
    if not D or id in ('him', 'dn', 'babi', 'truong', 'lam'): return V
    h = V[:13380, 1].max() - V[:13380, 1].min(); r = tam_khop(V, 'l-eye')[0] * 2 / h; k = float(np.clip((D['mat_cao'] / r) ** .75, .98, 1.1)); c = tam_khop(V, 'head').astype(float); w = np.clip(he_so()['dau'], 0, 1)[:, None]; hp = np.zeros(len(V)); y = V[:, 1]; w = np.maximum(w, (y > c[1]).astype(float)[:, None]); return V + (V - c) * (k - 1) * w
def nan_dau(V, ten, id=None):
    """V: 19158 đỉnh (mét). ten: tên trong ảnh. Trả V mới và gói dữ liệu mặt."""
    e = (tam_khop(V, 'l-eye') + tam_khop(V, 'r-eye')) / 2; d = tam_khop(V, 'l-eye')[0] * 2; k = d / .24; W = (V - e) / k; P = anh(ten + '_thuong'); A, D, lam = [], [], []
    def them(a, b, l): A.append(a); D.append(b - a); lam.append(l)
    for i, m in MD['moc'].items():
        i = int(i)
        if i in QUANH or i in VIEN or i in TRONG_MOI: continue
        a = sum(W[m[j]][:2] * m[3 + j] for j in range(3)); them(a, P[i], 4e-3 if i in HAM else 6e-4)
    ball = {}
    for g, ds in (('r', P2), ('l', T2)):
        ids = MD['mat_' + g]; Q = W[ids]; xo, xi = (Q[:, 0].min(), Q[:, 0].max()) if g == 'r' else (Q[:, 0].max(), Q[:, 0].min()); yo = Q[np.argmin(abs(Q[:, 0] - xo)), 1]; yi = Q[np.argmin(abs(Q[:, 0] - xi)), 1]; t = np.clip((Q[:, 0] - xo) / (xi - xo), 0, 1); up = Q[:, 1] > yo + (yi - yo) * t
        U = tren_duong(P, [ds[0]] + ds[1] + [ds[2]], t); L = tren_duong(P, [ds[0]] + ds[3] + [ds[2]], t)
        for q, u, l, b in zip(Q, U, L, up): them(q[:2], u if b else l, 2e-5)
        E = W[sorted({v for j in G0[f'helper-{g}-eye'] for v in F0[j]})]; c = E.mean(0); ball[g] = (c, float(np.median(np.linalg.norm(E - c, axis=1))))
    M = MD['moi']; xs = np.array([[sum(W[m[j]][q] * m[3 + j] for j in range(3)) for q in (0, 1)] for r in M for m in r]).reshape(len(M), 2, 2); x0, x1 = xs[0, 0, 0], xs[-1, 0, 0]
    for r in xs:
        t = np.clip((r[0, 0] - x0) / (x1 - x0), 0, 1); u = tren_duong(P, MOI_TREN, [t])[0]; l = tren_duong(P, MOI_DUOI, [t])[0]; m = (u + l) / 2; them(r[0], m + [0, .0022], 3e-5); them(r[1], m - [0, .0022], 3e-5)
    for a in np.linspace(0, 2 * np.pi, 36, endpoint=False):   # neo quanh đầu
        q = np.array([.36 * np.cos(a), -.02 + .52 * np.sin(a)]); them(q, q, 1e-3)
    for q in ((0, .22), (-.12, .21), (.12, .21), (-.21, .16), (.21, .16), (-.27, .02), (.27, .02)): them(np.array(q), np.array(q), 2e-3)
    f = TPS(np.array(A), np.array(D), np.array(lam) * .05)
    X = W[:, :2]; o = f(X); far = np.clip(1.25 - np.linalg.norm(X / [.36, .52], axis=1), 0, .25) * 4; zt = W[:, 2]; wz = np.clip((zt + .22) / .14, 0, 1); wn = np.clip((W[:, 1] + .56) / .14, 0, 1)
    N = W.copy(); N[:, :2] += o * (far * wz * wn)[:, None]
    N = khop_rong(N, P, id or ten)
    # nhãn cầu giữ tròn, dời theo con ngươi trong ảnh
    out = {}
    for g, iris in (('r', 468), ('l', 473)):
        c, r = ball[g]; cx = np.array([P[iris][0], P[iris][1], c[2]]); c2 = np.array([c[0] * .5 + cx[0] * .5, c[1] * .5 + cx[1] * .5, c[2]])
        for grp in (f'helper-{g}-eye',): v = sorted({v for j in G0[grp] for v in F0[j]}); N[v] = W[v] - c + c2
        q = np.linalg.norm(P[[iris + 1, iris + 2, iris + 3, iris + 4]] - P[iris], axis=1).mean(); out[g] = (c2, r, float(q), cx[:2] - c2[:2])
    nd = V.copy(); G = dict(e=e, k=k, ball=out, P=P, ten=ten); N = ngoai_cau(N, G, W); nd[:] = N * k + e; G['W'] = N; return nd, G
_mi = None
def vung_mi():   # trọng số mí trên, mí dưới
    global _mi
    if _mi is None:
        o = {}
        for g, s in (('l', 'left'), ('r', 'right')):
            w = np.zeros(len(V0)); i, q = dich(f'expression/units/asian/eye-{s}-closure'); m = np.linalg.norm(q, axis=1); w[i] = m / np.quantile(m, .985); o[g] = np.clip(w, 0, 1)
        _mi = o
    return _mi
def ngoai_cau(N, G, W, day=.0016):   # mí nằm ngoài nhãn cầu
    N = N.copy(); body = nhom_dinh('body') if 'body' in NHOM else np.arange(len(N)) < 13380
    for g in 'lr':
        c, r = G['ball'][g][:2]; d = np.hypot(N[:, 0] - c[0], N[:, 1] - c[1]); m = body & (d < r * .97) & (N[:, 2] > c[2]); zs = c[2] + np.sqrt(np.maximum(0, (r + day) ** 2 - d ** 2)); N[m, 2] = np.maximum(N[m, 2], zs[m])
    return N
def hinh(V, G):
    """Các hình biến đổi (mét): môi O R W M, nhắm mắt B, nét mặt cuoi so buon."""
    W, k = G['W'], G['k']; o = {}; E = 'expression/units/asian/'
    def g(ds, moi=None):
        q = np.zeros((len(V), 3))
        for t, a in ds: i, x = dich(E + t); q[i] += x * a
        return q * G['s']
    o['O'] = g([('mouth-open', .5)]); o['R'] = g([('mouth-pursing', .55), ('mouth-protusion', .75)]); o['W'] = g([('mouth-retraction', .8), ('mouth-corner-puller', .22)]); o['M'] = g([('mouth-compression', .8)])
    B = np.zeros((len(V), 3)); mi = vung_mi()
    for s, ds in (('r', P2), ('l', T2)):
        c, r = G['ball'][s][:2]; P = G['P']; w = mi[s]; m = w > .02; x = W[m, 0]
        a = P[[ds[0]] + ds[1] + [ds[2]]]; b = P[[ds[0]] + ds[3] + [ds[2]]]; q = 1 if a[-1, 0] > a[0, 0] else -1
        yu = np.interp(x * q, a[:, 0] * q, a[:, 1]); yl = np.interp(x * q, b[:, 0] * q, b[:, 1]); y = W[m, 1]; tren = y > (yu + yl) / 2
        gap = np.maximum(0, yu - yl); f = np.where(tren, np.clip(1 - (y - yu) / .075, 0, 1) ** 1.3, 0); dn = np.where(tren, 0, np.clip(1 - (yl - y) / .03, 0, 1))
        Y = y - gap * .93 * f + gap * .10 * dn; N = W.copy(); N[np.where(m)[0], 1] = Y; N = ngoai_cau(N, G, W, .0022); d = (N - W); d[~m] = 0; B += d * k
    o['B'] = B
    for e in ('cuoi', 'so', 'buon'):
        t = G['ten'] + '_' + e
        if t not in MA: continue
        Q = anh(t); P = G['P']; use = [i for i in range(468) if i not in VIEN]; far = [(-.36, 0), (.36, 0), (0, .3), (0, -.55), (-.3, .25), (.3, .25), (-.3, -.35), (.3, -.35)]
        A = np.vstack([P[use], far]); D = np.vstack([(Q - P)[use], np.zeros((8, 2))]); f = TPS(A, D, 2e-4); q = f(W[:, :2]); wz = np.clip((W[:, 2] + .10) / .12, 0, 1) * np.clip(1.3 - np.linalg.norm(W[:, :2] / [.33, .42], axis=1), 0, .3) / .3; N = W.copy(); N[:, :2] += q * wz[:, None]; N = ngoai_cau(N, G, W); d = N - W
        for s in 'lr': d[sorted({v for j in G0[f'helper-{s}-eye'] for v in F0[j]})] = 0
        o[e] = d * k
    return o
