"""Hai việc sau khi dựng người, chạy lại nhiều lần cũng được: python lapmieng.py game/nguoi/*.bin
1. Xoá dấu "trong miệng" ghi nhầm lên cổ và gáy: chỉ giữ mảng nối liền với môi.
2. Lùi hàm răng dưới vào trong, để khi há, cười, chụm môi răng không đâm qua da cằm."""
import json, struct, sys
import numpy as np
XEM = '-x' in sys.argv


def sua(f):
    b = bytearray(open(f, 'rb').read()); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n].decode()); o = 4 + n; tong = 0
    for m in H['mon']:
        if m['ma'] != 'da:dau': continue
        N = m['nv']; P = np.frombuffer(b, np.uint16, N * 3, o + m['P']).reshape(-1, 3).astype(int); C = np.frombuffer(b, np.uint8, N * 4, o + m['C']).reshape(-1, 4)
        I = np.frombuffer(b, np.uint16 if N < 65536 else np.uint32, m['nt'] * 3, o + m['I']).reshape(-1, 3).astype(int)
        _, w = np.unique(P, axis=0, return_inverse=True); w = w.ravel(); g = np.zeros(w.max() + 1, bool); np.logical_or.at(g, w, C[:, 1] > 0)
        cha = np.arange(len(g))
        def goc(a):
            while cha[a] != a: cha[a] = cha[cha[a]]; a = cha[a]
            return a
        for t in w[I]:
            for a, c in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                if g[a] and g[c]:
                    a, c = goc(a), goc(c)
                    if a != c: cha[a] = c
        R = np.array([goc(a) for a in range(len(g))])[w]; co = C[:, 1] > 0; X = (P / 65535 * np.array(m['sc']) + np.array(m['lo']) - np.array(H['dau']['e'])) / H['dau']['k']; bo = np.zeros(N, bool)
        for r in np.unique(R[co]):  # giữ khoang miệng, hai lỗ mũi, hốc mắt; còn lại là da cổ, gáy, cằm
            q = co & (R == r); x = X[q]; giu = q.sum() > 250 or (abs(x[:, 0]).max() < .07 and x[:, 1].min() > -.15) or x[:, 1].min() > -.06
            if XEM: print('  ', H['id'], int(q.sum()), 'x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % (x[:, 0].min(), x[:, 0].max(), x[:, 1].min(), x[:, 1].max(), x[:, 2].min(), x[:, 2].max()), 'giữ' if giu else 'xoá')
            if not giu: bo |= q
        tong += int(bo.sum()); print(H['id'], 'xoá', int(bo.sum()), 'giữ', int((co & ~bo).sum()))
        for j in np.nonzero(bo)[0]: b[o + m['C'] + j * 4 + 1] = 0
    if tong: open(f, 'wb').write(b)


def rang(f, le=.012):
    b = bytearray(open(f, 'rb').read()); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n].decode()); o = 4 + n; k = H['dau']['k']
    vt = lambda m: np.frombuffer(b, np.uint16, m['nv'] * 3, o + m['P']).reshape(-1, 3) / 65535 * np.array(m['sc']) + np.array(m['lo'])
    hd = lambda m, q: np.frombuffer(b, np.int8, m['nv'] * 4, o + m['M'][q][0]).reshape(-1, 4)[:, :3] / 127 * m['M'][q][1] if q in m.get('M', {}) else np.zeros((m['nv'], 3))
    D = next((m for m in H['mon'] if m['ma'] == 'da:dau'), None); R = next((m for m in H['mon'] if m['ma'] == 'rang'), None)
    if not D or not R or 'M' not in R: return
    P, Q = vt(D), vt(R); hO = hd(R, 'O'); duoi = np.abs(hO).sum(1) > 0; C = np.frombuffer(b, np.uint8, D['nv'] * 4, o + D['C']).reshape(-1, 4); I = np.frombuffer(b, np.uint16 if D['nv'] < 65536 else np.uint32, D['nt'] * 3, o + D['I']).reshape(-1, 3).astype(int)
    c = Q[duoi].mean(0); gan = (np.abs(P[I].mean(1) - c) < np.array([.16, .22, .30]) * k).all(1) & ~(C[I, 1] > 0).any(1); I = I[gan]; lui = 0.
    for O in (0, .35, .7, 1):
        for r in (0, 1):
            for w in (0, 1):
                for mb in (0, 1):
                    p = P + hd(D, 'O') * O + hd(D, 'R') * r + hd(D, 'W') * w + hd(D, 'B') * mb; a, u, v = (p[I[:, i]] for i in range(3)); d = (u[:, 0] - a[:, 0]) * (v[:, 1] - a[:, 1]) - (v[:, 0] - a[:, 0]) * (u[:, 1] - a[:, 1]); ok = d > 1e-10
                    for t in (Q + hO * O)[duoi]:
                        s = ((t[0] - a[:, 0]) * (v[:, 1] - a[:, 1]) - (v[:, 0] - a[:, 0]) * (t[1] - a[:, 1])) / np.where(ok, d, 1); z = ((u[:, 0] - a[:, 0]) * (t[1] - a[:, 1]) - (t[0] - a[:, 0]) * (u[:, 1] - a[:, 1])) / np.where(ok, d, 1); q = ok & (s >= 0) & (z >= 0) & (s + z <= 1)
                        if q.any(): lui = max(lui, t[2] - (a[q, 2] + s[q] * (u[q, 2] - a[q, 2]) + z[q] * (v[q, 2] - a[q, 2])).max() + le * k)
    print(H['id'], 'lùi răng dưới %.1f mm' % (lui * 1000))
    if lui < 2e-4 or XEM: return
    Q[duoi, 2] -= lui; lo, sc = Q.min(0), np.maximum(np.ptp(Q, axis=0), 1e-6); b[o + R['P']:o + R['P'] + R['nv'] * 6] = np.round((Q - lo) / sc * 65535).astype('<u2').tobytes(); R['lo'], R['sc'] = [round(float(x), 6) for x in lo], [round(float(x), 6) for x in sc]
    j = json.dumps(H, ensure_ascii=False, separators=(',', ':')).encode(); j += b' ' * (-(4 + len(j)) % 4); open(f, 'wb').write(struct.pack('<I', len(j)) + j + b[o:])


if __name__ == '__main__':
    for f in sys.argv[1:]:
        if f != '-x': sua(f); rang(f)
