"""Nướng bản đồ thật (Overture Maps: OpenStreetMap + Google Open Buildings) thành js/map.js"""
import json,math,sys
from shapely.geometry import shape,box,LineString,Point,Polygon,MultiLineString
from shapely.ops import unary_union,linemerge
from shapely.strtree import STRtree
src,out=sys.argv[1:3]
S=0.44                                   # tỉ lệ thu nhỏ khoảng cách để đi bộ vừa sức
LON0,LAT0=106.3228,20.3358               # gốc toạ độ game
MX=111320*math.cos(math.radians(LAT0))*S; MZ=110720*S
def ll(lon,lat): return ((lon-LON0)*MX,-(lat-LAT0)*MZ)
def px(x,y): return ll(106.312+x*0.022/1400,20.344-y*0.021/1424)   # điểm đọc từ ảnh bản đồ
x0,z0=px(60,20); x1,z1=px(1290,1010); BB=box(x0,z0,x1,z1)
def feats(t): return json.load(open(f'{src}/{t}.geojson'))['features']
def conv(g):
    from shapely.ops import transform
    return transform(lambda x,y,*a:tuple(zip(*[ll(a_,b_) for a_,b_ in zip(x,y)])) if hasattr(x,'__iter__') else ll(x,y),g)
R=lambda v:round(v,1)
pts=lambda c:[R(v) for p in c for v in p[:2]]
roads=[];lines=[]
for f in feats('segment'):
    if f['properties'].get('subtype')!='road': continue
    g=conv(shape(f['geometry'])).intersection(BB)
    for q in getattr(g,'geoms',[g]):
        if q.geom_type!='LineString' or q.length<1.5: continue
        q=q.simplify(.35); lines.append(q); roads.append({'c':f['properties'].get('class') or 'unclassified','p':pts(q.coords)})
river=[]
for f in feats('water'):
    g=conv(shape(f['geometry']))
    if 'Polygon' not in g.geom_type: continue
    g=g.buffer(0).intersection(BB.buffer(60))
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='Polygon' and q.area>200: river.append(q.simplify(1))
# con sông nhỏ ôm làng: dò tim giữa hai con đường song song
tr=[(574,70),(560,120),(568,190),(590,235),(621,250),(622,330),(628,405),(650,460),(664,505),(668,560),(680,620),(692,680),(715,735),(745,782),(790,800),(828,840),(868,893),(905,935),(950,968),(1000,985)]
tr=LineString([px(*p) for p in tr]); U=unary_union(lines); mid=[]
n=int(tr.length/5)
for i in range(n+1):
    s=i*tr.length/n; p=tr.interpolate(s); a=tr.interpolate(max(0,s-1)); b=tr.interpolate(min(tr.length,s+1))
    dx,dz=b.x-a.x,b.y-a.y; L=math.hypot(dx,dz) or 1; nx,nz=-dz/L,dx/L; hit=[]
    for sg in(1,-1):
        r=LineString([(p.x,p.y),(p.x+nx*sg*17,p.y+nz*sg*17)]).intersection(U)
        if r.is_empty: hit.append(None); continue
        q=min(getattr(r,'geoms',[r]),key=lambda q:q.distance(p)); hit.append(q.distance(p)*sg)
    o=0
    if hit[0] is not None and hit[1] is not None and hit[0]-hit[1]>4: o=(hit[0]+hit[1])/2
    mid.append((p.x+nx*o,p.y+nz*o))
canal=LineString(mid).simplify(.4)
smooth=[mid[0]]+[((mid[i-1][0]+mid[i][0]*2+mid[i+1][0])/4,(mid[i-1][1]+mid[i][1]*2+mid[i+1][1])/4) for i in range(1,len(mid)-1)]+[mid[-1]]
canal=LineString(smooth).simplify(.25)
# nhà thật: chọn nhà lớn trước, giữ đúng vị trí và hướng, bỏ bớt vì năm 1989 còn thưa
RV=unary_union(river) if river else Polygon(); C=[]
for f in feats('building'):
    g=conv(shape(f['geometry']))
    if g.geom_type!='Polygon' or not BB.contains(g.centroid): continue
    r=g.minimum_rotated_rectangle
    if r.geom_type!='Polygon': continue
    c=list(r.exterior.coords); e=[(math.dist(c[i],c[i+1]),c[i],c[i+1]) for i in(0,1)]; e.sort(key=lambda t:t[0],reverse=True)
    C.append((g.area/S/S,g.centroid.x,g.centroid.y,math.atan2(e[0][2][1]-e[0][1][1],e[0][2][0]-e[0][1][0]),e[0][0]/S,e[1][0]/S))
