"""Shared geometry and preview helpers. Blender 5.x coordinates use -Y forward and +Z up."""
from pathlib import Path
from math import cos, sin, atan2, exp, radians, tau, pi, sqrt
import bpy, mathutils
from mathutils import Vector
import sys, os, random
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'out'
TMP = ROOT / '.thu' / 'blender'
TEX = OUT / 'tex'
for d in (TMP, OUT / 'model', OUT / 'preview'):
    d.mkdir(exist_ok=True, parents=True)

def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 4
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 2
    sc.cycles.transparent_max_bounces = 10
    sc.render.image_settings.file_format = 'PNG'
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    bg = bpy.data.worlds.new('Daylight')
    bg.use_nodes = True
    bg.node_tree.nodes.get('Background').inputs[0].default_value = (.62, .70, .80, 1)
    bg.node_tree.nodes.get('Background').inputs[1].default_value = .73
    sc.world = bg
    return sc

def graph(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    return m, m.node_tree.nodes.new, m.node_tree.links.new

def standard(name, image, alpha=False, rough=.68, glass=False):
    m, node, link = graph(name)
    bs = node('ShaderNodeBsdfPrincipled')
    tex = node('ShaderNodeTexImage')
    tex.image = image
    link(tex.outputs[0], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = rough
    if alpha:
        link(tex.outputs['Alpha'],bs.inputs['Alpha'])
        m.use_backface_culling = False
        m['alpha_cutoff'] = .4
    if glass:
        bs.inputs['Alpha'].default_value = .25
        bs.inputs['Roughness'].default_value = .16
    link(bs.outputs[0],node('ShaderNodeOutputMaterial').inputs['Surface'])
    return m

def mesh(name, verts, faces, materials, slots, uv, pivot=(0,0,0), recalc=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata([Vector(v)-Vector(pivot) for v in verts], [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    ob.location = pivot
    for mat in materials:
        data.materials.append(mat)
    channel = data.uv_layers.new(name='UVMap')
    for f, mi, coords in zip(data.polygons, slots, uv):
        f.material_index = mi
        f.use_smooth = True
        for idx, point in zip(f.loop_indices, coords):
            channel.data[idx].uv = point
    if recalc:
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(data)
        bm.free()
    return ob

def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]

def save_model(name, objects):
    select(objects)
    path = OUT / 'model' / (name + '.glb')
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_yup=True,
        use_selection=True, export_animations=False, export_image_format='AUTO',
        export_texcoords=True, export_normals=True, export_extras=False)
    import struct, json
    b=path.read_bytes()
    length=struct.unpack_from('<I',b,12)[0]
    g=json.loads(b[20:20+length])
    for mat in g.get('materials',[]):
        if mat.get('name','').startswith('leaf_'):
            mat.update(alphaMode='MASK',alphaCutoff=.4,doubleSided=True)
    raw=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode()
    raw+=b' '*(-len(raw)%4)
    rest=b[20+length:]
    path.write_bytes(struct.pack('<4sIIII',b'glTF',2,20+len(raw)+len(rest),len(raw),0x4e4f534a)+raw+rest)
    print('GLB',name,path.stat().st_size,flush=True)
