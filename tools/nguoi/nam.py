"""Thế nắm hai bàn tay (cán đuốc, quai đèn, gậy; tay khum lúc đi, nắm hờ lúc chạy) cho mọi người: độ dời từng đỉnh bàn tay, ghi game/nguoi/nam.bin. python nam.py <thư mục game>"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.spatial import cKDTree
GAME = sys.argv[1]; sys.argv = [sys.argv[0], 'x', GAME]
from dung import *
NGON = {1: (22, 34, 34), 2: (60, 74, 42), 3: (62, 76, 44), 4: (64, 78, 46), 5: (66, 76, 46)}
def phap_dinh(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P)
    for i in range(3): np.add.at(N, T[:, i], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def mot(id):
    D = DO[id]; c = dict(NV[id]); h = c.pop('h'); mat_ = {'dan': 'suu', 'ba45': 'khach'}.get(id, id); V = than(**c).astype(float); b = V[:13380]; V *= h / np.ptp(b[:, 1]); V = phong_dau(V, id); V, G = nan_dau(V, mat_, id); he = he_so(); A = []
    for g in (None, NGON):
        q = khep_chan(tha_ngon(V, g), .075 if D['quan']['ong'] < 1 else .06)
        if g is None: dy = q[:13380, 1].min()
        q[:, 1] -= dy; p, JK = ha_tay(q); A.append(p[:13380]); w0 = JK['L'][2]
    T = tam_giac([F0[i] for i in G0['body']]); N = [phap_dinh(p, T) for p in A]; hb = he['ngonL']; tam = lambda p, f, j: (p * hb[(f - 1) * 3 + j][:13380, None]).sum(0) / hb[(f - 1) * 3 + j][:13380].sum()
    P = A[1]; k = np.mean([tam(P, f, 0) for f in (2, 3, 4, 5)], 0); C = np.mean([tam(P, f, j) for f in (2, 3, 4, 5) for j in (0, 1, 2)], 0); f = k - w0; f /= np.linalg.norm(f); s = tam(P, 2, 0) - tam(P, 5, 0); s -= f * (s @ f); s /= np.linalg.norm(s); p = C - k; p -= f * (p @ f) + s * (p @ s); p /= np.linalg.norm(p)
    raw = open(f'{GAME}/nguoi/{id}.bin', 'rb').read(); L = int(np.frombuffer(raw, np.uint32, 1)[0]); H = json.loads(raw[4:4 + L]); o = 4 + L; ra = None; dep = np.array([0, H['xuong']['wR'][1] - w0[1], 0]); A = [q + dep for q in A]; C = C + dep   # đế dép nâng người lên
    for i, m in enumerate(H['mon']):
        if not m['ma'].startswith('da:') or m['ma'] == 'da:dau': continue
        n = m['nv']; Q = np.frombuffer(raw, np.uint16, n * 3, o + m['P']).reshape(-1, 3) / 65535 * m['sc'] + m['lo']; J = np.frombuffer(raw, np.uint8, n * 4, o + m['J']).reshape(-1, 4); W = np.frombuffer(raw, np.uint8, n * 4, o + m['W']).reshape(-1, 4); gop = []
        for xg, dau in (('wR', 1), ('wL', -1)):   # tay trái: soi gương tay phải
            tay = (W * (J == IX[xg])).sum(1) > 60
            if tay.sum() < 100: continue
            g3 = np.array([dau, 1, 1]); co = np.flatnonzero(he['banL'][:13380] > .2); ix = np.flatnonzero(tay); d, e = cKDTree(A[0][co] * g3).query(Q[ix], k=3); w = 1 / (d + 1e-5) ** 2; w /= w.sum(1, keepdims=True)
            dP = ((A[1] - A[0])[co][e] * w[..., None]).sum(1) * g3; dN = ((N[1] - N[0])[co][e] * w[..., None]).sum(1) * g3; g = np.linalg.norm(dP, axis=1) > 2e-4; gop.append((ix[g], dP[g], dN[g], d[:, 0].max())); print('  ', xg, int(g.sum()), 'đỉnh, sai', round(d[:, 0].max() * 1000, 2), 'mm', 'x', Q[ix][:, 0].min().round(2), Q[ix][:, 0].max().round(2))
        if gop: ra = (i, n, *[np.concatenate([q[j] for q in gop]) for j in range(3)], max(q[3] for q in gop))
    i, n, ix, dP, dN, sai = ra; sP = float(np.abs(dP).max()); print(id, 'đỉnh', len(ix), 'sai', round(sai * 1000, 2), 'mm', 'dời', round(sP * 1000), 'mm', 'c', np.round(C - H['xuong']['wR'], 3), 's', np.round(s, 2), 'p', np.round(p, 2))
    return dict(mon=i, n=len(ix), sP=round(sP, 6), c=[round(float(v), 5) for v in C - H['xuong']['wR']], s=[round(float(v), 4) for v in s], p=[round(float(v), 4) for v in p], f=[round(float(v), 4) for v in f]), ix.astype(np.uint16), np.round(dP / sP * 32767).astype(np.int16), np.round(np.clip(dN / 2, -1, 1) * 127).astype(np.int8)
hd, buf = {}, bytearray()
for id in sorted(DO):
    if not os.path.exists(f'{GAME}/nguoi/{id}.bin'): continue
    e, *a = mot(id); e['o'] = []
    for q in a:
        while len(buf) % 4: buf.append(0)
        e['o'].append(len(buf)); buf.extend(q.tobytes())
    hd[id] = e
j = json.dumps(hd, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(f'{GAME}/nguoi/nam.bin', 'wb').write(np.uint32(len(j)).tobytes() + j + bytes(buf)); print('nam.bin', (len(j) + len(buf)) // 1024, 'KB')
