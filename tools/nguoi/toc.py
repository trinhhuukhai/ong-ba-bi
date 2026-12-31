"""Tóc, bím, búi, râu. Khung W: gốc giữa hai mắt, hai mắt cách nhau .24."""
import numpy as np
from lap import *
AZ = np.radians([0, 35, 52, 58, 64, 68, 72, 77, 80, 84, 88, 112, 120, 150, 180]); YV = np.interp(np.degrees(AZ), [0, 35, 52, 64, 72, 80, 88, 112, 120, 150, 180], [.27, .25, .19, .05, -.05, .0, .055, .055, -.10, -.27, -.30])
class Dau:
    def __init__(s, V, G, vat=None, lui=0., gay=0., seed=1):
        s.V, s.e, s.k = V, G['e'], G['k']; s.W = (V - s.e) / s.k; s.g = np.random.default_rng(seed); s.F = [F0[i] for i in G0['body'] if s.W[F0[i]][:, 1].min() > -.5 and s.W[F0[i]][:, 2].min() > -.92]; s.T = tam_giac(s.F); s.bv = Tia((V, s.T)); s.c = s.e + s.k * np.array([0, .10, -.17]); s.yv = YV + np.array([lui, lui * 1.1, lui * .9] + [0] * 9 + [0, gay, gay]); s.N = s.bv.Nv; s.vat = vat; s.tim_tai()
    def cao_toc(s, W): a = np.abs(np.arctan2(W[..., 0], W[..., 2] + .17)); return W[..., 1] - np.interp(a, AZ, s.yv)
    def tim_tai(s):   # đỉnh thuộc vành tai: không mọc tóc
        W = s.W; b = np.unique(s.T); zz = np.linspace(-.62, .30, 24); r = [np.abs(W[b][(np.abs(W[b][:, 1] - .16) < .05) & (np.abs(W[b][:, 2] - z) < .05)][:, 0]).max(initial=.02) for z in zz]; t = np.zeros(len(W), bool); t[b] = (np.abs(W[b][:, 0]) > np.interp(W[b][:, 2], zz, r) + .034) & (W[b][:, 1] < .10) & (W[b][:, 1] > -.30) & (W[b][:, 2] < -.10) & (W[b][:, 2] > -.40)
        for _ in range(2): t[s.T[t[s.T].any(1)]] = True
        s.tai = t
    def diem(s, d, noi=0):
        d = np.asarray(d, float); d = d / np.linalg.norm(d); p, n = s.bv.ban(s.c, d)
        if p is None: return s.c + d * .3 * s.k, d
        return p + d * noi, d
    def huong(s, w): d = s.e + s.k * np.asarray(w, float) - s.c; return d / np.linalg.norm(d)
    def az(s, a, y):   # điểm trên da đầu ở phương vị a, độ cao y (khung W)
        lo, hi = -80, 88
        for _ in range(14):
            m = (lo + hi) / 2; r = np.radians(m); d = np.array([np.sin(a) * np.cos(r), np.sin(r), np.cos(a) * np.cos(r)]); p, _d = s.diem(d); 
            if (p[1] - s.e[1]) / s.k < y: lo = m
            else: hi = m
        return d
    def mu(s, day, chon=None, mo=.05):   # chỏm tóc ôm da đầu: P,T,độ dày
        h = s.cao_toc(s.W); t = s.T[(h[s.T].max(1) > -.01) & ~s.tai[s.T].all(1)]
        if chon is not None: t = t[chon(s.W[t].mean(1))]
        u = np.unique(t); m = -np.ones(len(s.V), int); m[u] = np.arange(len(u)); D = ss(-.012, mo, h[u]) * (1 - .9 * s.tai[u]); n = dv(s.N[u] * .6 + dv(s.V[u] - s.c) * .4); return s.V[u] + n * (day * D + .0006)[:, None], m[t], D, u
    def cuc_uv(s, P, T, R, K, kv=1.15):   # toả từ gốc R
        X = np.cross(R, [0, 1, 0] if abs(R[1]) < .9 else [1, 0, 0]); X /= np.linalg.norm(X); Y = np.cross(R, X); d = dv(P - s.c); a = np.arctan2(d @ X, d @ Y) / (2 * np.pi); v = np.arccos(np.clip(d @ R, -1, 1)) * kv; A = a[T]; A = np.where(A - A[:, [0]] > .5, A - 1, np.where(A - A[:, [0]] < -.5, A + 1, A)); near = v[T] < .03
        key = {}; nT = np.empty_like(T); idx, uv = [], []
        for i in range(len(T)):
            for j in range(3):
                q = (int(T[i, j]), int(round(A[i, j])) if abs(A[i, j]) > .5 else 0, A[i, j] < 0 and a[T[i, j]] >= 0, A[i, j] > .5)
                if q not in key: key[q] = len(idx); idx.append(T[i, j]); uv.append((A[i, j] * K, v[T[i, j]]))
                nT[i, j] = key[q]
        return np.array(idx), nT, np.array(uv)
    def the_tren(s, d0, R, n=9, noi=.004, phong=.004, w=.014, cot=None, t1=1., mau=1., vong=None):   # lọn tóc nằm trên đầu, từ d0 về R
        D, Nn = [], []; w0 = (s.diem(d0)[0] - s.e) / s.k; sg = np.sign(w0[0]) or 1.; f = max(0., min(1., (w0[2] + .30) / .30)) * (vong if vong is not None else 1); qua = dv(s.huong((sg * .33, max(.13, w0[1] * .55 + .05), -.20))) if f > 0 else d0 + R; qua = dv(dv(d0 + R) * (1 - f) + qua * f)
        for t in np.linspace(0, t1, n):
            d = dv((1 - t) ** 2 * d0 + 2 * t * (1 - t) * qua * 1.25 + t * t * R); p, d = s.diem(d); D.append(p + d * (noi + phong * np.sin(np.pi * min(1, t * 1.05)) + .0006 * (t > 0))); Nn.append(d)
        D, Nn = np.array(D), np.array(Nn); S = dv(np.cross(np.gradient(D, axis=0), Nn)); c = s.g.integers(0, 8) if cot is None else cot; P, T, UV = dai(D, S, w * np.interp(np.linspace(0, 1, n), [0, .15, .8, 1], [.6, 1, 1, .6]), c, v0=1, v1=0); return P, T, UV, np.repeat(Nn, 2, 0), s.g.uniform(.82, 1.12) * mau
    def gom(s, ds, ten='the', W='head'):
        M = [mon(ten, 'the', P, T, W, UV, np.hstack([np.full((len(P), 3), m), np.ones((len(P), 1))]), N) for P, T, UV, N, m in ds]; return gop(M)
    # ---- kiểu tóc
    def bim(s, day=.006, mai=0, L=.22, no=(.45, .04, .035), so=96, truoc=1., rho=.0072):
        O = []; C = []; duoi = []
        for sg in (1, -1):
            R = s.huong((sg * .24, -.17, -.33)); P, T, D, u = s.mu(day, lambda w: w[:, 0] * sg > -.004); W = s.W[u]; re = ss(.0, .030, np.abs(W[:, 0]) + .05 * (W[:, 1] < -.2)); P = s.V[u] + (P - s.V[u]) * (.12 + .88 * re)[:, None]; i, T2, uv = s.cuc_uv(P, T, R, 6); col = np.ones((len(i), 4)); col[:, :3] *= (.55 + .45 * re[i])[:, None]; col[:, 3] = D[i]; m = mon('chom', 'toc', P[i], T2, 'head', uv, col); m['N'] = phap(P, T)[i]; O.append(m)
            for q in range(so):
                if q % 3 == 0: d0 = s.az(sg * s.g.uniform(.06, .95), np.interp(abs(s.g.uniform(0, 1)), [0, 1], [.29, .21]))
                else: t = s.g.uniform(.0, 1); d0 = s.huong((sg * .012, np.interp(t, [0, .35, .7, 1], [.30, .46, .30, -.05]), np.interp(t, [0, .35, .7, 1], [-.02, -.2, -.5, -.56])))
                C.append(s.the_tren(d0, R, noi=day * .75, phong=.0035, w=s.g.uniform(.010, .018)))
            for q in range(16): d0 = s.az(sg * np.radians(s.g.uniform(56, 80)), s.g.uniform(-.03, .14)); C.append(s.the_tren(d0, R, noi=day * .75, phong=.003, w=s.g.uniform(.010, .015)))
            for q in range(0):   # sợi lơ thơ trước tai
                d0 = s.az(sg * np.radians(s.g.uniform(60, 74)), s.g.uniform(.02, .10)); p, d = s.diem(d0, .002); D_ = np.array([p + np.array([sg * .002 * t, -.045 * t * s.g.uniform(.7, 1.2), .004 * t]) + d * .002 for t in np.linspace(0, 1, 6)]); P_, T_, U_ = dai(D_, np.array([0, .1, 1.]), .006, 5 + q % 3); C.append((P_, T_, U_, np.repeat([d], len(P_), 0), 1.))
            p0, d = s.diem(R, .008); O += s.bim_tet(p0, d, sg, L, no, truoc, rho)
        if mai:
            for lop in range(2):
                for q in range(17):
                    a = np.radians(np.interp(q, [0, 16], [-50, 50]) + s.g.normal() * 1.5); d0 = s.az(a * .55, s.g.uniform(.40, .43)); d1 = s.az(a * 1.02, .115 + .05 * abs(a) ** 2 * (-1) + s.g.uniform(-.012, .03) + .02 * lop); C.append(s.the_tren(d0, d1, 9, .0035 + .0028 * lop, .005, .0175, cot=[2, 3, 4, 5, 3, 5][s.g.integers(0, 6)] if lop else s.g.integers(1, 5), mau=.95, vong=0)); P_, T_, U_, N_, m_ = C[-1]; U_[:, 1] = 1 - U_[:, 1]
        O.append(s.gom(C)); return O
    def day_thung(s, p0, huong, L, n=26, r=.012, buoc=260, cung=2):   # sợi mềm rơi, vướng vai áo
        l = L / (n - 1); X = np.array([p0 + huong * l * i for i in range(n)]); Y = X.copy(); g = np.array([0, -9.8, 0]) * .0016
        for it in range(buoc):
            v = (X - Y) * .90; Y = X.copy(); X = X + v + g * .06; X[0] = p0; X[1] = p0 + (X[1] - p0) * .5 + huong * l * .5
            for _ in range(3):
                for i in range(1, n):
                    d = X[i] - X[i - 1]; q = np.linalg.norm(d) + 1e-9; e = d * (1 - l / q)
                    if i == 1: X[i] -= e
                    else: X[i - 1] += e * .5; X[i] -= e * .5
                X[0] = p0
            if s.vat is not None and it % 2 == 0:
                for i in range(2, n):
                    q, nn, d = s.vat.gan(X[i]); sd = (X[i] - q) @ nn
                    if sd < r and d < .06: X[i] = X[i] + nn * (r - sd); Y[i] = Y[i] * .4 + X[i] * .6
        for _ in range(3): X[1:-1] = .5 * X[1:-1] + .25 * (X[2:] + X[:-2])
        return X
    def bim_tet(s, p0, d, sg, L, no, truoc=1., rho=.0072):
        h = np.array([sg * .22, -.9, .42 * truoc]); h /= np.linalg.norm(h); X = s.day_thung(p0, h, L, r=rho * 1.9); m = 110; q = np.linspace(0, len(X) - 1, m); D = np.stack([np.interp(q, np.arange(len(X)), X[:, k]) for k in range(3)], 1); t, U, V_ = khung_duong(D); sl = np.linspace(0, L, m); lam = rho * 5.2; O = []; th = np.interp(np.linspace(0, 1, m), [0, .06, .75, 1], [1.05, 1.1, .85, .62])
        if s.vat is not None:   # bản dẹt của bím nằm song song mặt áo
            for i in range(m): nn = s.vat.gan(D[i])[1]; n2 = nn - t[i] * (nn @ t[i]); l = np.linalg.norm(n2); V_[i] = n2 / l if l > .2 else V_[i - 1]
            for _ in range(8): V_[1:-1] = dv(V_[1:-1] * .5 + .25 * (V_[2:] + V_[:-2]))
            U = dv(np.cross(V_, t))
        for j in range(3):
            ph = 2 * np.pi * (sl / lam / 1. + j / 3); Q = D + U * (rho * 1.15 * th * np.sin(ph))[:, None] + V_ * (rho * .62 * th * np.sin(2 * ph))[:, None]; P, T, UV = ong(Q, (rho * .98 * th, rho * .80 * th), 8, 9.); w = np.zeros((len(P), 15), np.float32); k = ss(.10, .75, np.repeat(np.linspace(0, 1, m), 9)); w[:, IX['head']] = 1 - k; w[:, IX['tor']] = k; dd = np.abs(np.sin(ph)); C = np.ones((len(P), 4)); ao = .52 + .48 * np.clip((np.sin(2 * ph)[:, None] * np.sin(np.linspace(0, 2 * np.pi, 9))[None]) * .5 + .62, 0, 1); C[:, :3] = np.clip(ao.reshape(-1), .35, 1)[:, None]; UV = np.stack([UV[:, 0] * .5 + j * .33, UV[:, 1]], 1); O.append(mon('bim', 'toc', P, T, w, UV, C))
        e, te = D[-1], t[-1]; wt = np.zeros(15, np.float32); wt[IX['tor']] = 1; B = []
        for a in np.linspace(0, 2 * np.pi, 9)[:-1]:   # đuôi bím
            o = U[-1] * np.cos(a) + V_[-1] * np.sin(a); Q = np.array([e - te * .006 + te * .055 * x + o * (.003 + .006 * np.sin(x * 2.4)) + np.array([0, -.004, 0]) * x for x in np.linspace(0, 1, 6)]); P, T, UV = dai(Q, dv(np.cross(te, o)), .013, s.g.integers(0, 5)); B.append(mon('duoi', 'the', P, T, np.repeat(wt[None], len(P), 0), UV, np.ones((len(P), 4)), np.repeat([o], len(P), 0)))
        O.append(gop(B)); P, T, _ = ong(np.array([e + U[-1] * np.cos(a) * rho * 1.25 + V_[-1] * np.sin(a) * rho * 1.05 for a in np.linspace(0, 2 * np.pi, 17)]), .0028, 6); K = [(P, T)]; f = e + V_[-1] * rho * 1.3
        if no is not None:
            for z in (1, -1):   # nơ
                f1 = lambda u, v: f + U[-1] * z * (.004 + .019 * np.sin(u * np.pi)) + te * ((u - .5) * .016 * np.sin(u * np.pi) ** .5 * 1.3) + (V_[-1] * .004 * np.sin(u * 2 * np.pi)) + te * (v - .5) * .009 * (.4 + .6 * np.sin(u * np.pi)); K.append(tam_luoi(12, 2, f1)[:2]); f2 = lambda u, v: f + (te * .9 + U[-1] * z * .5) * .034 * v + U[-1] * (u - .5) * .009 + V_[-1] * .003 * np.sin(v * 5); K.append(tam_luoi(2, 6, f2)[:2])
            for P, T in K: O.append(mon('no', 'vai:khanDo:a3271e:', P, T, np.repeat(wt[None], len(P), 0), None, np.array([[*np.array(no) / np.array([.30, .03, .028]), 1.]]).repeat(len(P), 0) if False else None))
        return O
    def keo_ve(s, R, day=.006, K=9, so=100, w=(.012, .02), day_dac=1., tu=(.0, 3.14)):   # chải hết về gốc R
        P, T, D, u = s.mu(day); i, T2, uv = s.cuc_uv(P, T, R, K); C = np.ones((len(i), 4)); C[:, 3] = D[i] * day_dac; m = mon('chom', 'toc', P[i], T2, 'head', uv, C); m['N'] = phap(P, T)[i]; B = []
        for q in range(so):
            a = s.g.uniform(-np.pi, np.pi) if q % 2 else s.g.uniform(-1.05, 1.05); y = np.interp(abs(a), AZ, s.yv) + .012 + (0 if q % 4 else s.g.uniform(0, .12)); B.append(s.the_tren(s.az(a, y), R, noi=day * .7, phong=.003, w=s.g.uniform(*w), mau=s.g.uniform(.85, 1.1)))
        return [m, s.gom(s.sach(B))]
    def sach(s, B):   # bỏ lọn vắt ngang vành tai và lọn mọc lạc xuống cổ
        E = s.V[s.tai]; o = []
        for b in B:
            P = b[0]; w = (P - s.e) / s.k; a = np.abs(np.arctan2(w[:, 0], w[:, 2] + .17))
            if w[:, 1].min() < -.345: continue
            if len(E) and np.linalg.norm(P[:, None] - E[None], axis=2).min() < .0085: continue
            o.append(b)
        return o
    def duoi_ngua(s, R, L=.25, day=.017):
        p0, d = s.diem(R, .012); X = s.day_thung(p0, dv(d * .8 + np.array([0, -.6, 0])), L, r=day * .8); m = 26; q = np.linspace(0, len(X) - 1, m); D = np.stack([np.interp(q, np.arange(len(X)), X[:, k]) for k in range(3)], 1); t, U, V_ = khung_duong(D); r = day * np.interp(np.linspace(0, 1, m), [0, .12, .5, 1], [.62, .95, 1, .35]); P, T, UV = ong(D, (r, r * .62), 12, 6.); k = ss(.05, .8, np.repeat(np.linspace(0, 1, m), 13)); w = np.zeros((len(P), 15), np.float32); w[:, 2] = 1 - k; w[:, 1] = k; O = [mon('duoi', 'toc', P, T, w, np.stack([UV[:, 0] * 1., UV[:, 1]], 1))]; B = []
        for a in s.g.uniform(0, 2 * np.pi, 30):
            rr = s.g.uniform(.85, 1.25); Q = D + (U * np.cos(a) + V_ * np.sin(a) * .62) * (r * rr + .002)[:, None]; Q[-6:] += (D[-1] - D[-3]) * np.linspace(0, s.g.uniform(.2, 1.4), 6)[:, None]; S = dv(-U * np.sin(a) + V_ * np.cos(a)); P, T, UV = dai(Q, S, .014, s.g.integers(0, 8)); k = ss(.05, .8, np.repeat(np.linspace(0, 1, m), 2)); w = np.zeros((len(P), 15), np.float32); w[:, 2] = 1 - k; w[:, 1] = k; B.append(mon('duoi', 'the', P, T, w, UV, None, np.repeat(dv(U * np.cos(a) + V_ * np.sin(a)), 2, 0)))
        O.append(gop(B)); P, T, _ = ong(np.array([D[1] + (U[1] * np.cos(a) + V_[1] * np.sin(a) * .7) * day * .85 for a in np.linspace(0, 2 * np.pi, 17)]), .0035, 6); O.append(mon('kep', 'mau:3a2418', P, T, 'head')); return O
    def bui(s, R, r=.026, dep=.75):
        p0, d = s.diem(R, .010); x = np.cross([0, 1, 0], d); x /= np.linalg.norm(x); y = np.cross(d, x); f = lambda u, v: p0 + (x * np.cos(u * 2 * np.pi) + y * np.sin(u * 2 * np.pi)) * r * np.sin(v * np.pi) ** .8 * (1 + .07 * np.sin(u * 4 * np.pi + v * 14)) + d * (r * dep * -np.cos(v * np.pi) + r * .3); P, T, UV = tam_luoi(26, 16, f); T = T[:, [0, 2, 1]] if ((P[T].mean(1) - p0) * np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])).sum() < 0 else T; C = np.ones((len(P), 4)); C[:, :3] = (.72 + .28 * np.sin(UV[:, 0] * 4 * np.pi + UV[:, 1] * 14 + .8))[:, None]; m = mon('bui', 'toc', P, T, 'head', np.stack([UV[:, 1] * 1.4 + UV[:, 0], UV[:, 0] * 2.2 - UV[:, 1]], 1), C); return [khau_vong(m, 26, 16)]
    def van_nhung(s, r=.0145):   # vấn khăn nhung
        D = []
        for a in np.linspace(0, 2 * np.pi, 61): el = np.radians(20 + 33 * np.cos(a)); d = np.array([np.sin(a) * np.cos(el), np.sin(el), np.cos(a) * np.cos(el)]); p, d = s.diem(d); D.append(p + d * r * .62)
        D = np.array(D); D[-1] = D[0]
        for _ in range(4): D[1:-1] = .5 * D[1:-1] + .25 * (D[2:] + D[:-2])
        k = 18; m = 60; t = dv(np.roll(D[:-1], -1, 0) - np.roll(D[:-1], 1, 0)); t = np.vstack([t, t[:1]]); o = dv(D - s.c); o = dv(o - t * (o * t).sum(1, keepdims=True)); b = np.cross(t, o); P = []
        for j in range(m + 1):
            for i in range(k + 1): a = i / k * 2 * np.pi; q = r * (1 + .085 * np.sin(3 * a + j / m * 2 * np.pi * 9) + .04 * np.sin(5 * a - j * .9)); P.append(D[j] + o[j] * np.cos(a) * q + b[j] * np.sin(a) * q * 1.18)
        P = np.array(P); T = np.array([t_ for j in range(m) for i in range(k) for t_ in ((j * (k + 1) + i, (j + 1) * (k + 1) + i + 1, j * (k + 1) + i + 1), (j * (k + 1) + i, (j + 1) * (k + 1) + i, (j + 1) * (k + 1) + i + 1))]); cc = np.repeat(D, k + 1, 0); T = T[:, [0, 2, 1]] if ((P[T].mean(1) - cc[T].mean(1)) * np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])).sum() < 0 else T
        M = mon('khan', 'vai:khanNhung:1a1417:', P, T, 'head'); n = M['N'].reshape(m + 1, k + 1, 3); a = dv(n[:, 0] + n[:, -1]); n[:, 0] = n[:, -1] = a; a = dv(n[0] + n[-1]); n[0] = n[-1] = a; M['N'] = n.reshape(-1, 3); return [M]
    def cua(s, dai_=.018, ben=.008, so=110, roi=.35, bac=0., mai_dai=1., xoay_=0., dung_=.32):   # tóc ngắn: lớp lông cộng lọn nhỏ
        P, T, D, u = s.mu(0., mo=.10); W = s.W[u]; tren = ss(.10, .32, W[:, 1]) * ss(-.62, -.40, W[:, 2] + .3 * W[:, 1]); L = (ben + (dai_ - ben) * tren) * ss(0, 1, D) ** .7; n = dv(s.V[u] - s.c) * .55 + s.N[u] * .45; xuoi = np.stack([np.zeros(len(u)), -1 + 0 * W[:, 0], .55 * (W[:, 2] > -.25) - .4 * (W[:, 2] <= -.25) + 0 * W[:, 0]], 1); xuoi[tren > .5] = [.12 + xoay_, -.05, 1.]; xuoi = dv(xuoi - n * (xuoi * n).sum(1, keepdims=True)); H = dv(n + xuoi * .55); C = np.ones((len(u), 4)); C[:, 3] = np.clip(L / .05, 0, 1); C[:, :3] = 1 - bac * ss(.2, .0, W[:, 1])[:, None] * 0; m = mon('long', 'long', s.V[u] + n * .0005, T, 'head', None, C, H); B = []; ed = u[(D > .55) & (tren > .25)]
        for q in s.g.choice(ed, int(so * 2.2)):
            p = s.V[q]; nn = dv(p - s.c); w = s.W[q]; f = np.array([s.g.normal() * roi, -.15, 1.]) if w[2] > -.30 else np.array([s.g.normal() * roi, -.9, -.35]); f = dv(f - nn * (f @ nn)); l = dai_ * s.g.uniform(.9, 1.5) * mai_dai; Q = np.array([p + nn * (.001 + l * dung_ * np.sin(x * 1.9)) + f * l * x + np.array([0, -.25 * l, 0]) * x * x for x in np.linspace(0, 1, 5)]); P_, T_, U_ = dai(Q, dv(np.cross(f, nn)), .010, s.g.integers(5, 8), v0=.0); B.append((P_, T_, U_, np.repeat([dv(nn + f * .2)], len(P_), 0), s.g.uniform(.8, 1.15)))
        return [m, s.gom(B)]
    def chom_dao(s):   # đầu trọc để chỏm
        P, T, D, u = s.mu(0., mo=.08); C = np.ones((len(u), 4)); C[:, 3] = .0022 / .05 * D; m = mon('long', 'long', s.V[u] + s.N[u] * .0004, T, 'head', None, C, dv(s.V[u] - s.c)); B = []
        for q in range(85):
            d0 = s.az(s.g.normal() * .13, s.g.uniform(.33, .43)); p, d = s.diem(d0); f = dv(np.array([s.g.normal() * .28, -.25, 1.])); f = dv(f - d * (f @ d)); l = s.g.uniform(.028, .046); Q = np.array([p + d * (.001 + l * .38 * np.sin(x * 2.1)) + f * l * x + np.array([0, -.35 * l, 0]) * x * x for x in np.linspace(0, 1, 6)]); P_, T_, U_ = dai(Q, dv(np.cross(f, d)), .010, s.g.integers(2, 8)); B.append((P_, T_, U_, np.repeat([d], len(P_), 0), s.g.uniform(.8, 1.1)))
        return [s.gom(B)]
    def xoa(s, L=.13, so=70, day=.004, day_dac=.7, a0=.9):   # tóc già xoã sau gáy
        R = s.huong((0, -.22, -.5)); O = s.keo_ve(R, day, 8, 110, w=(.005, .010), day_dac=day_dac); B = []
        for q in range(int(so * 3)):
            a = s.g.uniform(a0, np.pi) * s.g.choice([1, -1]); y = np.interp(abs(a), AZ, s.yv) + s.g.uniform(.02, .16); d = s.az(a, y); p, d = s.diem(d, .003 + s.g.uniform(0, .004)); l = L * s.g.uniform(.5, 1.15); lu = s.g.uniform(0, 6.3); tn = np.array([-np.cos(a), 0, np.sin(a)]); ho = dv(np.array([d[0], 0, d[2]])); Q = np.array([p + ho * (.010 * np.sin(min(1, x * 2) * 1.5) + s.g.normal() * .001) + np.array([0, -l * x, 0]) + np.array([s.g.normal() * .001, 0, s.g.normal() * .001]) * x + tn * .0035 * x * np.sin(x * 5 + lu) for x in np.linspace(0, 1, 8)]); P, T, UV = dai(Q, dv(np.cross(ho, [0, 1, 0]) + ho * s.g.normal() * .3), .0068 * np.interp(np.linspace(0, 1, 8), [0, .3, 1], [.8, 1.1, .45]), s.g.integers(3, 8)); B.append((P, T, UV, np.repeat([dv(ho + tn * s.g.normal() * .4)], len(P), 0), s.g.uniform(.50, 1.12)))
        return O + [s.gom(B)]
    def vanh(s, yt, ys, hon, m=60):   # vòng ôm đầu: cao yt trước trán, ys sau gáy (khung W), cách da hon mét
        a = np.linspace(-np.pi, np.pi, m + 1); D = np.array([(lambda p, d: p + dv(d * [1, 0, 1]) * hon)(*s.diem(s.az(t, ys + (yt - ys) * (np.cos(t) * .5 + .5)))) for t in a]); D[-1] = D[0]
        for _ in range(6): Q = D[:-1]; Q = .5 * Q + .25 * (np.roll(Q, 1, 0) + np.roll(Q, -1, 0)); D = np.vstack([Q, Q[:1]])
        return a, D
    def tron(s, rings, ten, mat, m):   # nối các vòng thành mặt
        k = len(rings); P = np.vstack(rings); T = np.array([t for j in range(k - 1) for i in range(m) for t in ((j * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i + 1), (j * (m + 1) + i, (j + 1) * (m + 1) + i + 1, (j + 1) * (m + 1) + i))]); c = P.mean(0); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[:, [0, 2, 1]] if ((P[T].mean(1) - c) * f).sum() < 0 else T; q = mon(ten, mat, P, T, 'head'); n = q['N'].reshape(k, m + 1, 3); a = dv(n[:, 0] + n[:, -1]); n[:, 0] = n[:, -1] = a; q['N'] = n.reshape(-1, 3); return q
    def mu_mem(s, mat):   # mũ mềm bộ đội có lưỡi trai
        m = 60; a, D = s.vanh(.235, .06, .009, m); c = D[:-1].mean(0); H = s.V[np.unique(s.T)][:, 1].max() - c[1] + .006; R = [D + [0, -.001, 0]]; R = [c + (D - c) * .985 + [0, .002, 0]] + R; up = np.array([0, 1., 0]); nh = lambda t: 1 + .010 * np.sin(5 * a + t)[:, None] * [1, 0, 1]
        for f, y, w in ((1.008, .20, .2), (1.012, .42, .5), (1.005, .62, 1), (.975, .80, 1.6), (.90, .905, 2), (.74, .965, 2.4), (.48, .99, 2.8), (.22, 1.0, 3), (.0, 1.0, 3)): q = c + (D - c) * [f, 0, f] * nh(w) + up * (y * H); q[:, 1] += (D[:, 1] - c[1]) * (1 - y); R.append(q)
        O = [s.tron(R, 'mu', mat, m)]; b = [c + (D - c) * [1.012, 1, 1.012] + up * y for y in (.0, .001, .017, .018)]; b[0] = c + (D - c) * [1.0, 1, 1.0]; b[3] = c + (D - c) * [1.0, 1, 1.0] + up * .0185; O.append(s.tron(b, 'mu', mat, m)); B = lambda t: np.array([np.interp(t, a, D[:, k]) for k in range(3)])
        for ha in (0, .0022):
            f = lambda u, v: (lambda t: B(t) + np.array([np.sin(t) * .35, 0, np.cos(t)]) * (v * .056 * np.cos(t * 1.38) ** .6) + up * (-.020 * v ** 1.3 - .010 * v * np.sin(t) ** 2 - ha + .004))((u - .5) * 2 * 1.02); P, T, _ = tam_luoi(30, 7, f); T = T[:, [0, 2, 1]] if ha == 0 else T; O.append(mon('mu', mat, P, T, 'head'))
            if ha == 0 and O[-1]['N'][:, 1].mean() < 0: O[-1] = mon('mu', mat, P, T[:, [0, 2, 1]], 'head')
        return O
    def mu_coi(s, mat):   # mũ cối
        m = 60; a, D = s.vanh(.215, .055, .016, m); c = D[:-1].mean(0); c[1] += .004; H = s.V[np.unique(s.T)][:, 1].max() - c[1] + .030; up = np.array([0, 1., 0]); E = c + (D - c) * [1, .55, 1]; q = np.cos(a); R = []; vr = (.040 + .016 * np.abs(q) ** 1.5)[:, None]; o = dv((E - c) * [1, 0, 1])
        for k, y in ((.55, -.013), (.98, -.0215), (1.0, -.020), (.97, -.017), (.7, -.011), (.42, -.0045), (.18, .003), (.05, .010)): R.append(E + o * vr * k + up * y)
        for t in np.linspace(.10, 1, 14): R.append(c + (E - c) * [1, 0, 1] * (1 - t ** 2.5) ** (1 / 2.35) + (E - c) * [0, 1, 0] * (1 - t) + up * (.010 + (H - .010) * t))
        O = [s.tron(R, 'mu', mat, m)]; b = [c + (E - c) * [f, 0, f] + (E - c) * [0, .85, 0] + up * y for f, y in ((1.0, .012), (1.022, .0125), (1.018, .030), (1.0, .031))]; O.append(s.tron(b, 'mu', mat, m)); top = c + up * H; P, T, UV = tam_luoi(14, 6, lambda u, v: top + np.array([np.sin(u * 6.2832) * .010 * np.cos(v * 1.57), -.002 + .006 * np.sin(v * 1.57), np.cos(u * 6.2832) * .010 * np.cos(v * 1.57)])); O.append(mon('mu', mat, P, T, 'head')); return O
    def rau(s, L, so=36, rong=.05, MO=None, ria=True):   # râu cằm từng lọn
        B = []; md = []
        so = int(so * 3.2)
        for q in range(so + (44 if ria else 0)):
            r = q >= so; x = s.g.normal() * rong * .5 if not r else s.g.choice([1, -1]) * s.g.uniform(.03, .085); y = s.g.uniform(-.40, -.315) if not r else -.165 - abs(x) * .25; o = s.e + s.k * np.array([x, y, 1.5]); p, n = s.bv.ban(o, (0, 0, -1))
            if p is None: continue
            l = (L * s.g.beta(2.2, 1.6) * 1.15 * (1 - min(.7, abs(x) / rong * .6)) + .02) if not r else .035 * s.g.uniform(.6, 1.2); Q = np.array([p + np.array([x * s.k * ((-.55 * t ** 1.3 + .25 * np.sin(t * 5 + q)) if not r else .5 * t), -l * t, (.016 if not r else .004) * np.sin(min(1, t * 2.2) * 1.4) - .012 * t * t * (not r)]) + np.array([0, 0, .0008]) for t in np.linspace(0, 1, 9)]); lu = s.g.uniform(0, 6.3); Q[1:] += np.cumsum(s.g.normal(size=(8, 3)) * np.array([.0013, 0, .0011]), 0) + (.0022 * np.sin(np.linspace(.2, 1, 8) * s.g.uniform(4, 9) + lu))[:, None] * [1, 0, .6]; Q[:, 2] -= s.g.uniform(0, .006) * (not r) * np.linspace(0, 1, 9); P, T, UV = dai(Q, np.array([1., 0, .15 * np.sign(x)]), (.0050 if not r else .0030) * np.interp(np.linspace(0, 1, 9), [0, .3, 1], [.8, 1.1, .35]) * s.g.uniform(.6, 1.3), s.g.integers(4, 8), v0=.05 if not r else .4); m = mon('rau', 'the', P, T, 'head', UV, np.hstack([np.repeat(np.linspace(.62, 1.08, 9), 2)[:, None] * s.g.uniform(.55, 1.12) * np.ones((1, 3)), np.ones((len(P), 1))]), np.repeat([[x * 4 + s.g.normal() * .35, .1, 1.]], len(P), 0) / np.linalg.norm([x * 4, .1, 1.]))
            if MO is not None:
                j = np.argmin(np.linalg.norm(s.V[:13380] - p, axis=1) + 9. * (s.N[:13380, 2] < .30))   # chỉ bám da ngoài, không bám mặt trong của môi
                for kk, a in MO.items(): m['M'][kk] = np.repeat(a[j][None], len(P), 0)
            B.append(m)
        return [gop(B)]
