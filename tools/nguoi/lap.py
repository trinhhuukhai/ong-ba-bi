"""Đồ nghề chung: món lưới, tia, dải, ống, trọng số."""
import numpy as np
from mathutils import Vector, bvhtree
from coso import *
XUONG = ['hip', 'tor', 'head', 'aL', 'eL', 'wL', 'aR', 'eR', 'wR', 'lL', 'kL', 'fL', 'lR', 'kR', 'fR']; IX = {k: i for i, k in enumerate(XUONG)}
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def dv(a, ax=-1): return a / np.maximum(np.linalg.norm(a, axis=ax, keepdims=True), 1e-9)
def tam_giac(F): return np.array([[f[0], f[i], f[i + 1]] for f in F for i in range(1, len(f) - 1)], int).reshape(-1, 3)
def phap(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P)
    for j in range(3): np.add.at(N, T[:, j], n)
    return dv(N)
class Tia:
    def __init__(s, *ds):   # ds: (P,T)
        P, T, k = [], [], 0
        for p, t in ds: P.append(p); T.append(t + k); k += len(p)
        s.P = np.vstack(P); s.T = np.vstack(T); s.b = bvhtree.BVHTree.FromPolygons(s.P.tolist(), s.T.tolist()); s.Nv = phap(s.P, s.T)
    def ban(s, o, d, xa=9): h = s.b.ray_cast(Vector(o), Vector(d), xa); return (np.array(h[0]), np.array(h[1])) if h[0] else (None, None)
    def gan(s, p):
        q, n, i, d = s.b.find_nearest(Vector(p)); t = s.T[i]; m = s.Nv[t].mean(0); return np.array(q), m / (np.linalg.norm(m) + 1e-9), d
    def gan_dinh(s, P, W):   # trọng số từ bề mặt
        o = np.zeros((len(P), W.shape[1]), np.float32)
        for i, p in enumerate(P.tolist()):
            q, n, f, d = s.b.find_nearest(Vector(p)); t = s.T[f]; a, b, c = s.P[t]; w = 1 / (np.linalg.norm(np.array([a, b, c]) - np.array(q), axis=1) + 1e-4) ** 2; o[i] = (W[t] * w[:, None]).sum(0) / w.sum()
        return o
def khoi_xuong(n, ten): w = np.zeros((n, len(XUONG)), np.float32); w[:, IX[ten]] = 1; return w
def mon(ten, mat, P, T, W, UV=None, C=None, N=None, M=None, **k):
    P = np.asarray(P, float); T = np.asarray(T, int).reshape(-1, 3); n = len(P)
    if isinstance(W, str): W = khoi_xuong(n, W)
    return dict(ten=ten, mat=mat, P=P, T=T, W=np.asarray(W, np.float32), UV=np.zeros((n, 2)) if UV is None else np.asarray(UV, float), C=np.ones((n, 4)) if C is None else np.asarray(C, float), N=phap(P, T) if N is None else N, M=M or {}, **k)
def gop(ds, ten=None):
    o = dict(ds[0]); k = 0; T = []
    for d in ds: T.append(d['T'] + k); k += len(d['P'])
    for a in ('P', 'W', 'UV', 'C', 'N'): o[a] = np.vstack([d[a] for d in ds])
    o['T'] = np.vstack(T); o['M'] = {}
    for m in {m for d in ds for m in d['M']}: o['M'][m] = np.vstack([d['M'].get(m, np.zeros_like(d['P'])) for d in ds])
    if ten: o['ten'] = ten
    return o
