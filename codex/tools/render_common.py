"""Three orthographic views and optional joint test rendered in Cycles."""
from bake_common import *
def render(name,objects,walk=False,px=512):
    sc=bpy.context.scene
    bpy.context.view_layer.update()
    vs=np.array([ob.matrix_world @ v.co for ob in objects for v in ob.data.vertices])
    center=Vector((vs.max(0)+vs.min(0))*.5)
    floor_z=min(0.,vs[:,2].min())
    span=max(vs.max(0)-vs.min(0))
    bpy.ops.mesh.primitive_plane_add(size=100*span,location=(0,0,floor_z-.002))
    floor=bpy.context.object
    plane=bpy.data.materials.new('Studio')
    plane.diffuse_color=(.40,.37,.31,1)
    floor.data.materials.append(plane)
    for pos,light in [((-3,-4,6),535),((3,2,4),385)]:
        bpy.ops.object.light_add(type='AREA',location=center+Vector(pos)*span)
        ob=bpy.context.object
        ob.data.energy=light*span**2
        ob.data.shape='DISK'
        ob.data.size=span*3
        ob.rotation_euler=(center-ob.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add()
    cam=bpy.context.object
    sc.camera=cam
    cam.data.type='ORTHO'
    cam.data.clip_end=1000
    sc.render.resolution_x=px
    sc.render.resolution_y=px
    sc.cycles.samples=5
    angles=[0,86,211]+([46] if walk else [])
    sheet=np.empty((px,len(angles)*px,4),dtype='float32')
    for j,az in enumerate(angles):
        if j==3:
            for ob in objects:
                if ob.name.startswith('chan_'):
                    ob.rotation_euler.x=radians(25 if ob.name in {'chan_1','chan_4'} else -25)
            bpy.context.view_layer.update()
            low=min((ob.matrix_world @ v.co).z for ob in objects for v in ob.data.vertices)
            floor.location.z=low-.002
        loc=Vector((sin(radians(az)),-cos(radians(az)),.205))
        cam.location=center+loc*span*6
        cam.rotation_euler=(-loc).to_track_quat('-Z','Y').to_euler()
        projected=(vs-np.array(center))@np.array(cam.rotation_euler.to_matrix())
        cam.data.ortho_scale=2.26*np.abs(projected[:,:2]).max()
        if j==3:
            cam.data.ortho_scale*=1.13
        sc.render.filepath=str(TMP/f'{name}_{j}.png')
        bpy.ops.render.render(write_still=True)
        tile=bpy.data.images.load(sc.render.filepath)
        buf=np.empty(px*px*4,dtype='float32')
        tile.pixels.foreach_get(buf)
        sheet[:,j*px:(j+1)*px]=buf.reshape(px,px,4)
        bpy.data.images.remove(tile)
    im=bpy.data.images.new('preview',width=len(angles)*px,height=px)
    im.pixels.foreach_set(sheet.ravel())
    im.file_format='JPEG'
    im.filepath_raw=str(OUT/'preview'/('model_'+name+'.jpg'))
    im.save()
    print('FINISHED',name,flush=True)
