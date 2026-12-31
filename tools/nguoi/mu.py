"""Mũ cối, mũ lưỡi trai vải, khăn vấn, quai nón. Dựng theo số đo mũ thật (mét), ướm vào đúng đầu từng người."""
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
from lap import *
PI = np.pi; UP = np.array([0, 1., 0])
def nhieu(seed, n=6, f=(1, 7)):   # nhiễu trơn tuần hoàn theo góc, đổi dần theo cao: nếp vải
    g = np.random.default_rng(seed); K = [(int(g.integers(*f)), g.uniform(0, 6.3), g.uniform(-3, 3), g.uniform(.4, 1)) for _ in range(n)]
    return lambda a, v: sum(w * np.sin(k * a + p + q * v) for k, p, q, w in K) / n
class Khung:   # hệ trục của mũ: gốc giữa vòng đầu, x ngang, y vuông góc mặt vành, z ra trước
    def __init__(s, D, yt, ys, ho):
        V = D.V; b = np.unique(D.T); W = D.W; yy = np.array([ys + (yt - ys) * (np.clip((z + .55) / .75, 0, 1)) for z in W[b][:, 2]]); q = b[(np.abs(W[b][:, 1] - yy) < .05) & ~D.tai[b]]
        zt = V[q][np.abs(W[q][:, 0]) < .12][:, 2].max(); zs = V[q][np.abs(W[q][:, 0]) < .12][:, 2].min(); xm = np.abs(V[q][:, 0]).max(); e, k = D.e, D.k
        y1, y0 = e[1] + yt * k, e[1] + ys * k; th = np.arctan2(y1 - y0, zt - zs); s.c = np.array([0, (y1 + y0) / 2, (zt + zs) / 2]); s.R = np.array([[1, 0, 0], [0, np.cos(th), -np.sin(th)], [0, np.sin(th), np.cos(th)]]).T
        s.R = np.stack([[1, 0, 0], [0, np.cos(th), -np.sin(th)], [0, np.sin(th), np.cos(th)]]); s.a = xm + ho; s.b = np.hypot(zt - zs, y1 - y0) / 2 + ho; s.dinh = ((V[b] - s.c) @ s.R.T)[:, 1].max()
        s.tr = lambda P: ((V[b] - s.c) @ s.R.T)
    def ra(s, P): return np.asarray(P, float) @ s.R + s.c
    def vao(s, P): return (np.asarray(P, float) - s.c) @ s.R.T
    def oval(s, t, f=1., them=0.):   # sọ người: hai bên hơi dẹt, sau rộng hơn trước
        r = np.stack([np.sin(t) * (1 + .035 * -np.cos(t)), np.cos(t)], -1); p = (np.abs(r) ** 1.0) * np.sign(r); return p * [s.a * f + them, s.b * f + them]
def xoay_mat(ten, mat, P, T, UV, C=None, ngoai=None):   # quay mặt ra ngoài so với điểm tâm
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    if (n * (P[T].mean(1) - ngoai)).sum() < 0: T = T[:, [0, 2, 1]]
    return mon(ten, mat, P, T, 'head', UV, C)
def kin(m, nu, nv):   # khâu pháp tuyến hai mép của lưới kín theo u
    n = m['N'].reshape(nv + 1, nu + 1, 3); a = dv(n[:, 0] + n[:, -1]); n[:, 0] = n[:, -1] = a; m['N'] = n.reshape(-1, 3); return m
def vai_ct(ten, ve, w=2048, h=1024, out=None):   # ảnh chi tiết: 128 là trung tính, chỉ nổi, đường may lõm, vết bẩn
    im = Image.new('L', (w, h), 128); ve(ImageDraw.Draw(im), im); im = im.filter(ImageFilter.GaussianBlur(.6)); f = f'{ten}.webp'; im.convert('RGB').save(os.path.join(out, 'nguoi', f), quality=88); return f