def tam_luoi(nu, nv, f, dong=False):   # lưới tham số; f(u,v)->điểm. Trả P,T,UV
    P = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; UV = [(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; T = []
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; b, c, d = a + 1, a + nu + 1, a + nu + 2; T += [(a, b, d), (a, d, c)]
    return np.array(P, float), np.array(T), np.array(UV)
def khau_vong(m, nu, nv):   # làm liền pháp tuyến chỗ khép vòng
    for j in range(nv + 1): a = j * (nu + 1); n = dv(m['N'][a] + m['N'][a + nu]); m['N'][a] = m['N'][a + nu] = n
    return m
def khung_duong(D):   # khung chạy dọc đường cong
    D = np.asarray(D, float); t = dv(np.gradient(D, axis=0)); u = np.cross(t[0], [0, 0, 1.]); u = u if np.linalg.norm(u) > .1 else np.cross(t[0], [1., 0, 0]); u /= np.linalg.norm(u); U = [u]
    for i in range(1, len(D)): u = U[-1] - t[i] * (U[-1] @ t[i]); U.append(u / np.linalg.norm(u))
    U = np.array(U); return t, U, np.cross(t, U)
def ong(D, r, n=8, uvk=1.):   # ống theo đường D, bán kính r (số, mảng, hoặc (a,b))
    t, U, V = khung_duong(D); m = len(D); ra, rb = (r if isinstance(r, tuple) else (r, r)); ra = np.broadcast_to(ra, m); rb = np.broadcast_to(rb, m); a = np.linspace(0, 2 * np.pi, n + 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(D, axis=0), axis=1))])
    P = np.array([D[j] + U[j] * np.cos(q) * ra[j] + V[j] * np.sin(q) * rb[j] for j in range(m) for q in a]); UV = np.array([(i / n, L[j] * uvk) for j in range(m) for i in range(n + 1)]); T = []
    for j in range(m - 1):
        for i in range(n): a0 = j * (n + 1) + i; b, c, d = a0 + 1, a0 + n + 1, a0 + n + 2; T += [(a0, d, b), (a0, c, d)]
    return P, np.array(T), UV
def dai(D, S, w, cot=0, socot=8, v0=0, v1=1):   # dải phẳng dọc D, hướng ngang S, rộng w
    D = np.asarray(D, float); m = len(D); S = np.broadcast_to(S, (m, 3)); w = np.broadcast_to(w, m); P = np.empty((m * 2, 3)); P[::2] = D - S * w[:, None] / 2; P[1::2] = D + S * w[:, None] / 2; v = np.linspace(v0, v1, m); UV = np.empty((m * 2, 2)); UV[::2] = np.stack([np.full(m, (cot + .04) / socot), v], 1); UV[1::2] = np.stack([np.full(m, (cot + .96) / socot), v], 1); T = []
    for j in range(m - 1): a = j * 2; T += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
    return P, np.array(T), UV
def ao_khe(ds, che, so=40, xa=.22, mu=.9):   # bóng khe kẽ nhân vào C
    g = np.random.default_rng(1); u = g.random((so, 2)); ph = u[:, 0] * 2 * np.pi; z = np.sqrt(1 - u[:, 1]); r = np.sqrt(u[:, 1]); H = np.stack([r * np.cos(ph), r * np.sin(ph), z], 1); R = che.b.ray_cast
    for d in ds:
        N = d['N']; a = np.where(np.abs(N[:, [1]]) < .9, [[0, 1., 0]], [[1., 0, 0]]); X = dv(np.cross(a, N)); Y = np.cross(N, X); o = np.zeros(len(N))
        for i in range(len(N)):
            D = H @ np.stack([X[i], Y[i], N[i]]); p = Vector(d['P'][i] + N[i] * .0025); k = 0.
            for q in D.tolist():
                h = R(p, q, xa)
                if h[0]: k += 1 - h[3] / xa
            o[i] = k / so
        d['C'][:, 3] = np.clip(1 - o * mu, .12, 1)
def bien(T):   # các vòng mép hở
    from collections import Counter, defaultdict
    c = Counter(tuple(sorted((int(t[i]), int(t[(i + 1) % 3])))) for t in T for i in range(3)); nb = defaultdict(list)
    for (a, b), k in c.items():
        if k == 1: nb[a].append(b); nb[b].append(a)
    R, seen = [], set()
    for s in list(nb):
        if s in seen: continue
        r = [s]; seen.add(s)
        while True:
            n = [q for q in nb[r[-1]] if q not in seen]
            if not n: break
            r.append(n[0]); seen.add(n[0])
        if len(r) > 5: R.append(np.array(r))
    return R
