"""Convert the supplied characters to one textured, skinned Unity mesh each.

Run with Blender 4.3: blender -b -P Tools/prepare-models.py -- iron-man.glb ULTRON.fbx
"""

import math
import sys
from array import array
from pathlib import Path

import bpy
from mathutils import Vector

PROJECT = Path(__file__).resolve().parents[1]
OUTPUT = PROJECT / 'Assets/Resources/RunnerModels'
IRON_TILE = 512
ULTRON_PALETTE = {
    '38_eyes_0.1_0_0': (.92, .025, .04), 'eye': (.98, .025, .03),
    'Clay Render': (.52, .56, .63), 'Gold': (.31, .19, .10),
    'grey': (.23, .28, .34), 'Silver': (.59, .66, .72), 'white': (.76, .79, .82),
    'Material.001': (.43, .47, .54), 'Material.003': (.24, .24, .31), 'unpainted': (.3, .34, .41),
}


def texture_from(material):
    if material and material.use_nodes:
        for node in material.node_tree.nodes:
            if node.type == 'BSDF_PRINCIPLED':
                links = node.inputs['Base Color'].links
                if links and links[0].from_node.type == 'TEX_IMAGE':
                    return links[0].from_node.image
    return None


def save_atlas(name, width, height, rgba):
    image = bpy.data.images.new(name, width=width, height=height, alpha=False)
    image.pixels.foreach_set(rgba)
    image.filepath_raw = str(OUTPUT / (name + '.png'))
    image.file_format = 'PNG'
    image.save()
    return image


def iron_atlas(images):
    width = IRON_TILE * len(images)
    rgba = array('f', [1]) * width * IRON_TILE * 4
    for index, src in enumerate(images):
        if src is None:
            continue
        src.scale(IRON_TILE, IRON_TILE)
        tile = array('f', [0]) * IRON_TILE * IRON_TILE * 4
        src.pixels.foreach_get(tile)
        for row in range(IRON_TILE):
            a = (row * width + index * IRON_TILE) * 4
            b = row * IRON_TILE * 4
            rgba[a:a + IRON_TILE * 4] = tile[b:b + IRON_TILE * 4]
    return save_atlas('IronManAlbedo', width, IRON_TILE, rgba)


def ultron_atlas():
    tile = 16
    width = tile * len(ULTRON_PALETTE)
    line = array('f')
    for color in ULTRON_PALETTE.values():
        line.extend((*color, 1) * tile)
    return save_atlas('UltronAlbedo', width, tile, line * tile)


def join_surface(ultron):
    objects = [ob for ob in bpy.context.scene.objects if ob.type == 'MESH' and ob.data.polygons]
    images = []
    if not ultron:
        materials = {mat for ob in objects for mat in ob.data.materials}
        images = [texture_from(mat) for mat in sorted(materials, key=lambda mat: mat.name)]
    keys = list(ULTRON_PALETTE)
    vertices, faces, coordinates = [], [], []
    bounds_seen = set()
    for ob in objects:
        # The supplied FBX contains repeated mechanical pieces at identical transforms.
        points = [ob.matrix_world @ Vector(p) for p in ob.bound_box]
        signature = tuple(round(v, 4) for point in points for v in point) + (len(ob.data.vertices), len(ob.data.polygons))
        if ultron and signature in bounds_seen:
            continue
        bounds_seen.add(signature)
        offset = len(vertices)
        vertices.extend(ob.matrix_world @ vertex.co for vertex in ob.data.vertices)
        uvs = ob.data.uv_layers.active
        flip = ob.matrix_world.to_3x3().determinant() < 0
        for polygon in ob.data.polygons:
            material = ob.data.materials[polygon.material_index] if polygon.material_index < len(ob.data.materials) else None
            order = tuple(reversed(polygon.loop_indices)) if flip else tuple(polygon.loop_indices)
            faces.append(tuple(offset + ob.data.loops[loop].vertex_index for loop in order))
            if ultron:
                key = material.name if material and material.name in ULTRON_PALETTE else 'unpainted'
                coordinates.extend([((keys.index(key) + .5) / len(keys), .5)] * len(order))
            else:
                part = images.index(texture_from(material))
                for loop in order:
                    uv = uvs.data[loop].uv if uvs else (.5, .5)
                    u = (min(.997, max(.003, uv[0])) + part) / len(images)
                    coordinates.append((u, uv[1]))
    bottom = min(p.z for p in vertices)
    height = max(p.z for p in vertices) - bottom
    center = (min(p.x for p in vertices) + max(p.x for p in vertices)) / 2
    depth = (min(p.y for p in vertices) + max(p.y for p in vertices)) / 2
    fitted = [((p.x - center) / height, (p.y - depth) / height, (p.z - bottom) / height) for p in vertices]
    mesh = bpy.data.meshes.new('Armour')
    mesh.from_pydata(fitted, [], faces)
    mesh.update()
    uv = mesh.uv_layers.new(name='Atlas')
    uv.data.foreach_set('uv', [component for point in coordinates for component in point])
    character = bpy.data.objects.new('Armour', mesh)
    bpy.context.collection.objects.link(character)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = character
    character.select_set(True)
    raw_triangles = sum(len(p.vertices) - 2 for p in character.data.polygons)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.00005)
    bpy.ops.object.mode_set(mode='OBJECT')
    modifier = character.modifiers.new('Web geometry', 'DECIMATE')
    modifier.ratio = min(1, (6100 if ultron else 4900) / raw_triangles)
    modifier.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    for polygon in character.data.polygons:
        polygon.use_smooth = True
    return character, ultron_atlas() if ultron else iron_atlas(images)


