"""blender -b -t 2 -P tools/graphics/furniture.py"""
import bpy,random,math
from pathlib import Path
random.seed(46)
bpy.ops.wm.read_factory_settings(use_empty=True)
def piece(pos,scale,tone,leaf=False):
    if leaf:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,location=pos)
    else:
        bpy.ops.mesh.primitive_cube_add(size=2,location=pos)
    obj=bpy.context.object
    obj.scale=scale
    colors=obj.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for poly in obj.data.polygons:
        light=(.65+poly.normal.z*.25)*random.uniform(.82,1.15)
        for i in poly.loop_indices:
            colors.data[i].color=(*[v*light for v in tone],1)
def merge(name):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in bpy.context.scene.objects:
        if not obj.name.startswith('Ave'): obj.select_set(True)
    bpy.ops.object.join()
    obj=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    obj.name='Ave'+name
stone=(.25,.33,.41)
wood=(.39,.19,.09)
piece((0,0,.24),(.48,.48,.24),stone)
piece((0,0,.47),(.43,.43,.04),(.09,.07,.04))
piece((0,0,1.1),(.052,.05,.68),wood)
for i in range(25):
    a=i*2.4
    r=random.uniform(.15,.55)
    piece((r*math.cos(a),r*math.sin(a),1.85+random.uniform(-.27,.52)-r*.3),(.28,.29,.4),(.08,.27,.055),True)
merge('Tree')
for y in (-.68,.68):
    piece((0,y,.23),(.22,.05,.23),stone)
for x in (-.2,0,.2):
    piece((x,0,.45),(.085,.9,.038),wood)
for z in (.64,.83):
    piece((.23,0,z),(.04,.9,.08),wood)
merge('Bench')
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'public/assets/runner/avenue.glb'),export_vertex_color='ACTIVE',export_all_vertex_colors=True)
