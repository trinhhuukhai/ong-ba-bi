"""Cổ áo, khuy, túi, đường chỉ, miếng vá, khăn quàng, dép."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lap import *
def vong_co(P, R): return max(R, key=lambda r: P[r][:, 1].mean())
def muot_bien(P, T, R, lan=14):   # vuốt mép vải cho thẳng
    P = P.copy()
    for r in R:
        for _ in range(lan): q = P[r]; P[r] = .5 * q + .25 * (np.roll(q, 1, 0) + np.roll(q, -1, 0))
    return P
def mep_gap(P, T, R, W, day=.0022, sau=.014):   # gập mép vào trong cho vải có độ dày
    N = phap(P, T); E = {}; o = []
    ring = {int(v) for r in R for v in r}; tr = {v: np.zeros(3) for v in ring}
    for t in T:
        for i in range(3):
            if int(t[i]) in ring:
                for j in (1, 2):
                    b = int(t[(i + j) % 3])
                    if b not in ring: tr[int(t[i])] += P[b] - P[t[i]]
    Ps, Ts, Ws, k = [P], [T], [W], len(P)
    for r in R:
        m = len(r); d = dv(np.array([tr[int(v)] for v in r]) + 1e-9); a = P[r] - N[r] * day; b = a + d * sau - N[r] * .001; Ps += [a, b]; Ws += [W[r], W[r]]; t = []
        for i in range(m):
            j = (i + 1) % m; A, B, C, D = r[i], r[j], k + i, k + j; E_, F_ = k + m + i, k + m + j; t += [(A, C, D), (A, D, B), (C, E_, F_), (C, F_, D)]
        Ts.append(np.array(t)); k += 2 * m
    return np.vstack(Ps), np.vstack(Ts), np.vstack(Ws)
def buoc_di(bv, p, d, dai_, n, noi=.003):   # đi trên mặt vải
    o = [p + bv.gan(p)[1] * noi]; q = p
    for _ in range(n):
        s, nn, _d = bv.gan(q); e = d - nn * (d @ nn); e /= np.linalg.norm(e) + 1e-9; q = s + e * dai_ / n; s, nn, _d = bv.gan(q); o.append(s + nn * noi); q = s
    return o
def co_ao(kieu, bv, r, rong, mau, mo=.05, da=None):
    """r: vòng cổ (điểm, đã vuốt). Trả các mảnh lưới cổ."""
    c = r.mean(0); a = np.arctan2(r[:, 0] - c[0], r[:, 2] - c[2]); i = np.argsort(a); a, q = a[i], r[i]; a = np.concatenate([[a[-1] - 2 * np.pi], a, [a[0] + 2 * np.pi]]); q = np.vstack([q[-1], q, q[0]]); B = lambda t: np.array([np.interp(t, a, q[:, k]) for k in range(3)])
    M = []
    if kieu == 'tron':
        D = [B(t) for t in np.linspace(-np.pi, np.pi, 57)]; P, T, UV = ong(D, .0034, 6); M.append((P, T, UV))
    elif kieu == 'dung':
        # cổ đứng: ôm cổ nhưng luôn cách da 3,5 mm, mép trên cuộn tròn, xẻ giữa cổ trước
        n, nv = 72, 6; th = np.linspace(-np.pi, np.pi, n + 1) + np.pi; th = np.linspace(.035, 2 * np.pi - .035, n + 1); O = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); G = np.array([B((t + np.pi) % (2 * np.pi) - np.pi) for t in th]); k = np.minimum(th, 2 * np.pi - th); cao = rong * (1 - .30 * np.exp(-(k / .20) ** 2)); vg = []
        for j in range(nv + 1):
            v = j / nv; P = G + np.array([0, 1., 0]) * (cao * v)[:, None]; tr = np.array([c[0], 0, c[2]]); R = ((P - tr) * O).sum(1) - .004 * v
            if da is not None:
                for q in range(n + 1):
                    a_ = np.array([c[0], P[q, 1], c[2] * .5 + P[:, 2].mean() * .5]); h, _ = da.ban(a_, O[q])
                    if h is not None: R[q] = max(R[q] if v > 0 else 0, ((h - tr) * O[q]).sum() + .0035)
            for _ in range(10): R[1:-1] = np.maximum(R[1:-1], .5 * R[1:-1] + .25 * (R[2:] + R[:-2]))
            for _ in range(3): R[1:-1] = .5 * R[1:-1] + .25 * (R[2:] + R[:-2])
            P[:, 0] = c[0] + O[:, 0] * R; P[:, 2] = c[2] + O[:, 2] * R; vg.append(P)
        L = np.array(vg); L[0] = G + O * .0018 + [0, .0005, 0]; L = np.concatenate([[G + O * .0006 - [0, .007, 0]], L]); nv += 1; P = L.reshape(-1, 3); UV = np.array([(q / n, j / nv) for j in range(nv + 1) for q in range(n + 1)]); T = np.array([x for j in range(nv) for q in range(n) for x in ((j * (n + 1) + q, j * (n + 1) + q + 1, (j + 1) * (n + 1) + q + 1), (j * (n + 1) + q, (j + 1) * (n + 1) + q + 1, (j + 1) * (n + 1) + q))]); M.append((P, T, UV))
        for e in (np.vstack([L[1:, 0], L[-1][1:-1], L[:0:-1, -1]]),): Pv, Tv, Uv = ong(e, .0014, 6); M.append((Pv, Tv, Uv))
    else:
        th = np.linspace(mo, 2 * np.pi - mo, 58); L = []
        for t in th:
            tt = (t + np.pi) % (2 * np.pi) - np.pi; o = np.array([np.sin(tt), 0, np.cos(tt)]); b = B(tt); g = abs(tt) - mo
            if kieu == 'sen': e = min(1, g / .55); d = rong * np.sqrt(max(.02, 1 - (1 - e) ** 2)); h = o * 1. + np.array([0, -.55, 0]); cao = .004
            else: k = np.exp(-(g / .34) ** 2); d = rong * (1 + .5 * k); h = o * (1 - .35 * k) + np.array([-np.sign(tt) * -.25 * k, -.55 - .9 * k, 0]); cao = .013
            top = b + np.array([0, cao, 0]) - o * .001; L.append([b - o * .001, top] + [p + np.array([0, .004, 0]) * (j == 0) + o * .0015 * (j < 2) for j, p in enumerate(buoc_di(bv, b + o * .004, h, d, 5, .0042))])
        L = np.array(L); m, n = L.shape[:2]; P = L.reshape(-1, 3); T = []; UV = np.array([(i / (m - 1), j / (n - 1)) for i in range(m) for j in range(n)])
        for i in range(m - 1):
            for j in range(n - 1): x = i * n + j; T += [(x, x + 1, x + n + 1), (x, x + n + 1, x + n)]
        M.append((P, np.array(T), UV))
        e = L[:, -1]; Pv, Tv, Uv = ong(e, .0012, 5); M.append((Pv, Tv, Uv))
        for k in (0, -1): Pv, Tv, Uv = ong(L[k][1:], .0012, 5); M.append((Pv, Tv, Uv))
    return M
def dia(c, n, r, day=.0016, k=12):   # khuy
    a = np.array([0, 1., 0]) if abs(n[1]) < .8 else np.array([1., 0, 0]); x = np.cross(a, n); x /= np.linalg.norm(x); y = np.cross(n, x); P = [c + n * (day * .9)]; t = np.linspace(0, 2 * np.pi, k, endpoint=False)
    for rr, h in ((.45, day * .7), (.8, day * 1.25), (1, day), (1, -.001)): P += [c + (x * np.cos(q) + y * np.sin(q)) * r * rr + n * h for q in t]
    T = [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)]
    for j in range(3): T += [q for i in range(k) for q in ((1 + j * k + i, 1 + (j + 1) * k + i, 1 + (j + 1) * k + (i + 1) % k), (1 + j * k + i, 1 + (j + 1) * k + (i + 1) % k, 1 + j * k + (i + 1) % k))]
    return np.array(P), np.array(T)
def day_quai(bv, pts, rong, day=.003, noi=.0015, n=18):   # quai dép vắt trên bàn chân; pts: (x,z) hoặc (x,y,z)
    q = np.array(pts, float); s = np.linspace(0, 1, len(q)); t = np.linspace(0, 1, n); D = np.stack([np.interp(t, s, q[:, k]) for k in range(3)], 1); o = []
    for p in D: a, nn, d = bv.gan(p); o.append((a + nn * (noi + day), nn))
    A = np.array([x[0] for x in o]); N = np.array([x[1] for x in o])
    for _ in range(3): A[1:-1] = .5 * A[1:-1] + .25 * (A[2:] + A[:-2])
    t = dv(np.gradient(A, axis=0)); S = dv(np.cross(t, N)); P = np.stack([A - S * rong / 2 - N * day, A - S * rong / 2, A, A + S * rong / 2, A + S * rong / 2 - N * day], 1); P[:, 2] += N * day * .35; m = 5; T = []
    for i in range(n - 1):
        for j in range(m - 1): x = i * m + j; T += [(x, x + 1, x + m + 1), (x, x + m + 1, x + m)]
    return P.reshape(-1, 3), np.array(T)
def dep(V, s, kieu, h):
    """V: người đã đứng trên đất (y=0). s=+1 trái người (x dương). Trả [(P,T,màu)], bề dày đế."""
    ft = V[:13380]; m = (ft[:, 1] < .045 * h) & (ft[:, 0] * s > 0); q = ft[m & (ft[:, 1] < .012 * h)][:, [0, 2]]; z0, z1 = q[:, 1].min(), q[:, 1].max(); L = z1 - z0; day = .012 if kieu != 'guoc' else .022; zz = np.linspace(z0 - .006, z1 + .008, 22); A, B = [], []
    for z in zz: w = q[abs(q[:, 1] - z) < .035 * L + .004]; w = w if len(w) else q; A.append(w[:, 0].min() - .005); B.append(w[:, 0].max() + .005)
    k = lambda a: np.convolve(np.pad(a, 3, 'edge'), np.ones(7) / 7, 'valid'); A, B = k(np.array(A)), k(np.array(B)); e = np.sqrt(np.clip(1 - np.abs(np.linspace(-1, 1, 22)) ** 7, 0, 1)); c = (A + B) / 2; A = c + (A - c) * e; B = c + (B - c) * e; vien = np.vstack([np.stack([A, zz], 1), np.stack([B, zz], 1)[::-1]]); n = len(vien); g = vien.mean(0); O = []
    y = lambda p, t: (-.0005 if t else -day) + (.010 * ss(.55, 0, (p[1] - z0) / L) if kieu == 'guoc' and not t else 0)
    P = [[g[0], y(g, 1), g[1]]] + [[p[0], y(p, 1), p[1]] for p in vien] + [[p[0], y(p, 0), p[1]] for p in vien] + [[p[0], y(p, 1), p[1]] for p in vien] + [[g[0], -day, g[1]]] + [[p[0], y(p, 0), p[1]] for p in vien]; T = []
    for i in range(n): j = (i + 1) % n; T += [(0, 1 + i, 1 + j), (1 + n + i, 1 + n + j, 1 + 2 * n + j), (1 + n + i, 1 + 2 * n + j, 1 + 2 * n + i), (1 + 3 * n, 2 + 3 * n + j, 2 + 3 * n + i)]
    P = np.array(P, float); T = np.array(T); o = tam_huong(P, T); O.append((P, o, 'de')); X = lambda t, u, yy: np.array([np.interp(z0 + L * t, zz, A) * (1 - u) + np.interp(z0 + L * t, zz, B) * u, yy, z0 + L * t]); bv = Tia((ft, tam_giac([F0[i] for i in G0['body'] if m[F0[i]].all()])))
    H = .075 * h
    ngang = lambda t0, t1, r, cao: O.append((*day_quai(bv, [X(t0, 0, .0), X(t0 * .7 + t1 * .3, .12, cao * .8), X((t0 + t1) / 2, .5, cao), X(t0 * .3 + t1 * .7, .88, cao * .8), X(t1, 1, .0)], r), 'quai'))
    if kieu == 'lop': ngang(.62, .80, .013, H); ngang(.80, .62, .013, H); ngang(.40, .40, .011, H * 1.2)
    elif kieu == 'nhua': [ngang(t, t, .011, H) for t in (.60, .70, .80)]; ngang(.42, .42, .010, H * 1.2)
    elif kieu == 'guoc': ngang(.66, .66, .040, H)
    else: ngang(.60, .78, .016, H); ngang(.78, .60, .016, H)
    if kieu in ('lop', 'nhua'):
        O.append((*day_quai(bv, [X(.40, 0, .004), X(.18, 0, .035), X(.02, .5, .05 * h / 1.5), X(.18, 1, .035), X(.40, 1, .004)], .010), 'quai'))
    return O, day
def tam_huong(P, T):   # xoay mặt ra ngoài (khối lồi gần đúng)
    c = P.mean(0); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); m = ((P[T].mean(1) - c) * n * np.array([1, 3, 1])).sum(1) < 0; T = T.copy(); T[m] = T[m][:, [0, 2, 1]]; return T
def day_ra(bv, P, d, lan=3):   # đẩy điểm ra khỏi mặt vải một khoảng d
    P = np.array(P, float)
    for _ in range(lan):
        for i in range(len(P)):
            q, n, _d = bv.gan(P[i]); sd = (P[i] - q) @ n
            if sd < d: P[i] = P[i] + n * (d - sd)
    return P
def khan(bv, r, h, mau=None):
    """Khăn quàng đỏ: vòng cổ, tam giác sau lưng, nút và hai đuôi."""
    c = r.mean(0); a = np.arctan2(r[:, 0] - c[0], r[:, 2] - c[2]); i = np.argsort(a); a, q = a[i], r[i]; a = np.concatenate([[a[-1] - 2 * np.pi], a, [a[0] + 2 * np.pi]]); q = np.vstack([q[-1], q, q[0]]); B = lambda t: np.array([np.interp(t, a, q[:, k]) for k in range(3)]); M = []
    nut = bv.gan(B(0) + np.array([0, -.030 * h, .03]))[0]; nut = nut + bv.gan(nut)[1] * .010
    for s in (1, -1):   # hai bên cổ
        th = np.linspace(np.pi, .22, 26); L = []
        for t in th:
            o = np.array([np.sin(t) * s, 0, np.cos(t)]); k = ss(.9, .22, t); b = B(t * s) * (1 - k) + (nut + np.array([s * .004, .004, 0])) * k + o * .004; w = .030 * h * (1 - .62 * k); xu = o * .55 + np.array([0, -1, 0]) * (.8 + .4 * k); row = [b + np.array([0, .013 * (1 - k), 0])] + [p + np.array([0, .003, 0]) for p in buoc_di(bv, b, xu, w, 4, .0085)]; L.append(row)
        L = np.array(L); m, n = L.shape[:2]; T = [(q for q in ())]; T = []
        for x in range(m - 1):
            for y in range(n - 1): e = x * n + y; T += [(e, e + 1, e + n + 1), (e, e + n + 1, e + n)]
        M.append((L.reshape(-1, 3), np.array(T)))
    y0 = B(np.pi)[1] - .002; zz = c[2] - .3 * h; f = lambda u, v: (lambda x, y: (lambda p: p if p is not None else bv.gan(np.array([x, y, c[2] - .085 * h]))[0])(bv.ban((x, y, zz), (0, 0, 1))[0]))((u - .5) * (.17 * h * (1 - v) + .003), y0 - .010 * h * (1 - v) * (2 * u - 1) ** 2 - v * .125 * h); P, T, _ = tam_luoi(24, 16, f); Q = P.reshape(17, 25, 3)
    for _ in range(4): Q[1:-1, 1:-1] = .4 * Q[1:-1, 1:-1] + .15 * (Q[2:, 1:-1] + Q[:-2, 1:-1] + Q[1:-1, 2:] + Q[1:-1, :-2])
    M.append((day_ra(bv, Q.reshape(-1, 3), .0095), T))
    for s in (1, -1):   # đuôi khăn
        L = .115 * h; g = lambda u, v: (lambda p: bv.gan(p)[0] + bv.gan(p)[1] * (.007 + .004 * np.sin(u * 5 + v * 4 + s) ** 2))(nut + np.array([s * (.004 + v * .030 * h) + (u - .5) * (.012 + .045 * h * v * (1.15 - .75 * ss(.72, 1, v))) , -v * L * (1 - .10 * abs(u - .5)), .01])); P, T, _ = tam_luoi(6, 10, g); M.append((P, T))
    k = 10; th = np.linspace(0, np.pi, 7); P = np.array([nut + np.array([np.sin(p) * np.cos(q) * .0125, np.cos(p) * .0105, np.sin(p) * np.sin(q) * .009 + .002]) for p in th for q in np.linspace(0, 2 * np.pi, k + 1)]); T = [t for j in range(6) for i in range(k) for t in ((j * (k + 1) + i, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i), (j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1))]; M.append((P, np.array(T))); return M

# ---------- tranh chi tiết: nửa trái là mặt trước, nửa phải là mặt sau; xám 128 = giữ nguyên màu vải
class Tranh:
    def __init__(s, P, N, W=1536, H=1024):
        s.x = np.abs(P[:, 0]).max() * 1.02; s.y0, s.y1 = P[:, 1].min() - .01, P[:, 1].max() + .01; s.W, s.H = W, H; s.im = Image.new('RGB', (W, H), (128,) * 3); s.a = Image.new('L', (W, H), 255); s.d = ImageDraw.Draw(s.im, 'RGBA'); s.pm = W / 2 / (2 * s.x)
    def p(s, x, y, truoc=True): u = (x + s.x) / (2 * s.x) * .5 if truoc else .5 + (s.x - x) / (2 * s.x) * .5; return u * s.W, (s.y1 - y) / (s.y1 - s.y0) * s.H
    def uv(s, P, truoc):
        u = np.where(truoc, (P[:, 0] + s.x) / (2 * s.x) * .5, .5 + (s.x - P[:, 0]) / (2 * s.x) * .5); return np.stack([u, (s.y1 - P[:, 1]) / (s.y1 - s.y0)], 1)
    def net(s, Q, truoc=True, mau=(60, 60, 60, 150), r=1.3): s.d.line([s.p(x, y, truoc) for x, y in Q], fill=mau, width=max(1, round(r)), joint='curve')
    def chi(s, Q, truoc=True, buoc=.0042):   # đường chỉ máy
        q = np.array([s.p(x, y, truoc) for x, y in Q]); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); st = buoc * s.pm; s.d.line([tuple(a) for a in q], fill=(74, 74, 74, 95), width=2)
        for a in np.arange(0, L[-1], st): b = a + st * .58; s.d.line([tuple(np.interp(t, L, q[:, k]) for k in (0, 1)) for t in (a, min(b, L[-1]))], fill=(190, 188, 182, 210), width=1)
    def tui(s, cx, y, w, h, nap=False, truoc=True):
        a, b = cx - w / 2, cx + w / 2; Q = [(a, y), (a, y - h * .86), (a + w * .14, y - h), (b - w * .14, y - h), (b, y - h * .86), (b, y)]; bg = Image.new('L', s.im.size, 0); g = ImageDraw.Draw(bg); g.line([s.p(q[0] + .0015, q[1] - .002, truoc) for q in Q], fill=150, width=5); s.im.paste((58, 58, 58), mask=bg.filter(ImageFilter.GaussianBlur(3)).point(lambda v: v * .75)); s.net(Q, truoc, (66, 66, 66, 170), 1.6); s.chi([(q[0] + (.003 if q[0] < cx else -.003), q[1] + (.003 if q[1] < y - h / 2 else 0)) for q in Q], truoc); s.net([(a, y), (b, y)], truoc, (52, 52, 52, 200), 2.2); s.chi([(a, y - .012), (b, y - .012)], truoc)
        if nap: Q = [(a - .003, y + .012), (a - .003, y - h * .22), (cx, y - h * .36), (b + .003, y - h * .22), (b + .003, y + .012), (a - .003, y + .012)]; bg = Image.new('L', s.im.size, 0); ImageDraw.Draw(bg).line([s.p(q[0], q[1] - .003, truoc) for q in Q[1:5]], fill=200, width=6); s.im.paste((52, 52, 52), mask=bg.filter(ImageFilter.GaussianBlur(3)).point(lambda v: v * .8)); s.d.polygon([s.p(*q, truoc) for q in Q], fill=(134, 134, 134, 255), outline=(70, 70, 70, 200)); s.chi([(q[0] * .94 + cx * .06, q[1] + .004) for q in Q[1:5]], truoc)
    def va(s, cx, y, w, h, mau, truoc=True, goc=.1, rng=None):
        c, k = np.cos(goc), np.sin(goc); g = rng or np.random.default_rng(3); Q = [(cx + (a * w * c - b * h * k) / 2 + g.normal() * .003, y + (a * w * k + b * h * c) / 2 + g.normal() * .003) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; bg = Image.new('L', s.im.size, 0); ImageDraw.Draw(bg).polygon([s.p(*q, truoc) for q in Q], fill=200); s.im.paste((62, 60, 58), mask=bg.filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * .6)); s.d.polygon([s.p(*q, truoc) for q in Q], fill=(*mau, 235)); z = Q + Q[:1]
        for (x0, y0), (x1, y1) in zip(z, z[1:]):
            n = max(3, int(np.hypot(x1 - x0, y1 - y0) / .008))
            for i in range(n):
                t = (i + .5) / n; x, yy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; dx, dy = (cx - x), (y - yy); l = np.hypot(dx, dy) + 1e-6; dx, dy = dx / l * .0055, dy / l * .0055; s.d.line([s.p(x - dx * .5, yy - dy * .5, truoc), s.p(x + dx, yy + dy, truoc)], fill=(196, 188, 170, 235), width=2)
    def loang(s, hat, luc, tam=None):   # bạc và ố không đều
        g = np.random.default_rng(hat); a = np.zeros((s.H, s.W))
        for o, w in ((8, .5), (22, .3), (60, .2)): q = Image.fromarray((g.random((max(2, s.H * o // 1024), max(2, s.W * o // 1024))) * 255).astype(np.uint8)).resize((s.W, s.H), Image.BICUBIC); a += (np.asarray(q) / 255 - .5) * w
        s.nhan(1 + a * luc)
    def nhan(s, a, mau=(1, 1, 1)):
        b = np.asarray(s.im).astype(float); a = a[..., None] if a.ndim == 2 else a; s.im = Image.fromarray(np.clip(b * (1 + (a - 1) * np.array(mau)), 0, 255).astype(np.uint8)); s.d = ImageDraw.Draw(s.im, 'RGBA')
    def ban(s, y0, y1, luc, hat=5):   # lấm bẩn đậm dần từ y1 xuống y0
        g = np.random.default_rng(hat); q = np.asarray(Image.fromarray((g.random((40, 60)) * 255).astype(np.uint8)).resize((s.W, s.H), Image.BICUBIC)) / 255; y = s.y1 - np.arange(s.H) / s.H * (s.y1 - s.y0); k = ss(y1, y0, y)[:, None] * (.35 + q * 1.0) * luc; s.nhan(1 - np.stack([k * .55, k * .75, k * 1.], 2))
