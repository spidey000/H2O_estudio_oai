"""Build the runner's twilight materials from the original rigs and Sci-Fi models.

Usage: python scripts/build-runner-twilight.py <directory with the original GLBs>
Requires NumPy, SciPy and Pillow. Meshes, joints, and animation channels are retained.
"""

import argparse
import io
import json
from pathlib import Path
import struct

import numpy as np
from PIL import Image


OUTPUT = Path(__file__).resolve().parents[1] / 'public/assets/runner'


def png(image):
    buffer = io.BytesIO()
    image.save(buffer, 'PNG', optimize=True)
    return buffer.getvalue()


def jpeg(image):
    buffer = io.BytesIO()
    image.save(buffer, 'JPEG', quality=91, optimize=True)
    return buffer.getvalue()


class Model:
    def __init__(self, path):
        data = path.read_bytes()
        size = struct.unpack_from('<I', data, 12)[0]
        self.definition = json.loads(data[20:20+size])
        self.payload = bytearray(data[28+size:])

    def floats(self, index, dimensions):
        accessor = self.definition['accessors'][index]
        view = self.definition['bufferViews'][accessor['bufferView']]
        return np.ndarray((accessor['count'], dimensions), '<f4', self.payload,
                          view.get('byteOffset', 0) + accessor.get('byteOffset', 0))

    def image_data(self, index):
        image = self.definition['images'][index]
        view = self.definition['bufferViews'][image['bufferView']]
        start = view['byteOffset']
        return bytes(self.payload[start:start+view['byteLength']])

    def add_image(self, image, name, sampler=None):
        data = png(image)
        views = self.definition['bufferViews']
        views.append({'buffer': 0, 'byteOffset': len(self.payload), 'byteLength': len(data)})
        self.payload.extend(data + bytes(-len(data) % 4))
        images = self.definition.setdefault('images', [])
        images.append({'bufferView': len(views)-1, 'mimeType': 'image/png', 'name': name})
        textures = self.definition.setdefault('textures', [])
        textures.append({'source': len(images)-1, **({'sampler': sampler} if sampler is not None else {})})
        return {'index': len(textures)-1}

    def replace_atlas(self, image):
        atlas = self.definition['images'][0]
        view = self.definition['bufferViews'][atlas['bufferView']]
        # The source chest incorporates its atlas after the last animation buffer.
        if atlas['bufferView'] != len(self.definition['bufferViews'])-1:
            raise ValueError('Expected the original Sci-Fi chest atlas at the end of the GLB')
        data = jpeg(image)
        self.payload[view['byteOffset']:] = data + bytes(-len(data) % 4)
        view['byteLength'] = len(data)

    def save(self, path):
        definition = self.definition
        definition['buffers'][0]['byteLength'] = len(self.payload)
        header = json.dumps(definition, separators=(',', ':')).encode()
        header += b' ' * (-len(header) % 4)
        path.write_bytes(struct.pack('<4sII', b'glTF', 2, 28+len(header)+len(self.payload)) +
                         struct.pack('<I4s', len(header), b'JSON') + header +
                         struct.pack('<I4s', len(self.payload), b'BIN\0') + self.payload)


def rain_map():
    from scipy.ndimage import map_coordinates

    rng = np.random.default_rng(1284)
    y, x = np.mgrid[0:512, 0:512] / 512

    def noise(n, m):
        return map_coordinates(rng.normal(size=(n, m)), [y*n, x*m], order=1, mode='grid-wrap')

    wet = noise(6,5) + noise(13,11)*.5 + noise(37,34)*.32 + noise(130,100)*.18
    streak = noise(250,18) + noise(450,64)*.7
    data = np.stack([wet, streak, noise(512,512)], axis=-1)
    image = Image.fromarray(np.clip(data*55+128, 0, 255).astype('uint8'))
    image.save(OUTPUT/'surfaces/rain.webp', quality=90)


