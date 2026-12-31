"""Xoá dấu "trong miệng" ghi nhầm lên cổ và gáy: chỉ giữ mảng nối liền với môi. Chạy: python lapmieng.py game/nguoi/*.bin"""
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


if __name__ == '__main__':
    for f in sys.argv[1:]:
        if f != '-x': sua(f)
