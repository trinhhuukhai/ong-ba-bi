"""Render nhánh lá (có nền trong suốt) cho tán cây: nhãn, xoan, đa. Từng lá là một mặt cong thật, gân vẽ bằng numpy.
Cách chạy: <python có bpy> canh.py <thư mục ra> [loài…]   →  laNhan.webp, laXoan.webp, laDa.webp (nhánh, nhìn gần), tanNhan.webp, tanXoan.webp, tanTre.webp (cả chùm tán, nhìn xa)"""
import sys, math, os, random, tempfile
import numpy as np, bpy
from mathutils import Vector, Matrix
from PIL import Image
ra = sys.argv[1]; chon = sys.argv[2:] or ['laNhan', 'laXoan', 'laDa', 'tanNhan', 'tanXoan', 'tanTre']; tam = tempfile.mkdtemp()

def anh_la(ten, goc, gan, so_gan, rang=0, seed=1):
    """ảnh một chiếc lá: u ngang, v dọc; kênh A là hình lá"""
    H, W = 512, 256; v, u = np.mgrid[0:H, 0:W]; v = 1 - (v + .5) / H; u = (u + .5) / W * 2 - 1
    r = np.random.default_rng(seed)
    rong = np.sin(np.pi * np.clip(v, 0, 1) ** .80) ** .85 * np.where(v > .72, 1 - .55 * ((v - .72) / .28) ** 1.6, 1)
    if rang: rong = rong * (1 - .10 * np.abs(((v * rang) % 1) - .15))
    a = np.clip((rong * .96 - np.abs(u)) * 60, 0, 1)
    mid = np.exp(-(u / .035) ** 2) * (1 - v * .6)
    t = (v - np.abs(u) * .42) * so_gan; ven = np.exp(-(((t % 1) - .5) / .09) ** 2) * (np.abs(u) < rong * .92)
    phong = .5 + .5 * np.cos(((t % 1) - .5) * 2 * np.pi)
    n = np.zeros((H, W))
    for k in (8, 24, 64):
        g = r.random((k * 2 + 2, k + 2)); im = Image.fromarray((g * 255).astype('uint8')).resize((W, H), Image.BICUBIC); n += np.asarray(im) / 255. / 3
    c = np.array(goc)[None, None] * (.80 + .34 * n + .10 * phong)[..., None]
    c = c * (1 - (.55 * mid + .24 * ven)[..., None]) + np.array(gan)[None, None] * (.55 * mid + .24 * ven)[..., None]
    c *= (1 - .18 * np.clip(np.abs(u) / np.maximum(rong, .05), 0, 1) ** 6)[..., None]
    o = np.dstack([np.clip(c, 0, 1), a]); p = f'{tam}/{ten}.png'; Image.fromarray((o * 255).astype('uint8')).save(p); return p

def vat_lieu(ten, p):
    m = bpy.data.materials.new(ten); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .62; b.inputs['Specular IOR Level'].default_value = .25
    i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(p); at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'mau'; x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
    t.links.new(i.outputs[0], x.inputs[6]); t.links.new(at.outputs[0], x.inputs[7]); t.links.new(x.outputs[2], b.inputs['Base Color']); t.links.new(i.outputs[1], b.inputs['Alpha']); return m

class Luoi:
    def __init__(s): s.V = []; s.F = []; s.U = []; s.C = []; s.M = []
    def la(s, p, d, n, L, W, mau, uon=.35, gap=.30, m=0):
        d = d.normalized(); n = (n - d * n.dot(d)).normalized(); e = d.cross(n); N = 7; K = 4; o = len(s.V)
        for j in range(N + 1):
            v = j / N; a = uon * v; q = p + d * (L * v * math.cos(a * .6)) - n * (L * v * math.sin(a) * .8)
            for i in range(K + 1):
                u = i / K * 2 - 1; s.V.append(q + e * (u * W / 2 * math.cos(gap)) + n * (abs(u) * W / 2 * math.sin(gap))); s.U.append((i / K, v)); s.C.append(mau)
        for j in range(N):
            for i in range(K): a = o + j * (K + 1) + i; s.F.append((a, a + 1, a + K + 2, a + K + 1)); s.M.append(m)
    def ong(s, P, R, mau, m=1):
        o = len(s.V); k = 6
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = t.cross(Vector((0, 0, 1))); a = a.normalized() if a.length > 1e-4 else Vector((1, 0, 0)); b = t.cross(a)
            for j in range(k): w = j / k * math.tau; s.V.append(p + (a * math.cos(w) + b * math.sin(w)) * R[i]); s.U.append((.5, .5)); s.C.append(mau)
        for i in range(len(P) - 1):
            for j in range(k): s.F.append((o + i * k + j, o + i * k + (j + 1) % k, o + (i + 1) * k + (j + 1) % k, o + (i + 1) * k + j)); s.M.append(m)