def armor(path, hostile=False, gold=(217,164,65)):
    model = Model(path)
    finish, arc = model.definition['materials']
    attributes = model.definition['meshes'][0]['primitives'][0]['attributes']
    colors = model.floats(attributes['COLOR_0'], 3)
    uvs = model.floats(attributes['TEXCOORD_0'], 2)
    # Existing paint encodes distinct finishes as flat vertex colors. Sample the center of
    # each texel so the patches share one draw call and retain the original skinned mesh.
    if hostile:
        original = np.array([[.29,.32,.38], [.50,.55,.63], [.085,.10,.126]])
        palette = [[121,145,164], [187,207,220], [57,68,82]]
        finishes = [(0,52,237), (0,40,248), (0,170,76)]
    else:
        original = np.array([[.418,.019,.048], [.753,.397,.056], [.038,.030,.041], [.133,.004,.024]])
        palette = [[163,13,24], gold, [48,56,68], [114,8,24]]
        finishes = [(255,56,191), (0,64,255), (0,185,20), (210,69,178)]
    index = np.argmin(((colors[:,None] - original)**2).sum(axis=2), axis=1)
    srgb = np.array(palette) / 255
    colors[:] = np.where(srgb > .04045, ((srgb+.055)/1.055)**2.4, srgb/12.92)[index]
    uvs[:] = np.column_stack(((index+.5)/len(finishes), np.full(len(index), .5)))
    del colors, uvs
    swatches = Image.new('RGB', (len(finishes),1))
    # Red stores clear coat, green roughness, blue metallic.
    swatches.putdata(finishes)
    model.definition['samplers'] = [{'magFilter': 9728, 'minFilter': 9728, 'wrapS': 33071, 'wrapT': 33071}]
    texture = model.add_image(swatches, 'Laca, dorado y juntas', 0)
    finish['pbrMetallicRoughness'] = {'metallicFactor': 1, 'roughnessFactor': 1, 'metallicRoughnessTexture': texture}
    if not hostile:
        finish['extensions'] = {'KHR_materials_clearcoat': {'clearcoatFactor': 1, 'clearcoatTexture': texture, 'clearcoatRoughnessFactor': .12}}
        model.definition['extensionsUsed'].append('KHR_materials_clearcoat')
        arc['emissiveFactor'] = [.44,.89,1]
        arc['extensions']['KHR_materials_emissive_strength']['emissiveStrength'] = 1.28
    model.save(OUTPUT / path.name)


def drone(path, roughness):
    model = Model(path)
    for finish in model.definition['materials']:
        finish['pbrMetallicRoughness'].update(metallicFactor=.87,roughnessFactor=roughness)
    model.save(OUTPUT / path.name)


def pod(path):
    model = Model(path)
    image = Image.open(io.BytesIO(model.image_data(0))).convert('RGB')
    color = np.asarray(image).astype(float)
    red, green, blue = color.transpose(2,0,1)
    signal = np.clip((green - blue*1.3 - 25)/109,0,1)*np.clip((green-red*.9)/85,0,1)
    neutral = color @ np.array([.22,.69,.09])
    steel = neutral[:,:,None]*np.array([.68,.74,.83]) + np.array([8,12,17])
    painted = steel*(1-signal[:,:,None]) + np.array([30,172,196])*signal[:,:,None]
    joints = np.array([164,242,255])*signal[:,:,None]
    finish = model.definition['materials'][0]
    model.replace_atlas(Image.fromarray(painted.astype('uint8')))
    # Bright edges in the original atlas are the raised trim; keep the same gray
    # steel on the faces and trim and vary the sharpness of the reflection.
    trim = np.clip((neutral-137)/53,0,1)*(1-signal)
    roughness = .46 - trim*.20
    arm = np.stack((np.full_like(neutral,255),roughness*255,np.full_like(neutral,191)),axis=-1)
    finish['pbrMetallicRoughness'].update(metallicFactor=1,roughnessFactor=1,
        metallicRoughnessTexture=model.add_image(Image.fromarray(arm.astype('uint8')), 'Acero satinado y cantos', 0))
    finish['emissiveFactor'] = [1,1,1]
    mask = Image.fromarray(joints.astype('uint8')).quantize(colors=48, dither=Image.Dither.NONE)
    finish['emissiveTexture'] = model.add_image(mask, 'Juntas del pod', 0)
    model.save(OUTPUT / path.name)


