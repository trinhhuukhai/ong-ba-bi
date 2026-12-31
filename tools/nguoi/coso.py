"""Cơ thể người từ lưới gốc MakeHuman (CC0). Trục: x sang trái người, y lên, z ra trước. Đơn vị mét."""
import gzip, json, os, functools
import numpy as np
D = os.environ.get('MPFB', '/tmp/claude-0/s/877566639566/scratchpad/blender/mpfb') + '/src/mpfb/data/'

def doc_obj():
    V, T, F, FT, G = [], [], [], [], {}
    g = None
    for l in open(D + '3dobjs/base.obj'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': T.append([float(x) for x in p[1:3]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f':
            q = [x.split('/') for x in p[1:]]
            G.setdefault(g, []).append(len(F)); F.append([int(x[0]) - 1 for x in q]); FT.append([int(x[1]) - 1 for x in q])
    return np.array(V, np.float32), np.array(T, np.float32), F, FT, G
V0, T0, F0, FT0, G0 = doc_obj()
NHOM = json.load(open(D + 'mesh_metadata/basemesh_vertex_groups.json'))

@functools.lru_cache(None)
def dich(ten):
    i, d = [], []
    for l in gzip.open(D + 'targets/' + ten + '.target.gz', 'rt'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': i.append(int(p[0])); d.append([float(x) for x in p[1:]])
    return np.array(i, int), np.array(d, np.float32).reshape(-1, 3)
def cong(V, ten, w):
    if abs(w) < 1e-4: return
    i, d = dich(ten); V[i] += d * w

def _pha(v, moc):  # moc: [(giá trị, tên)...]
    for (a, x), (b, y) in zip(moc, moc[1:]):
        if v <= b: k = (v - a) / (b - a); return [(x, 1 - k), (y, k)]
    return [(moc[-1][1], 1)]
def nam_tuoi(y): return (y - 1) / 24 * .5 if y < 25 else .5 + (y - 25) / 65 * .5

def than(tuoi=25, nam=1., co=.5, can=.5, cao=.5, ti_le=.5, mat={}):
    """Trả về toàn bộ 19158 đỉnh, đơn vị gốc (1 = 1 dm)."""
    V = V0.copy(); A = _pha(nam_tuoi(tuoi), [(0, 'baby'), (.1875, 'child'), (.5, 'young'), (1, 'old')])
    S = [('male', nam), ('female', 1 - nam)]; M = _pha(co, [(0, 'minmuscle'), (.5, 'averagemuscle'), (1, 'maxmuscle')]); W = _pha(can, [(0, 'minweight'), (.5, 'averageweight'), (1, 'maxweight')])
    for s, a in S:
        for g, b in A:
            cong(V, f'macrodetails/asian-{s}-{g}', a * b)
            for m, c in M:
                for w, d in W:
                    k = a * b * c * d
                    if k < 1e-4: continue
                    cong(V, f'macrodetails/universal-{s}-{g}-{m}-{w}', k)
                    h = (cao - .5) * 2; cong(V, f'macrodetails/height/{s}-{g}-{m}-{w}-{"max" if h > 0 else "min"}height', k * abs(h))
                    q = (ti_le - .5) * 2; cong(V, f'macrodetails/proportions/{s}-{g}-{m}-{w}-{"ideal" if q > 0 else "uncommon"}proportions', k * abs(q))
    for t, w in mat.items():
        for q in ([t.replace('l-', 'l-', 1), t.replace('/l-', '/r-', 1)] if '/l-' in t else [t]): cong(V, q, w)
    return V

def nhom_dinh(*ten):
    o = np.zeros(len(V0), bool)
    for t in ten:
        for r in NHOM[t]: o[r[0]:r[1] + 1] = True
    return o
def tam_khop(V, ten):
    f = G0['joint-' + ten]; return V[sorted({v for i in f for v in F0[i]})].mean(0)

CAN = json.load(open(D + 'rigs/standard/weights.default.json'))['weights']
def can_xuong(ten):
    w = np.zeros(len(V0), np.float32)
    for t in ten:
        for i, k in CAN.get(t, []): w[i] += k
    return w
def xoay(truc, goc):
    a = np.asarray(truc, float); a = a / np.linalg.norm(a); c, s = np.cos(goc), np.sin(goc); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + s * K + (1 - c) * K @ K

# ---------- hạ tay từ dáng chữ A xuống xuôi thân
HE = {}
def he_so():
    if HE: return HE
    TAY = ('upperarm', 'lowerarm', 'wrist', 'finger', 'metacarpal'); CANG = ('lowerarm', 'wrist', 'finger', 'metacarpal')
    for s in 'LR':
        HE['tay' + s] = can_xuong([k for k in CAN if k.startswith(TAY) and k.endswith('.' + s)])
        HE['cang' + s] = can_xuong([k for k in CAN if k.startswith(CANG) and k.endswith('.' + s)])
        HE['ban' + s] = can_xuong([k for k in CAN if k.startswith(('wrist', 'finger', 'metacarpal')) and k.endswith('.' + s)])
        HE['dui' + s] = can_xuong([k for k in CAN if k.startswith('upperleg') and k.endswith('.' + s)])
        HE['ong' + s] = can_xuong([k for k in CAN if k.startswith('lowerleg') and k.endswith('.' + s)])
        HE['chan' + s] = can_xuong([k for k in CAN if k.startswith(('foot', 'toe')) and k.endswith('.' + s)])
        HE['ngon' + s] = [can_xuong([k for k in CAN if k.startswith(f'finger{f}-{j}') and k.endswith('.' + s)]) for f in range(1, 6) for j in range(1, 4)]
    HE['co'] = .2 * can_xuong(['neck01']) + .5 * can_xuong(['neck02']) + .8 * can_xuong(['neck03'])
    HE['dau'] = can_xuong([k for k in CAN if not k.startswith(('breast', 'clavicle', 'shoulder', 'finger', 'foot', 'lowerarm', 'lowerleg', 'metacarpal', 'neck', 'pelvis', 'root', 'spine', 'toe', 'upperarm', 'upperleg', 'wrist'))]) + HE['co']
    return HE
def _quay(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); c = np.cross(a, b); n = np.linalg.norm(c)
    return (c / n if n > 1e-6 else np.array([0, 0, 1.])), float(np.arctan2(n, a @ b))
def ha_tay(V, k=1., goc=.17, w=None, X=None):
    """k=0 dáng gốc, k=1 tay xuôi. V: 19158 đỉnh (lấy khớp). X,w: điểm khác và trọng số của nó (vd áo)."""
    h = he_so(); X = V if X is None else X; O = X.astype(np.float64).copy(); JK = {}
    for s, sg in (('L', 1), ('R', -1)):
        n = s.lower(); S, E, H = (tam_khop(V, f'{n}-{q}').astype(float) for q in ('shoulder', 'elbow', 'hand')); wt = w['tay' + s] if w else h['tay' + s]; wc = w['cang' + s] if w else h['cang' + s]
        ax, g = _quay(E - S, np.array([sg * np.sin(goc), -np.cos(goc), -.02])); R1 = xoay(ax, g * k)
        d2 = R1 @ (H - E); ax2, g2 = _quay(d2, np.array([sg * np.sin(goc * .55), -np.cos(goc * .55), .16])); R2 = xoay(ax2, g2 * k)
        P1 = (X - S) @ R1.T + S; E1 = R1 @ (E - S) + S; P2 = (P1 - E1) @ R2.T + E1
        wt = np.clip(wt, 0, 1)[:, None]; wc = np.clip(wc, 0, 1)[:, None]; O += (P1 - X) * (wt - wc) + (P2 - X) * wc; JK[s] = (S, E1, R2 @ (R1 @ (H - E)) + E1)
    return O, JK

def khep_chan(V, goc=.055):
    """Khép hai chân lại một chút cho dáng đứng tự nhiên."""
    h = he_so(); O = V.astype(np.float64).copy()
    for s, sg in (('L', 1), ('R', -1)):
        n = s.lower(); U, A = tam_khop(V, n + '-upper-leg').astype(float), tam_khop(V, n + '-ankle').astype(float); R = xoay([0, 0, 1], -sg * goc); w = np.clip(h['dui' + s] + h['ong' + s] + h['chan' + s], 0, 1)[:, None]; P = (V - U) @ R.T + U; A2 = R @ (A - U) + U; wc = np.clip(h['chan' + s], 0, 1)[:, None]; Q = V - A + A2; O += (P - V) * (w - wc) + (Q - V) * wc
    return O

def tha_ngon(V, G=None):
    """Ngón tay hơi co, khép tự nhiên (làm ở dáng gốc)."""
    h = he_so(); O = V.astype(np.float64).copy(); G = G or {1: (4, 9, 10), 2: (10, 14, 8), 3: (13, 18, 10), 4: (17, 20, 12), 5: (19, 20, 12)}
    for s, sg in (('L', 1), ('R', -1)):
        n = s.lower(); w0 = tam_khop(V, n + '-hand').astype(float); K = {f: [tam_khop(V, f'{n}-finger-{f}-{j}').astype(float) for j in range(1, 5)] for f in range(1, 6)}
        up = np.cross(K[2][0] - w0, K[5][0] - w0); up /= np.linalg.norm(up); up *= np.sign(up[1])   # lưng bàn tay
        mid = K[3][3] - K[3][0]; mid /= np.linalg.norm(mid)
        for f in range(1, 6):
            W = [h['ngon' + s][(f - 1) * 3 + j] for j in range(3)]; J = [q.copy() for q in K[f]]; d = J[3] - J[0]; d /= np.linalg.norm(d); P = O.copy()
            ax = np.cross(up, d); ax /= np.linalg.norm(ax)
            if f == 1: ax = np.cross(K[2][0] - K[1][1], d); ax /= np.linalg.norm(ax); ax *= -1
            khep = 0 if f in (1, 3) else np.arcsin(np.clip(np.cross(d, mid) @ up, -1, 1)) * .75
            for j in range(3):
                R = xoay(ax, np.radians(G[f][j])); R = R @ xoay(up, khep) if j == 0 else R; c = np.clip(sum(W[j:]), 0, 1)[:, None]; P = P + ((P - J[j]) @ R.T + J[j] - P) * c
                for q in range(j + 1, 4): J[q] = R @ (J[q] - J[j]) + J[j]
            O = P
    return O