Z = Vector((0, 0, 1))
def duong(p, d, L, n, cong, r):  # đường cong phẳng quay dần, chúc xuống theo -z nhẹ
    P = [p.copy()]; a = math.atan2(d.y, d.x); z = d.z
    for i in range(n): a += cong / n; z -= .035; q = Vector((math.cos(a), math.sin(a), z)).normalized(); P.append(P[-1] + q * (L / n))
    return P
def nghieng(r, m=.6): return (Z + Vector((r.uniform(-m, m), r.uniform(-m, m), 0))).normalized()

def nhan(G, r):
    # vài nhánh ngắn, mỗi nhánh nhiều lá kép lông chim 3-5 đôi
    than = duong(Vector((0, -.40, 0)), Vector((0, 1, .05)), .52, 8, .10, r); G.ong(than, [.007 - .0005 * i for i in range(9)], (.17, .13, .08, 1))
    for i in range(17):
        k = 1 + i * 7.6 / 17; q = than[int(k)].lerp(than[min(8, int(k) + 1)], k % 1); s = 1 if i % 2 else -1; g = math.pi / 2 + s * (1.30 - .075 * i + r.uniform(-.18, .18)) * (1 if i < 15 else .5); z = r.uniform(-.06, .22)
        L = r.uniform(.25, .36) * (1.08 - .018 * i); P = duong(q, Vector((math.cos(g), math.sin(g), z)), L, 8, r.uniform(-.35, .35) - s * .10, r); G.ong(P, [.0028] * 9, (.24, .30, .09, 1))
        non = r.random() < .16; mau0 = (1.35, 1.32, .70) if non else (1, 1, 1)
        for e in range(2, 9, 1 if r.random() < .3 else 2):
            t = (P[min(e + 1, 8)] - P[e - 1]).normalized(); w = math.atan2(t.y, t.x)
            for h in (-1, 1):
                a = w + h * r.uniform(.75, 1.08); c = r.uniform(.78, 1.16); G.la(P[e], Vector((math.cos(a), math.sin(a), r.uniform(-.35, .12))), nghieng(r), r.uniform(.105, .150), r.uniform(.036, .048), (mau0[0] * c, mau0[1] * c, mau0[2] * c, 1), r.uniform(.2, .7), r.uniform(.15, .45))
        t = P[8] - P[7]; G.la(P[8], t, nghieng(r), .135, .046, (*mau0, 1), .4, .3)

