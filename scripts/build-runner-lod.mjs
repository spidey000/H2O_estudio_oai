import { readFile,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Pass the path to meshopt_simplifier.js from meshoptimizer 1.3.0.
const { MeshoptSimplifier } = await import(pathToFileURL(resolve(process.argv[2])));

await MeshoptSimplifier.ready;
const dir = 'public/assets/runner';
const result = {};
for (const name of ['armor-rig','armor-guard','sci-eye','sci-quad','sci-trilobite']) {
  const blob=await readFile(`${dir}/${name}.glb`);
  const jsonLength=blob.readUInt32LE(12);
  const gltf=JSON.parse(blob.subarray(20,20+jsonLength));
  const binary=blob.subarray(28+jsonLength);
  const view=(index,Type)=>{
    const accessor=gltf.accessors[index], view=gltf.bufferViews[accessor.bufferView];
    const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[accessor.type];
    const start=(view.byteOffset ?? 0)+(accessor.byteOffset ?? 0);
    if (view.byteStride && view.byteStride!==width*Type.BYTES_PER_ELEMENT) throw Error('Interleaved geometry');
    return new Type(Uint8Array.from(binary.subarray(start,start+accessor.count*width*Type.BYTES_PER_ELEMENT)).buffer);
  };
  result[name]=[];
  for (const mesh of gltf.meshes) for (const primitive of mesh.primitives) {
    const {POSITION,NORMAL,TEXCOORD_0,COLOR_0,WEIGHTS_0}=primitive.attributes;
    const source=view(primitive.indices,gltf.accessors[primitive.indices].componentType===5125?Uint32Array:Uint16Array);
    const positions=view(POSITION,Float32Array);
    const attributes=[NORMAL,TEXCOORD_0,COLOR_0,WEIGHTS_0].filter(index=>index!==undefined);
    const channels=attributes.map(index=>view(index,Float32Array));
    const weights=attributes.flatMap(index=>Array(({VEC2:2,VEC3:3,VEC4:4})[gltf.accessors[index].type]).fill(index===NORMAL ? .10 : index===TEXCOORD_0 ? .13 : index===COLOR_0 ? .23 : .15));
    const combined=new Float32Array(positions.length/3*weights.length);
    for(let i=0;i<positions.length/3;i++){
      let offset=i*weights.length;
      for(const channel of channels){
        const width=channel.length/(positions.length/3);
        combined.set(channel.subarray(i*width,(i+1)*width),offset);
        offset+=width;
      }
    }
    const target=Math.min(source.length,Math.max(180,Math.floor(source.length*.27/3)*3));
    const [reduced]=MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(source),positions,3,combined,weights.length,weights,null,target,.045);
    const buffer=Buffer.from(new Uint16Array(reduced).buffer);
    result[name].push([positions.length/3,source.length,buffer.toString('base64')]);
    console.log(name, source.length/3,reduced.length/3);
  }
}
await writeFile(dir+'/crowd-lod.json',JSON.stringify(result)+'\n');
