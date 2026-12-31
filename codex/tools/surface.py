"""Build closed cross-section meshes with one UV map for the paint and a second for baking."""
from bake_common import *

class Shape:
    def __init__(self,name,pivot=(0,0,0)):
        self.name,self.pivot=name,Vector(pivot)
        self.v,self.f,self.uv,self.slot,self.mats=[],[],[],[],[]
    def face(self,indices,mat,coords=None):
        if mat not in self.mats:
            self.mats.append(mat)
        self.slot.append(self.mats.index(mat))
        self.f.append(indices)
        self.uv.append(coords or [(0,0),(1,0),(1,1),(0,1)][:len(indices)])
    def loft(self,mat,path,n=12,axis='z',tile=(1,1),cap=True,phase=0):
        pts=[Vector(r[:3]) for r in path]
        lengths=[0]
        for a,b in zip(pts,pts[1:]):
            lengths.append(lengths[-1]+(a-b).length)
        w=None
        for i,(p,r) in enumerate(zip(pts,path)):
            if axis=='free':
                t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
                if w is None:
                    w=Vector((1,0,0) if abs(t.x)<.9 else (0,1,0))
                w=(w-t*w.dot(t)).normalized()
                h=t.cross(w)
            elif axis=='z':
                w,h=Vector((1,0,0)),Vector((0,1,0))
            elif axis=='y':
                w,h=Vector((1,0,0)),Vector((0,0,1))
            else:
                w,h=Vector((0,1,0)),Vector((0,0,1))
            off=len(self.v)
            for j in range(n):
                a=tau*j/n+phase
                self.v.append(p+w*(r[3]*cos(a))+h*(r[-1]*sin(a)))
            if cap and i in (0,len(path)-1):
                self.face(list(range(off,off+n)),mat,[(.5+.46*cos(tau*j/n),.5+.46*sin(tau*j/n)) for j in range(n)])
            if i==0:
                continue
            v1,v2=[k/lengths[-1]*tile[1] for k in lengths[i-1:i+1]]
            for j in range(n):
                k=off+j
                l=off+(j+1)%n
                u1,u2=[q/n*tile[0] for q in (j,j+1)]
                self.face([k-n,l-n,l,k],mat,[(u1,v1),(u2,v1),(u2,v2),(u1,v2)])
    def oval(self,mat,pos,r,n=12,rings=6,tilt=0):
        x,y,z=pos
        a,b,c=r
        rows=[]
        for j in range(rings+1):
            t=(j/rings-.5)*3.10
            rows.append((x,y+tilt*sin(t),z+c*sin(t),a*cos(t),b*cos(t)))
        self.loft(mat,rows,n)
    def build(self):
        return mesh(self.name,self.v,self.f,self.mats,self.slot,self.uv,self.pivot)

def paint(name,src,tint=(1,1,1),reach=.09):
    """Open the original image in sRGB, then multiply in linear light by pigment and short-range AO."""
    m,new,link=graph(name)
    factor=new('ShaderNodeMixRGB')
    factor.blend_type='MULTIPLY'
    factor.inputs[0].default_value=1.
    factor.inputs[1].default_value=(*tint,1.)
    if src:
        paint=new('ShaderNodeTexImage')
        paint.image=bpy.data.images.load(str(src),check_existing=True)
        uv=new('ShaderNodeUVMap')
        uv.uv_map='UVMap'
        link(uv.outputs[0],paint.inputs[0])
        link(paint.outputs[0],factor.inputs[2])
    else:
        factor.inputs[2].default_value=(1,1,1,1)
    ao=new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value=reach
    ao.samples=8
    ao.only_local=True
    mix=new('ShaderNodeMixRGB')
    mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=.73
    link(factor.outputs[0],mix.inputs[1])
    link(ao.outputs['Color'],mix.inputs[2])
    emit=new('ShaderNodeEmission')
    link(mix.outputs[0],emit.inputs[0])
    link(emit.outputs[0],new('ShaderNodeOutputMaterial').inputs[0])
    return m

def bake(name,objects,resolution=1024,rough=.67):
    sc=bpy.context.scene
    sc.cycles.samples=2
    target=bpy.data.images.new(name+'_ao',width=resolution,height=resolution,alpha=False)
    for m in {m for o in objects for m in o.data.materials}:
        nodes=m.node_tree.nodes
        node=nodes.new('ShaderNodeTexImage')
        node.image=target
        nodes.active=node
    for o in objects:
        uv=o.data.uv_layers
        out=uv.new(name='BakeUV')
        uv.active=out
        out.active_render=True
    select(objects)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=radians(67),island_margin=.003,margin_method='FRACTION')
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.bake(type='EMIT',margin=4,margin_type='EXTEND',use_clear=True,uv_layer='BakeUV')
    target.file_format='JPEG'
    target.filepath_raw=str(TMP/(name+'_ao.jpg'))
    sc.render.image_settings.quality=96
    target.save(quality=96)
    mat=standard(name+'_ao',bpy.data.images.load(target.filepath_raw),rough=rough)
    for ob in objects:
        data=ob.data
        data.uv_layers.remove(data.uv_layers['UVMap'])
        data.materials.clear()
        data.materials.append(mat)
        for face in data.polygons:
            face.material_index=0
        data.update()
    print('BAKED',name,flush=True)