def xoan(G, r):
    than = duong(Vector((0, -.42, 0)), Vector((0, 1, .05)), .30, 5, .1, r); G.ong(than, [.010 - .0008 * i for i in range(6)], (.20, .15, .10, 1))
    for i in range(9):
        q = than[min(5, 1 + i // 2)]; s = 1 if i % 2 else -1; g = math.pi / 2 + s * (1.45 - .17 * i + r.uniform(-.1, .1)); L = r.uniform(.44, .56); P = duong(q, Vector((math.cos(g), math.sin(g), .15)), L, 10, -s * r.uniform(.1, .5), r); G.ong(P, [.0032] * 11, (.30, .34, .11, 1)); c0 = r.uniform(.85, 1.15); non = (1.18, 1.15, .75) if r.random() < .22 else (1, 1, 1)
        for e in range(2, 11, 2):
            t = (P[min(e + 1, 10)] - P[e - 1]).normalized(); w = math.atan2(t.y, t.x)
            for h in ((-1, 1) if e < 10 else (0,)):
                a = w + h * r.uniform(.85, 1.1); l2 = (.165 - .006 * e) * r.uniform(.85, 1.15); Q = duong(P[e], Vector((math.cos(a), math.sin(a), r.uniform(-.2, .15))), l2, 6, r.uniform(-.2, .2), r); G.ong(Q, [.0016] * 7, (.32, .38, .12, 1))
                for f in (2, 4, 6):
                    t2 = (Q[min(f + 1, 6)] - Q[f - 1]).normalized(); w2 = math.atan2(t2.y, t2.x)
                    for h2 in ((-1, 1) if f < 6 else (-1, 0, 1)):
                        b = w2 + h2 * r.uniform(.6, .9); c = c0 * r.uniform(.82, 1.14); G.la(Q[f], Vector((math.cos(b), math.sin(b), r.uniform(-.3, .1))), nghieng(r, .5), r.uniform(.046, .066), r.uniform(.019, .025), (non[0] * c, non[1] * c, non[2] * c, 1), r.uniform(.1, .6), .25)

def da(G, r):
    goc = duong(Vector((0, -.42, 0)), Vector((0, 1, .05)), .34, 6, .05, r); G.ong(goc, [.012 - .001 * i for i in range(7)], (.24, .21, .15, 1))
    for i in range(11):
        q = goc[min(6, 1 + int(i * .55))]; s = 1 if i % 2 else -1; g = math.pi / 2 + s * (1.45 - .13 * i + r.uniform(-.12, .12)); L = r.uniform(.30, .44); P = duong(q, Vector((math.cos(g), math.sin(g), r.uniform(-.05, .2))), L, 10, -s * r.uniform(-.1, .5), r); G.ong(P, [.0055 - .0003 * k for k in range(11)], (.27, .26, .15, 1))
        for e in range(2, 11):
            t = (P[min(e + 1, 10)] - P[e - 1]).normalized(); w = math.atan2(t.y, t.x); h = (1 if e % 2 else -1) if e < 10 else 0; a = w + h * r.uniform(.6, 1.15); d = Vector((math.cos(a), math.sin(a), r.uniform(-.25, .2))); c = r.uniform(.76, 1.15); non = (1.3, 1.22, .72) if e >= 9 and r.random() < .5 else (1, 1, 1); p2 = P[e] + d.normalized() * .018
            G.ong([P[e], p2], [.0022, .0018], (.38, .42, .16, 1)); G.la(p2, d, nghieng(r, .55), r.uniform(.090, .125), r.uniform(.052, .066), (non[0] * c, non[1] * c, non[2] * c, 1), r.uniform(.1, .6), r.uniform(.1, .35))

def tan(G, r, so, dai, bet, R=(.62, .50), mang=26, ru=.35, tua=.10, day=1.0):
    """chùm tán nhìn từ xa: nhiều nhánh nhỏ mọc toả từ trong ra ngoài một khối méo, lá bám dọc nhánh"""
    B = [(0, 0, .1, .8)] + [(math.cos(i / 7 * math.tau + .3) * R[0] * r.uniform(.42, .66), math.sin(i / 7 * math.tau + .3) * R[1] * r.uniform(.42, .66), r.uniform(-.2, .2), r.uniform(.50, .74)) for i in range(7)]
    for i in range(so):
        b = r.choice(B); a = r.uniform(0, math.tau); h = r.uniform(-.9, 1); c = math.sqrt(max(0, 1 - h * h)); d = Vector((math.cos(a) * c, h, math.sin(a) * c * .8 + .25)).normalized(); xa = r.uniform(.55, 1.0) ** .5
        p = Vector((b[0] + d.x * R[0] * b[3] * .62 * xa, b[1] + d.y * R[1] * b[3] * .62 * xa, b[2] + d.z * .32 * xa)); huong = (d + Vector((r.uniform(-.5, .5), r.uniform(-.5, .3) - ru, r.uniform(-.2, .3)))).normalized()
        sau = min(1, max(.0, (xa - .74) / .26)); toi = (.50 + .5 * sau) * (.72 + .28 * min(1, max(0, (p.y / R[1] + 1) * .62))); non = r.random() < tua; m = (1.30, 1.25, .72) if non else (1, 1, 1)
        for e in range(mang):
            q = p + huong * (e * dai * .16) + Vector((0, -ru * .010 * e * e * dai, 0)); g = r.uniform(0, math.tau); w = Vector((math.cos(g), math.sin(g), r.uniform(-.2, .5))); D = (huong * 1.1 + w * .95 + Vector((0, -ru * .5, 0))).normalized(); k = toi * r.uniform(.78, 1.2) * day
            G.la(q, D, (Vector((0, .45, 1)) + w * .55).normalized(), dai * r.uniform(.75, 1.2), dai * bet * r.uniform(.8, 1.15), (m[0] * k, m[1] * k, m[2] * k, 1), r.uniform(.1, .6), .3)
def tanNhan(G, r): tan(G, r, 620, .078, .40, mang=7, ru=.22)
def tanXoan(G, r): tan(G, r, 470, .052, .40, R=(.64, .40), mang=10, ru=.55, tua=.16, day=1.06)
def tanTre(G, r): tan(G, r, 185, .125, .15, R=(.56, .60), mang=9, ru=.8, tua=.25, day=1.05)

LOAI = {'laNhan': (nhan, ((.105, .185, .050), (.36, .44, .18), 9, 0), 7), 'laXoan': (xoan, ((.175, .275, .070), (.42, .52, .22), 7, 14), 3), 'laDa': (da, ((.090, .170, .045), (.45, .52, .24), 8, 0), 5),
    'tanNhan': (tanNhan, ((.095, .170, .046), (.30, .40, .16), 7, 0), 11), 'tanXoan': (tanXoan, ((.165, .260, .070), (.40, .50, .22), 5, 0), 12), 'tanTre': (tanTre, ((.190, .270, .075), (.46, .52, .26), 3, 0), 13)}
for ten in chon:
    bpy.ops.wm.read_factory_settings(use_empty=True); fn, (goc, gan, sg, rang), sd = LOAI[ten]; r = random.Random(sd); G = Luoi(); fn(G, r)
    # màu trên là tuyến tính, đổi sang sRGB khi lưu ảnh lá
    s = lambda c: tuple(1.055 * v ** (1 / 2.4) - .055 for v in c); p = anh_la(ten, s(goc), s(gan), sg, rang)
    me = bpy.data.meshes.new(ten); me.from_pydata(G.V, [], G.F); uv = me.uv_layers.new(); at = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
    for l in me.loops: uv.data[l.index].uv = G.U[l.vertex_index]
    for i, c in enumerate(G.C): at.data[i].color = c
    me.materials.append(vat_lieu('la', p)); g = bpy.data.materials.new('go'); g.use_nodes = True; b = g.node_tree.nodes['Principled BSDF']; q = g.node_tree.nodes.new('ShaderNodeAttribute'); q.attribute_name = 'mau'; g.node_tree.links.new(q.outputs[0], b.inputs['Base Color']); me.materials.append(g)
    for f, m in zip(me.polygons, G.M): f.material_index = m; f.use_smooth = True
    o = bpy.data.objects.new(ten, me); sc = bpy.context.scene; sc.collection.objects.link(o)
    X = np.array([v[:] for v in G.V]); lo, hi = X.min(0), X.max(0); co = max(hi[0] - lo[0], hi[1] - lo[1]) * 1.02; c = (lo + hi) / 2; print(ten, 'khung', co, 'gốc v', ((-.42) - (c[1] - co / 2)) / co, 'gốc u', (0 - (c[0] - co / 2)) / co, len(G.F))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = co; k = bpy.data.objects.new('c', cam); k.location = (c[0], c[1], 5); sc.collection.objects.link(k); sc.camera = k
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .85; sc.world = w
    L = bpy.data.lights.new('s', 'SUN'); L.energy = 1.1; L.angle = .5; l = bpy.data.objects.new('s', L); l.rotation_euler = (-.55, .35, 0); sc.collection.objects.link(l)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.transparent_max_bounces = 24; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x = sc.render.resolution_y = 1024; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{tam}/{ten}_r.png'; bpy.ops.render.render(write_still=True)
    # loang màu lá ra ngoài mép để mép không bị viền tối khi thu nhỏ
    im = np.asarray(Image.open(sc.render.filepath).convert('RGBA')).astype(np.float32) / 255; a = im[..., 3]; rgb = im[..., :3] * (a > .5)[..., None]; w_ = (a > .5).astype(np.float32)
    from scipy.ndimage import gaussian_filter
    ket = np.where((a > .5)[..., None], im[..., :3], 0); con = a <= .5
    for sg_ in (2, 6, 18, 60, 200):
        B = np.dstack([gaussian_filter(rgb[..., i], sg_) for i in range(3)]); W = gaussian_filter(w_, sg_); m = con & (W > .01); ket[m] = B[m] / W[m][:, None]; con = con & ~m
    Image.fromarray((np.dstack([ket, a]) * 255).clip(0, 255).astype('uint8')).save(f'{ra}/{ten}.webp', quality=86, method=6, exact=True)