def blend(value, low, high):
    t = min(1, max(0, (value - low) / (high - low)))
    return t * t * (3 - 2 * t)


def rig(character, name, ultron):
    skeleton = bpy.data.armatures.new('Armature')
    armature = bpy.data.objects.new(name, skeleton)
    bpy.context.collection.objects.link(armature)
    bpy.context.view_layer.objects.active = armature
    bpy.ops.object.mode_set(mode='EDIT')
    torso = skeleton.edit_bones.new('Torso')
    torso.head = (0, 0, .50)
    torso.tail = (0, 0, .82)
    for side, sign in [('L', 1), ('R', -1)]:
        patterns = [
            ('Arm', (.16 if ultron else .126, 0, .853), (.36 if ultron else .218, -.018, .475)),
            ('Leg', (.082 if ultron else .077, 0, .49), (.088, 0, .04)),
        ]
        for section, head, tail in patterns:
            bone = skeleton.edit_bones.new(section + side)
            bone.head = (sign * head[0], *head[1:])
            bone.tail = (sign * tail[0], *tail[1:])
            bone.parent = torso
    bpy.ops.object.mode_set(mode='OBJECT')
    groups = {bone.name: character.vertex_groups.new(name=bone.name) for bone in skeleton.bones}
    for vertex in character.data.vertices:
        x, _, z = vertex.co
        side = 'L' if x > 0 else 'R'
        abs_x = abs(x)
        edge = (.147 if ultron else .121) + (.034 if z < .57 else 0)
        arm = blend(abs_x, edge - .012, edge + .027) * blend(z, .40, .49) * (1 - blend(z, .87, .92))
        leg = (1 - blend(z, .45, .54)) * (1 - arm)
        for key, weight in [('Arm' + side, arm), ('Leg' + side, leg), ('Torso', 1 - arm - leg)]:
            if weight > .001:
                groups[key].add([vertex.index], weight, 'REPLACE')
    character.parent = armature
    character.modifiers.new('Running armature', 'ARMATURE').object = armature
    return armature


def prepare(path, name, ultron):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if ultron:
        bpy.ops.import_scene.fbx(filepath=str(path), use_anim=False)
    else:
        bpy.ops.import_scene.gltf(filepath=str(path))
    character, atlas = join_surface(ultron)
    material = bpy.data.materials.new(name + 'Surface')
    material.use_nodes = True
    nodes = material.node_tree.nodes
    color = nodes.new('ShaderNodeTexImage')
    color.image = atlas
    material.node_tree.links.new(color.outputs['Color'], nodes.get('Principled BSDF').inputs['Base Color'])
    character.data.materials.append(material)
    armature = rig(character, name, ultron)
    bpy.ops.object.select_all(action='DESELECT')
    armature.select_set(True)
    character.select_set(True)
    bpy.ops.export_scene.fbx(filepath=str(OUTPUT / (name + '.fbx')), use_selection=True,
        axis_forward='-Z', axis_up='Y', add_leaf_bones=False, bake_anim=False,
        object_types={'ARMATURE', 'MESH'}, path_mode='STRIP')
    print(name, sum(len(p.vertices) - 2 for p in character.data.polygons), 'triangles /', len(character.data.materials), 'material')


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    if len(args) != 2:
        raise SystemExit('Indica la ruta del GLB de Iron Man y del FBX de Ultrón.')
    prepare(Path(args[0]), 'IronMan', False)
    prepare(Path(args[1]), 'Ultron', True)
