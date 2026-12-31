"""Cắt may và cho vải rơi bằng mô phỏng vải của Blender."""
import bpy, bmesh, numpy as np, time
from mathutils import Vector, bvhtree
from coso import *
B2 = lambda p: (p[0], -p[2], p[1])            # trục trò chơi -> Blender
def ra(co): a = np.array(co, float).reshape(-1, 3); return np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
def luoi(ten, V, F):
    me = bpy.data.meshes.new(ten); me.from_pydata([B2(p) for p in np.asarray(V).tolist()], [], [list(map(int, f)) for f in F]); me.update(); o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); return o
def toa(o): a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return ra(a)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class NoiSuy:   # lấy trọng số cho điểm bất kỳ từ bề mặt người
    def __init__(s, V, nhom):
        fs = [F0[i] for g in nhom for i in G0[g]]; s.T = np.array([t for f in fs for t in ([f[0], f[1], f[2]], [f[0], f[2], f[3]])[:len(f) - 2]]); s.V = V; s.b = bvhtree.BVHTree.FromPolygons([tuple(p) for p in V.tolist()], s.T.tolist())
    def __call__(s, X, W):
        out = {k: np.zeros(len(X), np.float32) for k in W}
        for i, p in enumerate(X.tolist()):
            q, n, f, d = s.b.find_nearest(Vector(p)); t = s.T[f]; a, b, c = s.V[t]; v0, v1, v2 = b - a, c - a, np.array(q) - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; m = d00 * d11 - d01 * d01 or 1e-12; v = (d11 * d20 - d01 * d21) / m; w = (d00 * d21 - d01 * d20) / m; u = 1 - v - w
            for k in W: out[k][i] = u * W[k][t[0]] + v * W[k][t[1]] + w * W[k][t[2]]
        return out
def min_trong(W, E, n, lan=6):
    for k in W:
        x = W[k].astype(float)
        for _ in range(lan):
            s = np.zeros(n); c = np.zeros(n); np.add.at(s, E[:, 0], x[E[:, 1]]); np.add.at(s, E[:, 1], x[E[:, 0]]); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1); x = .5 * x + .5 * s / np.maximum(c, 1)
        W[k] = np.clip(x, 0, 1)
    return W

def la_nhe(P, E, X, V, kieu):   # là phẳng chỗ vải vò quá mức
    L0 = np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1); L1 = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1); d = np.zeros(len(P)); np.maximum.at(d, E[:, 0], np.abs(L1 / np.maximum(L0, 1e-5) - 1)); np.maximum.at(d, E[:, 1], np.abs(L1 / np.maximum(L0, 1e-5) - 1)); c = np.bincount(E.ravel(), minlength=len(P)); w = np.clip((d - .25) * 2.2, .06, 1)
    for _ in range(3):
        m = w.copy(); np.maximum.at(m, E[:, 0], w[E[:, 1]] * .8); np.maximum.at(m, E[:, 1], w[E[:, 0]] * .8); w = m
    for _ in range(9):
        s = np.zeros_like(P); np.add.at(s, E[:, 0], P[E[:, 1]]); np.add.at(s, E[:, 1], P[E[:, 0]]); P = P + (s / np.maximum(c, 1)[:, None] - P) * (w * .55 * (c > 2))[:, None]
    return P
