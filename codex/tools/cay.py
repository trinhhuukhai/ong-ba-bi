"""Run in Blender with -- --tex ../path/to/part1/out/tex [model names ...]."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from surface import *
from render_common import render
from mathutils.bvhtree import BVHTree

Z=Vector((0,0,1))
def vec(a):
    return Vector((cos(a),sin(a),0))

def src(stem):
    for root in (TEX,part1,ROOT.parent/'game/assets/tex'):
        for ext in ['.png','.jpg','.webp']:
            path=root/(stem+ext)
            if path.exists():
                return path
    raise FileNotFoundError(stem)

def leaves(name,tint=(1,1,1)):
    leaves_tint[name]=tint
    return name

def card(patch,tag,surface,nu,nv):
    offset=len(patch.v)
    for v in range(nv+1):
        for u in range(nu+1):
            patch.v.append(surface(u/nu,v/nv))
            if not u or not v:
                continue
            i=offset+v*(nu+1)+u
            patch.face([i-nu-2,i-nu-1,i,i-1],tag,
                [((u-1)/nu,(v-1)/nv),(u/nu,(v-1)/nv),(u/nu,v/nv),((u-1)/nu,v/nv)])

def tuft(leaf,tag,p,a,width,height,tilt,base=.5,k=1):
    x=vec(a)
    y=vec(a+pi/2)
    up=Z*cos(tilt)+y*sin(tilt)
    normal=y*cos(tilt)-Z*sin(tilt)
    def panel(u,v):
        return p+x*((u-.5)*width)+up*((v-base)*height)+normal*((.19-abs(u-.5)*.38)*width-.14*(v-.5)**2*height)
    card(leaf,tag,panel,k,k)

def bake_leaves(leaf,stem,far):
    # All cards sharing a texture share its occlusion. Average sky visibility
    # across their UVs instead of letting overlapping islands overwrite each other.
    tree=BVHTree.FromPolygons(leaf.v,leaf.f)
    dirs=[vec(j*2.4)*sqrt(1-((j+.5)/12)**2)+Z*((j+.5)/12) for j in range(12)]
    mats=[]
    for mi,key in enumerate(leaf.mats):
        faces=[i for i,s in enumerate(leaf.slot) if s==mi]
        weights=np.zeros((16,16))
        count=np.zeros_like(weights)
        for j in faces[::max(1,len(faces)//240)]:
            a,b,c,d=[leaf.v[k] for k in leaf.f[j]]
            (u,v),_,(r,t),_=leaf.uv[j]
            for x in range(round(u*16),round(r*16)):
                for y in range(round(v*16),round(t*16)):
                    fx=((x+.5)/16-u)/(r-u)
                    fy=((y+.5)/16-v)/(t-v)
                    p=a.lerp(b,fx).lerp(d.lerp(c,fx),fy)
                    count[y,x]+=len(dirs)
                    for direction in dirs:
                        ob=tree.ray_cast(p+direction*.001,direction,stem*.14)[2]
                        if ob is not None and ob!=j:
                            weights[y,x]+=1
        ao=1-.29*weights/np.maximum(1,count)
        orig=bpy.data.images.load(str(src(key)))
        n=512 if far else 1024
        orig.scale(n,n)
        pix=np.empty(n*n*4,dtype='float32')
        orig.pixels.foreach_get(pix)
        pix=pix.reshape(n,n,4)
        grid=np.clip((np.arange(n)+.5)/n*16-.5,0,14.9999)
        i=grid.astype(int)
        f=grid-i
        tmp=ao[i,:]*(1-f[:,None])+ao[i+1,:]*f[:,None]
        factor=tmp[:,i]*(1-f)+tmp[:,i+1]*f
        pix[:,:,:3]*=np.array(leaves_tint[key])*factor[:,:,None]
        orig.pixels.foreach_set(pix.ravel())
        orig.file_format='PNG'
        orig.filepath_raw=str(TMP/(key+'_shade.png'))
        orig.save()
        mats.append(standard('leaf_'+key,bpy.data.images.load(orig.filepath_raw),True))
    leaf.mats=mats
    obj=mesh(leaf.name,leaf.v,leaf.f,mats,leaf.slot,leaf.uv,recalc=False)
    if leaf.mats[0].name in ('leaf_laNhan','leaf_laXoan','leaf_laTan'):
        center=Vector(np.mean(np.array(leaf.v),axis=0))
        normals=[]
        for vert in obj.data.vertices:
            outward=(vert.co-center).normalized()
            if outward.dot(vert.normal)<0:
                outward=-outward
            normals.append((outward*.72+vert.normal*.28).normalized())
        obj.data.normals_split_custom_set_from_vertices(normals)
    return obj

def build(name):
    scene=clean()
    scene.cycles.transparent_max_bounces=64
    leaves_tint.clear()
    far=name.endswith('_xa')
    species=name.removesuffix('_xa')
    h=heights[species]
    wood=Shape('than')
    leaf=Shape('la')
    if species.startswith('cay_') and species!='cay_cau':
        shade_tree(wood,leaf,species,h,far)
    elif species=='cay_cau':
        palm(wood,leaf,h,far)
    elif species=='bui_chuoi':
        bananas(wood,leaf,h,far)
    elif species=='bui_tre':
        bamboo(wood,leaf,h,far)
    else:
        rice(leaf,h)
    tri=sum(len(f)-2 for x in (wood,leaf) for f in x.f)
    print('TRIANGLES',name,tri,flush=True)
    bounds=np.array(wood.v+leaf.v)
    low=bounds.min(axis=0)
    rng=bounds.max(axis=0)-low
    width={'cay_da':14,'khom_lua':.30}.get(species)
    sx=sy=(width/max(rng[:2]) if width else 1.)
    # Match lateral bounds when changing LOD. Values measured on the full meshes.
    bounds_full={'cay_nhan':(6.99,6.39),'cay_xoan':(7.09,6.67),'bui_tre':(7.35,8.10)}
    if far and species in bounds_full:
        sx,sy=np.array(bounds_full[species])/rng[:2]
    for g in (wood,leaf):
        g.v=[Vector((x*sx,y*sy,(z-low[2])*h/rng[2])) for x,y,z in g.v]
    objects=[]
    if wood.f:
        trunk=wood.build()
        bake(name,[trunk],512 if far else 1024)
        objects.append(trunk)
    objects.append(bake_leaves(leaf,h,far))
    save_model(name,objects)
    render(name,objects,px=400)

def shade_tree(wood,leaf,kind,h,far):
    banyan=kind=='cay_da'
    neem=kind=='cay_xoan'
    bark=paint('Vo',src('vo'),(.88,.91,.87) if banyan else (1.04,.94,.85),.065*h)
    tag=leaves({'cay_da':'laTan','cay_nhan':'laNhan','cay_xoan':'laXoan'}[kind],(1.02,1,.94))
    rng=random.Random({'cay_nhan':772,'cay_da':33,'cay_xoan':415}[kind])
    noise=rng.uniform
    r=h*(.069 if banyan else .036 if not neem else .026)
    neck=.325 if banyan else .34 if not neem else .44
    p=Vector((-.017*h,.01*h,neck*h))
    wood.loft(bark,[(0,0,0,r*1.36),(.09*r,0,.09*h,r*.99),(-.37*r,.24*r,.206*h,r*.87),(*p,r*.80),
        (.014*h,.01*h,p.z+.117*h,r*.58),(-.009*h,.004*h,p.z+.22*h,r*.27)],
        6 if far else (18 if banyan else 10),'z',(2.3,2.7))
    if not far:
        for j in range(19 if banyan else 7):
            a=j*2.4
            u=vec(a)
            reach=r*(2.65+.55*sin(7*a))
            rows=[(*(u*reach),r*.123),(*(u*reach*.83+Z*(r*.17)),r*.231),
                  (*(u*r*1.17+Z*(r*.6)),r*.46),(*(u*r*.81+Z*(r*1.4)),r*.38),
                  (*(p*.8+u*r*.71),r*.27),(*(p+u*r*.62),r*.12)]
            wood.loft(bark,rows,9 if banyan else 5,'free',(1,1.7))
    count=13 if banyan else 7
    for j in range(count):
        a=j*2.399963+noise(-.19,.19)
        u=vec(a)
        y=vec(a+pi/2)
        level=j/(count-1)
        dist=h*(.468 if banyan else (.297 if neem else .383))*(1-.76*level**2)
        q=p+Z*(h*.096*level)
        elbow=q+u*(dist*.44)+Z*(h*(.086+.13*level))+y*noise(-.036,.036)*h
        end=u*dist+Z*h*((.52 if banyan else .604)+level*(.274 if banyan else .215)+noise(-.045,.037))
        mid=elbow.lerp(end,.48)+y*.029*h
        if not far or j<6:
            if far:
                wood.loft(bark,[(*q,.62*r),(*elbow,.38*r),(*end,.079*r)],3,'free',cap=False)
            else:
                wood.loft(bark,[(*q,.64*r),(*q.lerp(elbow,.61),.56*r),(*elbow,.4*r),(*mid,.29*r),
                           (*end,.094*r)],10 if banyan else 7,'free',(1,2))
        # Match both detail levels by drawing the same scaffolding before sampling foliage.
        for k in range(3):
            angle=a+(k-1)*1.53
            reach=h*(.117 if not neem else .089)
            tip=end+vec(angle)*reach+Z*h*(.064+.039*sin(8*j+2*k))
            if not far:
                wood.loft(bark,[(*mid,r*.228),(*end.lerp(tip,.33),r*.166),(*tip,r*.033)],6 if banyan else 5,'free')
            large=h*(.238 if banyan else .316 if not neem else .236)
            group=random.Random(13*j+k)
            for f in range((2 if banyan else 3) if far else (21 if banyan else 10)):
                if far and banyan and f==1 and k==1:
                    continue
                theta=group.random()*tau
                pos=tip+vec(theta)*large*group.uniform(.02,.39)+Z*large*group.uniform(-.23,.23)
                if far:
                    pos=pos.lerp(end,.44)
                scale=large*group.uniform(.76,1.23)*((1.49 if banyan else 1.26) if far else (.73 if banyan else .94))
                tuft(leaf,tag,pos,theta,scale,.89*scale,group.uniform(-.61,.65),k=1 if far else 2)
        if far and banyan and j in (0,2,3,5):
            wood.loft(bark,[(*(elbow-Z*elbow.z),.112),(*elbow,.087)],3,cap=False)
        if not far and banyan:
            vines=random.Random(j*27)
            for k in range(9):
                start=elbow.lerp(mid,k/10)+y*vines.uniform(-.163,.16)
                length=start.z if (k==4 and j%3!=1) else start.z*vines.uniform(.13,.8)
                radius=.118 if length==start.z else vines.uniform(.014,.031)
                path=[]
                for w in range(7):
                    f=w/6
                    loc=start-Z*length*f+vec(j+w)*(.04*sin(3.14*f))+u*(.18*f*f*sin(j+k))
                    path.append((*loc,radius*(1-.55*f) if length<start.z else radius*(1+.45*f**8)))
                wood.loft(bark,path,6 if radius>.09 else 4,'z',(1,2))

def frond(leaf,tag,base,az,length,width,rise,fall,k,nv,twist=.0):
    u=vec(az)
    v=vec(az+pi/2)
    def blade(t,s):
        bending=rise*t-fall*t*t
        cross=(s-.5)*width
        sag=.32*abs(cross*2)*(.45+.55*t) if nv>1 else 0
        return base+u*(length*(1.2*t-.2*t*t))+v*(cross+twist*t*t)+Z*(bending-sag+sin(4*t)*cross*.3)
    card(leaf,tag,blade,k,nv)

def palm(wood,leaf,h,far):
    tag=leaves('laCau',(.96,.99,.90))
    bark=paint('Vo',src('cau'),(.97,.96,.88),.21)
    neck=paint('Be',src('cau'),(.51,.82,.19),.15)
    nuts=paint('Qua',src('cau'),(1.18,1.02,.14),.16)
    p=Vector((.162,.03,5.22))
    wood.loft(bark,[(0,0,0,.151),(.035,-.02,.63,.113),(.074,-.036,2.32,.09),(.135,.0,4.01,.081),(.15,.023,4.82,.105)],
        5 if far else 16,tile=(1,3.5))
    wood.loft(neck,[(.15,.023,4.71,.102),(*p,.112),(.17,.035,5.43,.055)],5 if far else 12)
    for i in range(18):
        a=2.4*i
        t=i/17
        span=1.72-.99*t*t+.18*sin(i*5)
        start=p+Z*(t*.24-.105)
        frond(leaf,tag,start,a,span,.81-.29*t,.865+t*1.45,1.94-1.24*t,4 if far else 13,1 if far else 4,.14*sin(a))
    for i in range(3):
        a=1.89*i-.94
        fruit=p+vec(a)*.231-Z*(.64-.05*i)
        if far:
            wood.loft(neck,[(*(p-Z*.376),.031),(*fruit,.019)],3,'free',cap=False)
            wood.oval(nuts,fruit,(.115,.106,.18),4,2)
        else:
            wood.loft(neck,[(*(p-Z*.376),.036),(*(fruit+Z*.174),.025),(*fruit,.01)],6,'free')
            for j in range(10):
                pos=fruit+vec(j*2.4)*(.072-.019*cos(j))+Z*(.123-.022*j)
                wood.oval(nuts,pos,(.043,.043,.061),5,3)

def bananas(wood,leaf,h,far):
    tag=leaves('laChuoi',(1,.98,.97))
    dry=leaves('laKho',(.96,.9,.83))
    stalk=paint('Be',src('thanChuoi'),(.97,.97,.91),.18)
    for j in range(3):
        start=vec(j*2.31)*(.03 if j==0 else .38)
        p=start+Z*[2.02,1.57,1.22][j]+vec(j*2.31)*.22
        r=.154-j*.016
        wood.loft(stalk,[(*start,r),(*start.lerp(p,.55),r*.81),(*p,r*.51)],4 if far else 14,tile=(1,1))
        for i in range(7):
            t=i/6
            a=j*2.31+i*2.399
            f=1-j*.131
            frond(leaf,tag,p-Z*(.20*(1-t)),a,(1.55-.85*t*t+.1*sin(i))*f,(.675-.18*t)*f,
                (1.92+.66*t)*f,(2.43-1.34*t)*f,4 if far else 10,1 if far else 4,.16*cos(a))
        for i in range(2):
            a=2.31*j+i*2.76+.88
            frond(leaf,dry,p-Z*(.31+.14*i),a,.51,.38,.16,-.04+(1.39-j*.28),
                  3 if far else 8,1 if far else 3,.12)

def bamboo(wood,leaf,h,far):
    tag=leaves('laTre',(.97,1,.86))
    culm=paint('Tre',src('cau'),(.48,.69,.19),.13)
    for j in range(8):
        a=2.39996*j+.1*sin(j)
        end=5.34+.77*sin(j*1.83)
        u=vec(a)
        def point(t):
            return u*((.158+.053*j)+(.91+.46*cos(j))*t+1.41*t**4)+Z*end*(1.62*t-.73*t**4)
        divisions=3 if far else 12
        wood.loft(culm,[(*point(t/divisions),.061-.042*(t/divisions)**2) for t in range(divisions+1)],
            3 if far else 7,'free',(1,1.46),cap=False)
        for k in range(9):
            f=.299+k*.0875
            p=point(f)
            side=vec(a+1.464*(-1)**k)
            pos=p+side*.53+u*.2+Z*.21
            if not far:
                wood.loft(culm,[(*p,.017),(*pos,.007)],4,'free',cap=False)
            for m in range(1 if far else 2):
                az=a+1.7*k+m*1.71
                anchor=(p if m else pos.lerp(p,.66) if far else pos)
                w=(1.63+.23*cos(3*j+k))*(1.59 if far else 1.)
                tuft(leaf,tag,anchor,az,w,.77*w,.21*sin(az)+.49*f,base=.28,k=1 if far else 2)

def rice(leaf,h):
    tag=leaves('luaChin',(1.02,1.04,.85))
    for j in range(9):
        a=2.39996*j
        x=vec(a)
        y=vec(a+pi/2)
        def blade(u,v):
            rise=h*(.84+.175*cos(3*a))*v
            return x*((u-.5)*(.19+.083*v))+y*(.018+.05*v*v)+Z*rise
        card(leaf,tag,blade,2,4)

heights={'cay_da':10.,'cay_nhan':5.,'cay_xoan':6.6,'cay_cau':6.6,'bui_chuoi':3.4,'bui_tre':7.,'khom_lua':.85}
leaves_tint={}
if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    part1=TEX
    if args[:1]==['--tex']:
        part1=Path(args[1]).resolve()
        args=args[2:]
    for name in args or [model+suffix for model in heights for suffix in ([''] if model=='khom_lua' else ['','_xa'])]:
        build(name)
