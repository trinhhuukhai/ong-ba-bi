"""Tạng người và nét mặt từng nhân vật. h = chiều cao thật (m)."""
M = 'mouth/mouth-'; N = 'nose/nose-'; H = 'head/head-'; C = 'chin/chin-'; E = 'eyes/l-eye-'; K = 'cheek/l-cheek-'
A = {E + 'epicanthus-in': .55, E + 'eyefold-down': .25, N + 'width3-incr': .35, N + 'scale-depth-decr': .25, N + 'greek-decr': .3}   # nét chung người Việt
def m(**k): return dict(A, **{a: b for a, b in k.pop('_', {}).items()})
def net(d): r = dict(A); r.update(d); return r
NV = {
 'ti':    dict(h=1.27, tuoi=9.2, nam=.10, co=.45, can=.40, mat=net({E+'scale-incr': .30, H+'oval': .35, M+'scale-horiz-decr': .15, N+'scale-vert-decr': .2, N+'point-up': .25, K+'volume-incr': .15, C+'triangle': .25})),
 'ba':    dict(h=1.50, tuoi=69, nam=.35, co=.42, can=.30, mat=net({H+'oval': .4, E+'bag-incr': .35, M+'laugh-lines-in': .35, K+'inner-decr': .25, M+'angles-up': .25, N+'width3-incr': .45})),
 'teo':   dict(h=1.36, tuoi=11, nam=1, co=.5, can=.36, mat=net({H+'rectangular': .35, 'ears/l-ear-wing-incr': .5, C+'width-incr': .2, N+'width3-incr': .55, 'eyebrows/eyebrows-angle-up': .3})),
 'him':   dict(h=1.24, tuoi=8.4, nam=0, co=.42, can=.44, mat=net({H+'round': .45, E+'scale-incr': .2, K+'volume-incr': .35, M+'scale-horiz-decr': .1, N+'point-width-incr': .3})),
 'bi':    dict(h=1.10, tuoi=6, nam=.75, co=.45, can=.52, mat=net({H+'round': .7, K+'volume-incr': .5, E+'scale-incr': .3, N+'scale-vert-decr': .3, N+'point-up': .3})),
 'suu':   dict(h=1.22, tuoi=8, nam=.95, co=.45, can=.38, mat=net({H+'triangular': .25, N+'flaring-incr': .4, 'ears/l-ear-wing-incr': .35, M+'scale-horiz-incr': .2})),
 'dan':   dict(h=1.20, tuoi=8, nam=.95, co=.45, can=.40, mat=net({H+'triangular': .25, N+'flaring-incr': .4, 'ears/l-ear-wing-incr': .35, M+'scale-horiz-incr': .2, K+'volume-incr': .1})),
 'lam':   dict(h=1.68, tuoi=34, nam=1, co=.48, can=.36, mat=net({H+'invertedtriangular': .4, K+'bones-incr': .5, K+'inner-decr': .4, E+'height2-decr': .35, N+'hump-incr': .25, C+'triangle': .4, M+'upperlip-volume-decr': .3})),
 'truong':dict(h=1.66, tuoi=49, nam=1, co=.55, can=.66, mat=net({H+'square': .35, C+'width-incr': .4, 'neck/neck-double-incr': .3, N+'volume-incr': .4, M+'laugh-lines-in': .4, 'eyebrows/eyebrows-trans-down': .3})),
 'lang':  dict(h=1.58, tuoi=82, nam=1, co=.35, can=.28, mat=net({H+'oval': .3, K+'inner-decr': .5, E+'bag-incr': .55, M+'laugh-lines-in': .45, K+'bones-incr': .35})),
 'ban':   dict(h=1.55, tuoi=31, nam=.12, co=.42, can=.46, mat=net({H+'oval': .5, M+'cupidsbow-incr': .3, N+'scale-horiz-decr': .1, C+'triangle': .2})),
 'dl':    dict(h=1.64, tuoi=50, nam=1, co=.6, can=.42, mat=net({H+'rectangular': .25, K+'bones-incr': .4, N+'width3-incr': .55, K+'inner-decr': .3})),
 'dn':    dict(h=1.54, tuoi=46, nam=.25, co=.45, can=.46, mat=net({H+'round': .25, K+'bones-incr': .3, M+'angles-down': .2, E+'bag-incr': .2})),
 'co':    dict(h=1.14, tuoi=8, nam=.9, co=.12, can=.02, mat=net({K+'inner-decr': 1., K+'bones-incr': .6, E+'scale-incr': .3, E+'bag-incr': .5, 'forehead/forehead-temple-decr': .6})),
 'nhai':  dict(h=1.18, tuoi=8, nam=.05, co=.2, can=.10, mat=net({H+'oval': .4, K+'inner-decr': .7, E+'scale-incr': .35, E+'bag-incr': .35, C+'triangle': .25, M+'angles-up': .15})),
 'babi':  dict(h=1.92, tuoi=78, nam=1, co=.42, can=.18, mat=net({H+'rectangular': .25, H+'scale-vert-incr': .3, K+'inner-decr': .75, K+'bones-incr': .6, E+'bag-incr': .5, N+'hump-incr': .3, 'eyebrows/eyebrows-trans-down': .4, M+'laugh-lines-in': .4})),
 'ba45':  dict(h=1.74, tuoi=30, nam=1, co=.45, can=.24, mat=net({H+'rectangular': .25, H+'scale-vert-incr': .3, K+'inner-decr': .4, K+'bones-incr': .5, N+'hump-incr': .3, 'eyebrows/eyebrows-trans-down': .25})),
}