total=len(C); C.sort(reverse=True); pick=[]; placed=[]; grid={}
T=STRtree(lines)
def rect(x,z,t,w,d):
    c,s=math.cos(t),math.sin(t); return Polygon([(x+c*u-s*v,z+s*u+c*v) for u,v in((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))])
clamp=lambda v,a,b:max(a,min(b,v))
for a,x,z,t,L,W in C:
    if a<30 or a>900: continue
    w,d=clamp(L*.62,4.6,13),clamp(W*.66,3.4,7.2)
    if d>w: d=w
    q=rect(x,z,t,w,d)
    if q.distance(RV)<5 or q.distance(canal)<5.2: continue
    if any(lines[i].distance(q)<2.0 for i in T.query(q.buffer(3))): continue
    k=(int(x//14),int(z//14)); near=[r for i in(-1,0,1) for j in(-1,0,1) for r in grid.get((k[0]+i,k[1]+j),[])]
    if any(r.distance(q)<1.5 for r in near): continue
    grid.setdefault(k,[]).append(q); placed.append(q); pick.append([R(x),R(z),round(t,2),R(w),R(d)])
# cây thật: đỉnh tán từ bản đồ chiều cao tán 1 m (Meta/WRI)
import numpy as np
from scipy.ndimage import maximum_filter,gaussian_filter
from rasterio.warp import transform as warp
def geo(r,c,tr,crs):
    X=tr[2]+(c+.5)*tr[0]; Y=tr[5]+(r+.5)*tr[4]
    if crs!='EPSG:4326': X,Y=warp(crs,'EPSG:4326',X,Y)
    return np.array(X),np.array(Y)
n=np.load(f'{src}/chm.npz'); h=n['a'].astype(float); hs=gaussian_filter(h,.7)
rr,cc=np.where((hs==maximum_filter(hs,size=5))&(h>=2.5)); lon,lat=geo(rr,cc,n['tr'],'EPSG:3857'); hh=h[rr,cc]
HT=STRtree(placed); trees=[]; tg={}
for i in np.argsort(-hh):
    x,z=ll(lon[i],lat[i]); p=Point(x,z)
    if not BB.contains(p) or p.distance(RV)<1 or p.distance(canal)<2.6: continue
    if any(lines[j].distance(p)<1.5 for j in T.query(p.buffer(1.5))): continue
    near=[placed[j] for j in HT.query(p.buffer(1))]
    if any(q.distance(p)<.7 for q in near): continue
    k=(int(x//2.2),int(z//2.2))
    if any(math.hypot(x-q[0],z-q[1])<1.9 for a_ in(-1,0,1) for b_ in(-1,0,1) for q in tg.get((k[0]+a_,k[1]+b_),[])): continue
    tg.setdefault(k,[]).append((x,z)); trees+= [R(x),R(z),int(hh[i])]
# lớp phủ đất thật 10 m (ESA WorldCover 2021) → lưới 4 m trong game
w=np.load(f'{src}/wc.npz'); tr=w['tr']; A=w['a']; g=4; NX=int((x1-x0)/g)+1; NZ=int((z1-z0)/g)+1; cov=''
code={10:'t',30:'g',40:'f',50:'v',60:'g',80:'w',90:'g'}
for j in range(NZ):
    for i in range(NX):
        lo=LON0+(x0+i*g)/MX; la=LAT0-(z0+j*g)/MZ; c=int((lo-tr[2])/tr[0]); r=int((la-tr[5])/tr[4])
        cov+=code.get(int(A[r,c]) if 0<=r<A.shape[0] and 0<=c<A.shape[1] else 40,'f')
P={k:[R(v) for v in px(*p)] for k,p in dict(tail=(985,930),pagoda=(665,222),kiln=(182,800),field=(450,600),dike=(232,640)).items()}
data=dict(scale=S,origin=[LON0,LAT0],mx=MX,mz=MZ,bounds=[R(x0),R(z0),R(x1),R(z1)],roads=roads,river=[pts(q.exterior.coords) for q in river],canal=pts(canal.coords),houses=pick,trees=trees,cover=dict(g=g,nx=NX,nz=NZ,d=cov),refs=P,realBuildings=total)
open(out,'w').write('// Sinh tự động bởi tools/bake_map.py. Dữ liệu thật: Overture Maps Foundation 2026-12-16 (© OpenStreetMap contributors ODbL, Google Open Buildings CC BY 4.0, Microsoft); cây: High Resolution Canopy Height Maps, Meta & WRI (CC BY 4.0); lớp phủ: ESA WorldCover 2021 (CC BY 4.0)\nexport const MAP='+json.dumps(data,separators=(',',':'))+';\n')
print('\nroads',len(roads),'houses',len(pick),'/',total,'river',len(river),'cây',len(trees)//3,'canal pts',len(canal.coords),'bounds',data['bounds'],P)