def cat(V, kieu, o):
    """Trả bmesh món đồ ở dáng gốc. o: số đo."""
    bm = bmesh.new(); vs = {}
    for f in (F0[i] for i in G0['helper-tights']):
        for i in f:
            if i not in vs: vs[i] = bm.verts.new(B2(V[i].tolist()))
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bm.normal_update(); c = sum((v.co for v in bm.verts), Vector()) / len(bm.verts)
    if sum((v.co - Vector((0, c.y, v.co.z))).dot(v.normal) * (abs(v.co.x) < .1 * o['h']) for v in bm.verts) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    def bo(p, n, tay=None):   # bỏ phần phía n (tay: chỉ xét mặt thuộc cánh tay ấy)
        g = bm.verts[:] + bm.edges[:] + bm.faces[:]
        if tay is not None:
            fs = [f for f in bm.faces if (Vector(f.calc_center_median()) - Vector(B2(tay[0]))).dot(Vector(B2(tay[1]))) > 0 and f.calc_center_median().x * tay[2] > tay[3](ra(f.calc_center_median())[0][1])]; g = list({q for f in fs for q in list(f.verts) + list(f.edges)} ) + fs
        bmesh.ops.bisect_plane(bm, geom=g, plane_co=B2(p), plane_no=B2(n), clear_outer=True, dist=1e-5)
    J = {n: tam_khop(V, n) for n in ('neck', 'l-shoulder', 'r-shoulder', 'l-elbow', 'r-elbow', 'l-hand', 'r-hand', 'l-upper-leg', 'r-upper-leg', 'l-knee', 'r-knee', 'l-ankle', 'r-ankle', 'pelvis', 'spine-3')}; h = o['h']
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True, smooth=.6)
    if kieu == 'ao':
        yh = J['l-upper-leg'][1] + .012 * h; bo([0, yh, 0], [0, -1, 0])
        c = J['neck'] + np.array([0, o.get('co_y', .014) * h, .0]); bo(c, [0, 1, o.get('co_nghieng', .5)])
        for s, sg in (('l', 1), ('r', -1)):
            S, E, H = J[s + '-shoulder'], J[s + '-elbow'], J[s + '-hand']; t = o['tay']
            if t <= 0:   # áo may ô: khoét nách
                bo(S + np.array([sg * o.get('nach', -.012) * h, 0, 0]), [sg, -.10, 0])
            else:
                P, d = (S + (E - S) * t, E - S) if t <= 1 else (E + (H - E) * (t - 1), H - E); P0 = S + (E - S) * .25; dd = (E - S) / np.linalg.norm(E - S)
                gh = lambda y, S=S, E=E: abs(np.interp(y, [E[1], S[1]], [E[0], S[0]])) - .062 * h     # ranh giới thân / tay
                bo(P, d, (P0, dd, sg, gh))
    else:
        yl = J['l-upper-leg'][1] + o.get('cap', .055) * h; bo([0, yl, 0], [0, 1, 0])
        for s in 'lr':
            U, K, A = J[s + '-upper-leg'], J[s + '-knee'], J[s + '-ankle']; t = o['ong']; p = U + (K - U) * t if t <= 1 else K + (A - K) * (t - 1); bo(p, [0, -1, 0]); break
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=2e-4); bm.normal_update()
    X = ra([v.co for v in bm.verts]); Nn = ra([v.normal for v in bm.verts])
    if kieu == 'ao':
        q = NoiSuy(V, ['helper-tights'])(X, {'L': he_so()['tayL'], 'R': he_so()['tayR']}); tay = ss(.12, .85, q['L'] + q['R']); yv = J['spine-3'][1]; yn = J['l-shoulder'][1] - .085 * h
        e = o.get('noi', .012); X2 = X + Nn * (e * (1 - tay) * (.35 + .65 * ss(J['neck'][1], yn, X[:, 1])) + tay * o.get('noi_tay', .012))[:, None]
        # thân suông: dưới nách rộng bằng ngực trở xuống
        T = tay < .2; ref = np.abs(X2[T & (np.abs(X[:, 1] - yn) < .02 * h)]); Wc = ref[:, 0].max() * o.get('suong', 1.03); zf = X2[T & (np.abs(X[:, 1] - yn) < .03 * h)][:, 2]; zc = (zf.max() + zf.min()) / 2; Dc = (zf.max() - zf.min()) / 2 * o.get('suong', 1.03)
        ys = np.linspace(X[:, 1].min() - 1e-3, yn, 14)
        wb, zb1, zb0 = [], [], []
        for y in ys:
            q = X2[T & (np.abs(X2[:, 1] - y) < .02 * h)]; wb.append(np.abs(q[:, 0]).max()); zb1.append(q[:, 2].max()); zb0.append(q[:, 2].min())
        s = 1 - ss(yn - .10 * h, yn, X[:, 1]); s[~T] = 0
        fw = np.maximum(1, Wc / np.interp(X[:, 1], ys, wb)); X2[:, 0] *= 1 + (fw - 1) * s; f1 = np.maximum(1, (zc + Dc) / np.maximum(.03, np.interp(X[:, 1], ys, zb1))); f0 = np.maximum(1, (zc - Dc) / np.minimum(-.03, np.interp(X[:, 1], ys, zb0)))
        X2[:, 2] *= np.where(X2[:, 2] > 0, 1 + (np.minimum(f1, 1.5) - 1) * s * .8, 1 + (np.minimum(f0, 1.5) - 1) * s * .6)
    else:
        X2 = X + Nn * o.get('noi', .010); yk = J['l-knee'][1]; yu = J['l-upper-leg'][1]
        for s, sg in (('l', 1), ('r', -1)):
            U, K, A = J[s + '-upper-leg'], J[s + '-knee'], J[s + '-ankle']; m = (np.sign(X[:, 0]) == sg) & (X[:, 1] < yu - .02 * h); y = X[m][:, 1]
            cx = np.where(y > yk, np.interp(y, [yk, yu], [K[0], U[0]]), np.interp(y, [A[1], yk], [A[0], K[0]])); cz = np.where(y > yk, np.interp(y, [yk, yu], [K[2], U[2]]), np.interp(y, [A[1], yk], [A[2], K[2]]))
            d = X2[m][:, [0, 2]] - np.stack([cx, cz], 1); r = np.linalg.norm(d, axis=1); R = o['rong'] * h; k = ss(yu - .02 * h, yu - .13 * h, y); r2 = np.maximum(r, r + (R - r) * k); P = X2[m]; P[:, 0] = cx + d[:, 0] / r * r2; P[:, 2] = cz + d[:, 1] / r * r2
            P[:, 0] = np.where(sg * P[:, 0] < .004, sg * .004, P[:, 0]); X2[m] = P
    for v, p in zip(bm.verts, X2.tolist()): v.co = B2(p)
    if kieu == 'ao' and o.get('dai', 0) > 0:   # nối thêm vạt
        ring = [e for e in bm.edges if e.is_boundary and all(abs(v.co.z - (J['l-upper-leg'][1] + .012 * h)) < .02 * h for v in e.verts)]; n = max(2, round(o['dai'] * h / .016)); buoc = o['dai'] * h / n
        for i in range(n):
            r = bmesh.ops.extrude_edge_only(bm, edges=ring); nv = [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]; ring = [g for g in r['geom'] if isinstance(g, bmesh.types.BMEdge) and all(v in nv for v in g.verts)]
            for v in nv: v.co.z -= buoc; k = 1 + o.get('xoe', .02) * buoc / .05; v.co.x *= k; v.co.y *= k
    bm.normal_update(); return bm, J