def normalize(vectors):
    return vectors/np.linalg.norm(vectors,axis=-1,keepdims=True)


def radiance(rays):
    height = np.clip(rays[...,1:2],0,1)
    result = np.array([.11,.145,.22]) + height*np.array([.20,.32,.54])
    for vector, power, rgb in [([-.7,.45,.5], 5, [.19,.33,.62]),
                               ([.22,.41,.88], 54, [.97,1.53,2.38]),
                               ([.87,.31,.38], 36, [3.8,1.86,.68]),
                               ([-.88,.29,-.29], 54, [3.4,1.40,.43]),
                               ([.17,.16,-.95], 14, [.38,.27,.25])]:
        response = np.clip(rays @ normalize(vector),0,1)**power
        result += response[...,None]*rgb
    return result


def prefilter(normals, roughness):
    if roughness<=.12:
        return radiance(normals)
    tangent = normalize(np.cross(np.where(abs(normals[:,1:2])>.94, [1,0,0], [0,1,0]), normals))
    bitangent = np.cross(normals, tangent)
    result = np.zeros_like(normals)
    total = np.zeros((len(normals),1))
    # Deterministic spiral samples of the GGX half-vector distribution around N.
    for index in range(72):
        azimuth = index*2.39996323
        elevation = (index+.5)/72
        cosine = np.sqrt((1-elevation)/(1+(roughness**4-1)*elevation))
        sine = np.sqrt(1-cosine*cosine)
        half = cosine*normals+sine*(np.cos(azimuth)*tangent+np.sin(azimuth)*bitangent)
        light = 2*cosine*half-normals
        weight = np.clip((light*normals).sum(axis=1,keepdims=True),0,1)
        result += radiance(light)*weight
        total += weight
    return result/total


def environment():
    width = 64
    faces = [([1,0,0],[0,0,-1],[0,-1,0]), ([-1,0,0],[0,0,1],[0,-1,0]),
             ([0,1,0],[1,0,0],[0,0,1]), ([0,-1,0],[1,0,0],[0,0,-1]),
             ([0,0,1],[1,0,0],[0,-1,0]), ([0,0,-1],[-1,0,0],[0,-1,0])]
    images, mipmaps, offset = [], [], 0
    for level in range(7):
        size = width >> level
        grid = (np.arange(size)+.5)*2/size-1
        u,v = (values.reshape(-1,1) for values in np.meshgrid(grid,grid))
        roughness = min(1, np.sqrt(2**(level/.8)/width))
        for normal, horizontal, vertical in faces:
            rays = normalize(normal + u*horizontal + v*vertical)
            pixel = prefilter(rays, roughness)
            exposure = np.clip(np.floor(255/np.max(pixel,axis=1,keepdims=True)),1,255)/255
            rgbd = np.concatenate(((pixel*exposure)**(1/2.2), exposure),axis=1)
            encoded = png(Image.fromarray(np.round(np.clip(rgbd,0,1)*255).astype('uint8').reshape(size,size,4)))
            images.append(encoded)
            mipmaps.append({'length': len(encoded), 'position': offset})
            offset += len(encoded)
    manifest = {'version': 2, 'width': width, 'imageType': 'image/png',
                'irradiance': {'x':[.04,.01,-.01], 'y':[.065,.10,.17], 'z':[.04,.03,.046],
                               'xx':[.15,.145,.16], 'yy':[.17,.215,.30], 'zz':[.12,.15,.23],
                               'yz':[0,0,0], 'zx':[0,0,0], 'xy':[0,0,0]},
                'specular': {'mipmaps': mipmaps, 'lodGenerationScale': .8}}
    (OUTPUT/'stark-twilight.env').write_bytes(bytes.fromhex('86168796f6d69636')+json.dumps(manifest).encode()+b'\0'+b''.join(images))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    source = parser.parse_args().source
    rain_map()
    armor(source/'armor-rig.glb')
    armor(source/'armor-guard.glb', hostile=True)
    for name,roughness in [('sci-eye',.19), ('sci-quad',.24), ('sci-trilobite',.26)]:
        drone(source/f'{name}.glb', roughness)
    pod(source/'sci-pod.glb')
    environment()