def chi(d, L, sang=172, toi=96, buoc=11, dai_=7, w=3):   # đường chỉ khâu dọc theo L
    L = np.asarray(L, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]); at = lambda q: tuple(np.array([np.interp(q, s, L[:, k]) for k in (0, 1)]))
    d.line([tuple(p) for p in L], fill=toi, width=w + 2); q = 0
    while q < s[-1]: d.line([at(q), at(min(q + dai_, s[-1]))], fill=sang, width=w); q += buoc
def loang(im, seed, n=90, ds=(-26, 14), r=(20, 150), vung=None):   # vết ố, bạc nắng
    g = np.random.default_rng(seed); w, h = im.size; x0, y0, x1, y1 = vung or (0, 0, w, h); A = np.zeros((h // 8, w // 8), np.float32); yy, xx = np.mgrid[0:h // 8, 0:w // 8] * 8.
    for _ in range(n): x, y, R = g.uniform(x0, x1), g.uniform(y0, y1), g.uniform(*r); dx = np.abs(xx - x); dx = np.minimum(dx, w - dx); A += g.uniform(*ds) * np.exp(-(dx ** 2 + (yy - y) ** 2) / (R * R * .5))
    a = np.asarray(im, np.float32) + np.asarray(Image.fromarray(A).resize((w, h), Image.BICUBIC)); im.paste(Image.fromarray(np.clip(a, 20, 235).astype(np.uint8)))
def tia_toc(tc, K, D, ho=.010):   # tóc nằm trong mũ thì bỏ, mép mũ không bị tóc đâm xuyên
    o = []
    for m in tc:
        if m['mat'] == 'long': y = K.vao(m['P'])[:, 1]; m['C'][:, 3] *= ss(ho, -.010, y) ** 1.0; o.append(m)
        elif m['mat'] == 'the': continue
        else: o.append(m)
    return o

# ------------------------------------------------------------------ mũ cối
def mu_coi(D, tc, out, mat='vai:muCoi:5c6442:'):
    K = Khung(D, .205, .035, .0095); H = K.dinh + .024; M = []; nu = 96; t = np.linspace(-PI, PI, nu + 1); u = t / (2 * PI) + .5
    # ảnh: chỏm v 0–.5, mặt trên vành .5–.68, mặt dưới .70–.88, đai .90–1
    def ve(d, im):
        W, Y = im.size; loang(im, 3, 120, (-20, 13), (30, 170)); d = ImageDraw.Draw(im)
        for i in range(6):   # sáu múi vải, hai hàng chỉ kẹp đường may
            x = (i + .5) / 6 * W; d.line([(x, 0), (x, Y * .5)], fill=70, width=5)
            for s in (-9, 9): chi(d, [(x + s, 0), (x + s, Y * .5)], 158, 112, 13, 8, 2)
        for v, c in ((.515, 1), (.545, 1), (.575, 1), (.605, 1), (.660, 0), (.715, 0), (.76, 0), (.80, 0), (.84, 0)): chi(d, [(0, Y * v), (W, Y * v)], 156, 110, 14, 8, 2)
        d.rectangle([0, Y * .672, W, Y * .70], fill=112)
        for v in (.915, .985): chi(d, [(0, Y * v), (W, Y * v)], 160, 104, 12, 8, 2)
        for x in (.25, .75):   # lỗ thông hơi hai bên
            for dx in (-.018, .018): X, Z = (x + dx) * W, Y * .30; d.ellipse([X - 11, Z - 11, X + 11, Z + 11], fill=170); d.ellipse([X - 6, Z - 6, X + 6, Z + 6], fill=18)
        a = np.asarray(im, np.float32); yy = np.linspace(0, 1, Y)[:, None]; a = a * (1 - .20 * ss(.10, .0, yy) - .16 * (yy > .69) * (yy < .89)) + 9 * ss(.25, .5, yy) * (yy < .5); im.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
    f = vai_ct('mu_coi', ve, out=out); mat += f
    mong = nhieu(5, 7, (2, 9)); tk = K.ra([0, H * .35, 0])
    # chỏm: gần thẳng đứng ở chân rồi vòm tròn, sau gáy phồng hơn
    nv = 26; P = []; UV = []; day = .0100
    for j in range(nv + 1):
        v = j / nv; q = np.sin(v * PI / 2) ** 1.12; r = max(0., 1 - q ** 2.28) ** (1 / 2.05); xz = K.oval(t, r) * [1, 1]; y = day + (H - day) * q; xz[:, 1] -= .006 * q * (1 - .4 * q); chan = .0045 * np.exp(-((y - day) / .006) ** 1.) ; xz = xz * (1 + chan / K.a); m_ = 1 + .0045 * mong(t, v * 3) * r
        P.append(K.ra(np.stack([xz[:, 0] * m_, np.full(nu + 1, y), xz[:, 1] * m_], 1))); UV.append(np.stack([u, np.full(nu + 1, v * .5)], 1))
    luoi = lambda R, U: (np.vstack(R), np.array([q for j in range(len(R) - 1) for i in range(nu) for q in ((j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1), (j * (nu + 1) + i, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i))]), np.vstack(U))
    M.append(kin(xoay_mat('mu', mat, *luoi(P, UV), ngoai=tk), nu, nv))
    # vành: trước 4,6 cm, hai bên 3,6, sau 5,8; chúc xuống, mép cuốn dày
    c = np.cos(t); rong = .036 + .011 * np.clip(c, 0, 1) ** 1.6 + .021 * np.clip(-c, 0, 1) ** 1.5; ha = .0215 + .003 * np.clip(c, 0, 1) + .010 * np.clip(-c, 0, 1); huong = dv(K.oval(t) * [1 / K.a ** 2, 1 / K.b ** 2]); goc = K.oval(t)
    lon = 1 + .012 * nhieu(8, 5, (2, 6))(t, 0); vong = lambda k, y0: K.ra(np.stack([goc[:, 0] + huong[:, 0] * rong * k * lon, y0 + day - ha * (max(k, 0) ** 1.35), goc[:, 1] + huong[:, 1] * rong * k * lon], 1))
    P, UV = [], []
    for k, y, v in [(q, 0, .5 + .17 * q) for q in (-.04, .06, .16, .28, .42, .56, .70, .82, .91, .965)] + [(.99, -.0006, .674), (1.0, -.0020, .682), (.99, -.0036, .69), (.955, -.0042, .702)] + [(q, -.0040, .88 - .18 * q) for q in (.90, .78, .62, .45, .28, .12, .0, -.10)]: P.append(vong(k, y)); UV.append(np.stack([u, np.full(nu + 1, v)], 1))
    P, T, UV = luoi(P, UV); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[:, [0, 2, 1]] if (n[:nu * 8] @ K.R[1]).sum() < 0 else T; M.append(kin(mon('mu', mat, P, T, 'head', UV), nu, len(P) // (nu + 1) - 1))
    # đai vải quanh chân chỏm, hơi nhăn
    P, UV = [], []; md = nhieu(11, 6, (3, 14))
    for x, y, v in ((-.0005, .0105, .90), (.0030, .0108, .905), (.0037, .0125, .915), (.0036, .0190, .94), (.0034, .0270, .97), (.0032, .0312, .985), (.0024, .0322, .995), (-.0005, .0318, 1.)):
        q = np.clip((y - day) / (H - day), 0, 1); r = (1 - q ** 2.28) ** (1 / 2.05); xz = K.oval(t, r) + huong * (x + .0007 * md(t, y * 160)[:, None] * (x > .001)); xz[:, 1] -= .006 * q; P.append(K.ra(np.stack([xz[:, 0], y + .0008 * md(t + .4, y * 90), xz[:, 1]], 1))); UV.append(np.stack([u, np.full(nu + 1, v)], 1))
    M.append(kin(xoay_mat('mu', mat, *luoi(P, UV), ngoai=tk), nu, 7))
    # cúc chỏm bọc vải
    dinh = K.ra([0, H, -.0035]); P, T, UV = tam_luoi(20, 7, lambda a, v: dinh + np.array([np.sin(a * 2 * PI) * .0105 * np.cos(v * PI / 2) ** .7, 0, np.cos(a * 2 * PI) * .0105 * np.cos(v * PI / 2) ** .7]) @ K.R + K.R[1] * (-.0015 + .0062 * np.sin(v * PI / 2))); UV = UV * [.04, .04] + [.06, .30]; M.append(xoay_mat('mu', mat, P, T, UV, ngoai=dinh))
    # quai da vắt ngang trước chỏm, nút tán hai bên, khoá nhỏ
    ta = np.linspace(-PI * .53, PI * .53, 60); y = .0185 + .0125 * np.cos(ta) ** 2 * (np.abs(ta) < PI / 2) - .0045 * (1 - np.cos(ta)) * 0; q = np.clip((y - day) / (H - day), 0, 1); r = ((1 - q ** 2.28) ** (1 / 2.05))[:, None]; hg = dv(K.oval(ta) * [1 / K.a ** 2, 1 / K.b ** 2]); xz = K.oval(ta) * r + hg * .0052; L = K.ra(np.stack([xz[:, 0], y, xz[:, 1] - .006 * q], 1)); N3 = np.stack([hg[:, 0], np.full(60, .16), hg[:, 1]], 1) @ K.R
    M += dai_day(L, N3, .0100, .0016, 'mau:2b1a10:.3', 'quai')
    for sg in (-1, 1):
        p = K.ra(np.append(K.oval(np.array([sg * PI * .53])), 0)[[0, 2, 1]] * [1, 0, 1] + [0, .0185, 0]); n = np.array([sg, 0, -.05]) @ K.R; M.append(cuc(p + n * .0050, n, .0068, .0022, 'mau:6d6a4a:.3'))
    i = 41; M += khoa(L[i], dv(L[i + 1] - L[i - 1]), dv(N3[i]), .0135, .0125, 'mau:8c7d52:.2')
    return tia_toc(tc, K, D) + M
def cuc(p, n, r, day, mat, k=16):   # nút tròn dẹt
    n = dv(n); X = dv(np.cross(n, [.1, 1, .2])); Y = np.cross(n, X); P, T, UV = tam_luoi(k, 5, lambda a, v: p + (X * np.cos(a * 2 * PI) + Y * np.sin(a * 2 * PI)) * r * np.cos(v * PI / 2) ** .6 + n * day * np.sin(v * PI / 2)); return xoay_mat('cuc', mat, P, T, None, ngoai=p - n * .002)
def dai_day(L, N, w, day, mat, ten, UVv=None, M=None):   # dải có bề dày: mặt ngoài phẳng, hai mép bo
    t = dv(np.gradient(L, axis=0)); S = dv(np.cross(t, N)); N = dv(np.cross(S, t)); w = np.broadcast_to(w, len(L)); H = [(-.5, -1), (-.5, -.1), (-.44, 0), (0, .06), (.44, 0), (.5, -.1), (.5, -1)]; m = len(H); P = np.array([L[j] + S[j] * w[j] * a + N[j] * day * b for j in range(len(L)) for a, b in H]); T = np.array([q for j in range(len(L) - 1) for i in range(m - 1) for q in ((j * m + i, j * m + i + 1, (j + 1) * m + i + 1), (j * m + i, (j + 1) * m + i + 1, (j + 1) * m + i))])
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); g = np.repeat(np.repeat((N[:-1] + N[1:]) / 2, m - 1, 0), 2, 0); T = T[:, [0, 2, 1]] if (n * g).sum() < 0 else T; o = mon(ten, mat, P, T, 'head'); return [o]
def khoa(p, t, n, w, h, mat):   # khoá kim loại hình khung
    s = np.cross(n, t); G = np.array([p + n * .0014 + s * np.sign(np.cos(a)) * min(1, abs(np.cos(a)) * 1.35) * w / 2 + t * np.sign(np.sin(a)) * min(1, abs(np.sin(a)) * 1.35) * h / 2 for a in np.linspace(0, 2 * PI, 25)]); P, T, UV = ong(G, .0010, 6); return [mon('khoa', mat, P, T, 'head')]

# ------------------------------------------------------------------ mũ vải lưỡi trai: đai, thân mềm, đỉnh xẹp, lưỡi trai may nhiều hàng chỉ
def mu_vai(D, tc, out, mat='vai:muVai:59623f:'):
    K = Khung(D, .185, -.045, .0075); M = []; nu = 108; t = np.linspace(-PI, PI, nu + 1); u = t / (2 * PI) + .5; c = np.cos(t)
    def ve(d, im):
        W, Y = im.size; loang(im, 21, 150, (-22, 16), (24, 150)); d = ImageDraw.Draw(im)
        for x in (.5 - .17, .5 + .17, .035): d.line([(x * W, 0), (x * W, Y * .40)], fill=74, width=5); [chi(d, [(x * W + s, 0), (x * W + s, Y * .40)], 160, 108, 12, 8, 2) for s in (-9, 9)]
        for v in (.405, .455): chi(d, [(0, Y * v), (W, Y * v)], 162, 104, 12, 8, 2)
        d.line([(0, Y * .43), (W, Y * .43)], fill=66, width=6)
        for q in (.30, .52, .72, .87): chi(d, [(W * x, Y * (.62 + .18 * q)) for x in np.linspace(0, 1, 40)], 168, 104, 13, 8, 2)
        for v in (.905, .985): chi(d, [(0, Y * v), (W, Y * v)], 162, 104, 12, 8, 2)
        for x in (.235, .765):
            for dx in (-.013, .013): X, Z = (x + dx) * W, Y * .24; d.ellipse([X - 11, Z - 11, X + 11, Z + 11], fill=176); d.ellipse([X - 6, Z - 6, X + 6, Z + 6], fill=18)
        a = np.asarray(im, np.float32); yy = np.linspace(0, 1, Y)[:, None]; xx = np.linspace(0, 1, W)[None]; mh = np.exp(-((xx - .5) / .16) ** 2) * np.exp(-((yy - .925) / .05) ** 2); a = a * (1 - .30 * mh - .10 * (yy > .88)) * (1 - .12 * ((yy > .81) & (yy < .88))) + 8 * ((yy > .43) & (yy < .60)); im.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
    mat += vai_ct('mu_vai', ve, out=out); tk = K.ra([0, .045, 0]); n1, n2, n3 = nhieu(31, 8, (2, 9)), nhieu(33, 9, (5, 17)), nhieu(37, 7, (1, 5)); huong = dv(K.oval(t) * [1 / K.a ** 2, 1 / K.b ** 2])
    truoc = np.clip(c, 0, 1); HT = K.dinh + .0075; cao = HT * (.665 + .105 * truoc ** 1.1 - .035 * np.clip(-c, 0, 1)) + .0030 * n3(t, 0)   # trước đứng, sau thấp dần
    luoi = lambda R, U: (np.vstack(R), np.array([q for j in range(len(R) - 1) for i in range(nu) for q in ((j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1), (j * (nu + 1) + i, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i))]), np.vstack(U))
    # thân từ đai lên tới đường may đỉnh, vải chùng gập nhẹ trên đai
    P, UV = [], []; nv = 22
    for j in range(nv + 1):
        v = j / nv; y = .026 + (cao - .026) * v; phong_ = .0075 * np.sin(np.clip(v, 0, 1) * PI) ** .7 * (1 - .45 * truoc) + .0078 * v; gap = .0040 * np.exp(-((v - .13) / .10) ** 2) * (1 - .6 * truoc); nep = (.0040 * n1(t, v * 3.) + .0026 * n2(t, v * 5)) * np.sin(v * PI) ** .5 * (1 - .45 * truoc); f = 1 - .035 * v ** 3
        xz = K.oval(t, 1) * np.array([f, 1 - .040 * v ** 2])[None] + huong * (phong_ + gap + nep)[:, None]; xz[:, 1] -= .004 * v; P.append(K.ra(np.stack([xz[:, 0], y, xz[:, 1]], 1))); UV.append(np.stack([u, np.full(nu + 1, .40 * (1 - v) if False else .40 * v)], 1))
    mep = P[-1].copy(); M.append(kin(xoay_mat('mu', mat, *luoi(P, UV), ngoai=tk), nu, nv))
    # đỉnh: từ đường may cuốn vào, xẹp lõm giữa
    P, UV = [], []; tam = K.vao(mep).mean(0); q0 = K.vao(mep)
    for j, r in enumerate((1.0, .985, .955, .90, .80, .66, .50, .33, .16, .0)):
        p = tam * [1, 0, 1] + (q0 - tam) * [r, 0, r]; nep = (.0034 * n1(t + 1, r * 4) + .0022 * n2(t, r * 6)) * r * (r < .99); w_ = ss(1., .0, r); p[:, 1] = q0[:, 1] * (1 - w_) + max(HT + .002, tam[1]) * w_ + .0105 * np.sqrt(max(0, 1 - r ** 2)) * r + nep; P.append(K.ra(p)); a = t; UV.append(np.stack([.12 + .10 * r * np.sin(a), .52 + .075 * r * np.cos(a)], 1))
    M.append(kin(xoay_mat('mu', mat, *luoi(P, UV), ngoai=tk), nu, 9))
    G = mep[::1] + (dv(mep - K.ra(tam)) * .0004); Px, Tx, Ux = ong(G, .00135, 7); M.append(mon('mu', mat, Px, Tx, 'head', Ux * [0, 0] + [.5, .52]))   # sợi viền đường may
    # đai mũ
    P, UV = [], []; ydai = lambda y: y
    for x, y, v in ((-.0042, .0010, .885), (-.0030, -.0004, .89), (.0008, .0002, .895), (.0016, .0020, .905), (.0018, .0100, .935), (.0020, .0200, .965), (.0020, .0270, .985), (.0006, .0288, .998), (-.0035, .0285, 1.)):
        xz = K.oval(t) + huong * (x + .0006 * n2(t, y * 120)[:, None] * (x > .001)); P.append(K.ra(np.stack([xz[:, 0], y + 0 * t, xz[:, 1]], 1))); UV.append(np.stack([u, np.full(nu + 1, v)], 1))
    M.append(kin(xoay_mat('mu', mat, *luoi(P, UV), ngoai=tk), nu, 8))
    # lưỡi trai: cong ngang, chúc xuống, bắt đầu từ trong đai nên không hở
    A = np.radians(74); nx, nz = 48, 12; hz = lambda s_: np.maximum(1 - np.abs(s_) ** 2.2, 0) ** .95
    def luoi_trai(s_, k):   # s_ -1..1 theo mép đai, k 0..1 ra trước
        a = s_ * A; g = K.oval(np.array([a]))[0]; h = dv(np.array([K.oval(np.array([a]))[0] * [1 / K.a ** 2, 1 / K.b ** 2]]))[0]; h = dv(h * .45 + np.array([.0, .62])); L = .062 * hz(s_); q = g + h * (L * k) - h * (.0022 + .0030 * abs(s_) ** 8); return q[0], .0020 - .0205 * k ** 1.15 * hz(s_) - .020 * np.sin(abs(a)) ** 2.2 * k * hz(s_) - .0010, q[1]
    for mt in (0, 1):
        P = []; UV = []
        for j in range(nz + 1):
            for i in range(nx + 1):
                k = j / nz; s_ = (i / nx) * 2 - 1; x, y, z = luoi_trai(s_, k); bo = .0014 * np.sqrt(max(0, 1 - (max(0, k - .93) / .07) ** 2)); P.append(K.ra([x, y + (bo if mt == 0 else -bo), z])); UV.append((.5 + s_ * .34, (.62 + .18 * k) if mt == 0 else (.815 + .06 * k)))
        P = np.array(P); T = np.array([q for j in range(nz) for i in range(nx) for q in ((j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1), (j * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i))]); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[:, [0, 2, 1]] if ((n @ K.R[1]).sum() < 0) == (mt == 0) else T; M.append(mon('mu', mat, P, T, 'head', np.array(UV)))
    Gv = np.array([K.ra(luoi_trai(s_, 1.)) for s_ in np.linspace(-1, 1, 60)]); Px, Tx, Ux = ong(Gv, .0019, 7); M.append(mon('mu', mat, Px, Tx, 'head', Ux * [0, 0] + [.5, .70]))   # viền mép lưỡi trai
    return tia_toc(tc, K, D) + M

# ------------------------------------------------------------------ khăn vấn: cuộn vải quấn xoắn, mép vải chồng lên nhau, đuôi khăn giắt sau tai
def khan_van(D, r=.0132, vong=12, mat='vai:khanNhung:1a1417:'):
    O = []; m = 216; k = 30; ph = np.linspace(0, 2 * PI, m + 1); L = []
    for a in ph:
        el = np.radians(15 + 32 * np.cos(a)); d = np.array([np.sin(a) * np.cos(el), np.sin(el), np.cos(a) * np.cos(el)]); p, d = D.diem(d); L.append(p + d * r * .60)
    L = np.array(L); L[-1] = L[0]
    for _ in range(26): Q = L[:-1]; Q = .5 * Q + .25 * (np.roll(Q, 1, 0) + np.roll(Q, -1, 0)); L = np.vstack([Q, Q[:1]])
    t = dv(np.roll(L[:-1], -1, 0) - np.roll(L[:-1], 1, 0)); t = np.vstack([t, t[:1]]); o = dv(L - D.c); o = dv(o - t * (o * t).sum(1, keepdims=True)); b = np.cross(t, o); n1 = nhieu(41, 6, (2, 9)); P = []; C = []
    to = r * (1 + .10 * (1 - np.cos(ph)) / 2 + .06 * n1(ph, 0))
    for j in range(m + 1):
        for i in range(k + 1):
            a = i / k * 2 * PI; f = (i / k + j / m * vong + .035 * np.sin(j * .31) + .05 * np.sin(a * 2 + j * .07)) % 1; ch = ss(0, .10, f) * (1 - ss(.10, 1.0, f) * .75) * .105; nh = .016 * np.sin(5 * a + j / m * 2 * PI * vong * 2.) + .010 * np.sin(9 * a - j * .35); q = to[j] * (.90 + ch + nh); P.append(L[j] + o[j] * np.cos(a) * q * .92 + b[j] * np.sin(a) * q * 1.20); C.append(1 - .55 * (1 - ss(0, .07, f)) - .25 * ss(.88, 1., f))
    P = np.array(P); T = np.array([q for j in range(m) for i in range(k) for q in ((j * (k + 1) + i, (j + 1) * (k + 1) + i + 1, j * (k + 1) + i + 1), (j * (k + 1) + i, (j + 1) * (k + 1) + i, (j + 1) * (k + 1) + i + 1))]); cc = np.repeat(L, k + 1, 0)
    if ((P[T].mean(1) - cc[T].mean(1)) * np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])).sum() < 0: T = T[:, [0, 2, 1]]
    c4 = np.ones((len(P), 4)); c4[:, :3] = np.array(C)[:, None]; M = mon('khan', mat, P, T, 'head', None, c4); n = M['N'].reshape(m + 1, k + 1, 3); a = dv(n[:, 0] + n[:, -1]); n[:, 0] = n[:, -1] = a; a = dv(n[0] + n[-1]); n[0] = n[-1] = a; M['N'] = n.reshape(-1, 3); O.append(M)
    j = int(m * .36); g = np.array([L[j] + o[j] * r * (.80 - .25 * x) + t[j] * .030 * (x - .2) - b[j] * (.004 + .020 * x) * (1 if (b[j] @ UP) > 0 else -1) + t[j] * .002 * np.sin(x * 9) for x in np.linspace(0, 1, 9)]); O += dai_day(g, np.repeat([o[j]], 9, 0), np.interp(np.linspace(0, 1, 9), [0, .3, 1], [.012, .017, .010]), .0022, mat, 'khan')
    return O

# ------------------------------------------------------------------ quai nón: từ trong lòng nón, áp má, vòng dưới cằm
def quai_non(D, H_O, mau, rong=.0155, bam=(.112, .062)):
    e, k, V = D.e, D.k, D.V; o0 = e + k * np.array([0, -.10, -.20]); pts = []
    zt = lambda y: np.interp((y - e[1]) / k, [-.52, -.30, .10, .5], [-.10, -.165, -.215, -.235]) * k + e[2]
    for a in np.radians(np.linspace(-112, 112, 90)):
        d2 = np.array([np.sin(a), -np.cos(a)]); y = o0[1]
        for _ in range(3):   # điểm da ngoài cùng trong mặt phẳng quai
            p = np.array([d2[0] * .3, o0[1] + d2[1] * .3, zt(y)]); h, n = D.bv_full.ban(p, np.array([-d2[0], -d2[1], 0]))
            if h is None: break
            y = h[1]
        if h is not None: pts.append(h[:2] + d2 * .0022)
    pts = np.array(pts); bx, by = bam; gan_ = np.array([[-bx, e[1] + by], [bx, e[1] + by]]); A = np.vstack([gan_, pts])
    # bao lồi phía dưới, từ điểm buộc trái sang phải
    S = A[np.lexsort((A[:, 1], A[:, 0]))]; hull = []
    for p in S:
        while len(hull) > 1 and (lambda a, b: a[0] * b[1] - a[1] * b[0])(hull[-1] - hull[-2], p - hull[-2]) <= 0: hull.pop()
        hull.append(p)
    hull = np.array(hull); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(hull, axis=0), axis=1))]); n = 72; q = np.linspace(0, s[-1], n); L2 = np.stack([np.interp(q, s, hull[:, i]) for i in (0, 1)], 1)
    for _ in range(5): L2[1:-1] = .5 * L2[1:-1] + .25 * (L2[2:] + L2[:-2])
    L = np.stack([L2[:, 0], L2[:, 1], [zt(y) for y in L2[:, 1]]], 1); t = dv(np.gradient(L, axis=0)); N = np.stack([t[:, 1], -t[:, 0], 0 * t[:, 0]], 1); N *= np.sign((N * (L - o0)).sum(1, keepdims=True)); nh = nhieu(int(k * 1e5), 7, (3, 26)); L += N * (.0016 + .0011 * np.abs(nh(q / s[-1] * 6.28, 0)))[:, None]; L[:, 2] += .0016 * nh(q / s[-1] * 3.1, 1); w = rong * (1 + .22 * nh(q / s[-1] * 5., 2) - .30 * np.exp(-((q - q.mean()) / .02) ** 2))
    M = dai_day(L, N, w, .0011, f'vai:quaiNon:{mau}:', 'quaiNon')[0]; g = D.V[:13380]; ng = D.N[:13380, 2]; O = np.zeros_like(M['P'])
    if H_O is not None:
        for i, p in enumerate(L):
            j = np.argmin(np.linalg.norm(g - p, axis=1)); O[i * 7:i * 7 + 7] = H_O[j]
        X = O.reshape(-1, 7, 3)
        for _ in range(12): X[1:-1] = .5 * X[1:-1] + .25 * (X[2:] + X[:-2])
        M['M'] = {'O': X.reshape(-1, 3)}
    return [M]