def roi(V, bm, o, kieu, va_cham=(), khung=44):
    """Cho vải rơi trong lúc tay hạ xuống. V: thân đã ra mét. Trả đỉnh, mặt."""
    S = bpy.context.scene; bf = [F0[i] for i in G0['body']]; nb = 13380
    if kieu != 'ao': wt = he_so()['tayL'] + he_so()['tayR']; bf = [f for f in bf if wt[f].max() < .3]; khung = 26
    body = luoi('than', V[:nb], bf); body.shape_key_add(name='g'); n = 7; h0 = 6; h1 = khung - 14
    for i in range(1, n + 1):
        P, _ = ha_tay(V, i / n); k = body.shape_key_add(name=f'k{i}'); k.data.foreach_set('co', np.stack([P[:nb, 0], -P[:nb, 2], P[:nb, 1]], 1).ravel())
        f = h0 + (h1 - h0) * i / n; d = (h1 - h0) / n
        for ff, v in ((f - d, 0), (f, 1), (f + d, 0 if i < n else 1)): k.value = v; k.keyframe_insert('value', frame=ff)
    for a in body.data.shape_keys.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
        for q in a.keyframe_points: q.interpolation = 'LINEAR'
    def cung(ob, day=.004): ob.modifiers.new('c', 'COLLISION'); ob.collision.thickness_outer = day; ob.collision.cloth_friction = 8; ob.collision.use_culling = False
    cung(body); them = []
    for (P, F) in va_cham: q = luoi('lot', P, F); cung(q, .003); them.append(q)
    me = bpy.data.meshes.new('vai'); bm.to_mesh(me); ao = bpy.data.objects.new('vai', me); S.collection.objects.link(ao); X = toa(ao); J = {q: tam_khop(V, q) for q in ('neck', 'l-upper-leg', 'l-shoulder')}
    g = ao.vertex_groups.new(name='ghim'); h = o['h']
    if kieu == 'ao': w = ss(J['neck'][1] - .055 * h, J['neck'][1] - .012 * h, X[:, 1] + .42 * (X[:, 2] - J['neck'][2])) * (np.abs(X[:, 0]) < .075 * h)
    else: w = ss(J['l-upper-leg'][1] + o.get('cap', .055) * h - .022 * h, J['l-upper-leg'][1] + o.get('cap', .055) * h - .010 * h, X[:, 1])
    for i, k in enumerate(w):
        if k > .01: g.add([i], float(k), 'REPLACE')
    c = ao.modifiers.new('v', 'CLOTH'); s = c.settings; s.quality = o.get('ky', 6); s.mass = o.get('nang', .18); s.tension_stiffness = s.compression_stiffness = 22; s.shear_stiffness = 8; s.bending_stiffness = o.get('cung', .12); s.tension_damping = s.compression_damping = 8; s.air_damping = 2; s.vertex_group_mass = 'ghim'; s.pin_stiffness = 1
    c.collision_settings.collision_quality = 3; c.collision_settings.distance_min = .003; c.collision_settings.use_self_collision = bool(o.get('tu_cham', 0)); c.point_cache.frame_start = 1; c.point_cache.frame_end = khung
    S.frame_start = 1; S.frame_end = khung
    for f in range(1, khung + 1): S.frame_set(f)
    e = ao.evaluated_get(bpy.context.evaluated_depsgraph_get()); P = np.empty(len(e.data.vertices) * 3); e.data.vertices.foreach_get('co', P); P = ra(P); F = [list(p.vertices) for p in me.polygons]
    for q in [body, ao] + them: bpy.data.objects.remove(q)
    E = np.array(list({tuple(sorted((f[i], f[(i + 1) % len(f)]))) for f in F for i in range(len(f))})); P = la_nhe(P, E, X, V, kieu)
    return P, F, X
