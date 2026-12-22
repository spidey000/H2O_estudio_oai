import { BrushedPlate } from './runner-finish.js';
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import '@babylonjs/core/Meshes/thinInstanceMesh.js';

const root = '/assets/runner/';

export function runnerAsset(scene, file) {
  let container;
  let disposed = false;
  LoadAssetContainerAsync(`${root}${file}.glb`, scene).then(asset => {
    if (disposed) asset.dispose();
    else {
      for (const material of asset.materials) {
        if (material.name==='Armor paint') new BrushedPlate(material,false);
      }
      if (file.startsWith('sci-') && file!=='sci-pod') {
        for (const material of asset.materials) {
          material.metallic=.90;
          material.roughness=.30;
          new BrushedPlate(material,true);
        }
      }
      if (file==='wrecks') {
        for (const material of asset.materials) material.environmentIntensity=.26;
      }
      container = asset;
    }
  }).catch(() => {
    // Keep the playable geometry when a device fails to load a model.
  });
  return {
    get container() { return container; },
    dispose() {
      disposed = true;
      container?.dispose();
    }
  };
}

export const wreckNames = ['WreckPolice', 'WreckTaxi', 'WreckSUV', 'WreckVan', 'WreckAmbulance'];

export function wreckPiece(asset, name, parent, x, y, z, turn, scale = 1) {
  const source = asset.container?.meshes.find(mesh => mesh.name === name);
  if (!source) return null;
  const piece = source.createInstance(name);
  piece.parent = parent;
  piece.position.set(x, y, z);
  piece.rotationQuaternion = null;
  piece.rotation.y = turn;
  piece.scaling.setAll(scale);
  piece.isPickable = false;
  return piece;
}

export function animatedModel(scene, asset, parent, { size, turn = 0, fitWidth = false, lift = 0 }) {
  const anchor = new TransformNode('Modelo articulado', scene);
  const { rootNodes, animationGroups } = asset.container.instantiateModelsToScene(name => name);
  for (const rootNode of rootNodes) rootNode.parent = anchor;
  const { min, max } = anchor.getHierarchyBoundingVectors(true);
  const span = fitWidth ? max.x - min.x : max.y - min.y;
  const fit = size / Math.max(.1, span);
  anchor.scaling.setAll(fit);
  anchor.position.set(-(max.x + min.x) * fit / 2, lift - min.y * fit, -(max.z + min.z) * fit / 2);
  const pivot = new TransformNode('Orientación', scene);
  anchor.parent = pivot;
  pivot.parent = parent;
  pivot.rotation.y = turn;
  const meshes = anchor.getChildMeshes().filter(mesh=>mesh.getTotalVertices()>0);
  for (const mesh of meshes) mesh.isPickable = false;

  const clips = new Map();
  for (const group of animationGroups) {
    const channels = group.targetedAnimations.map(({ target, animation }) => {
      const property = target[animation.targetProperty];
      return { animation, property, rest: property.clone() };
    });
    clips.set(group.name, { channels, from: group.from, to: group.to });
    group.dispose();
  }
  let lastClip;
  let lastProgress;
  return {
    meshes,
    pose(name, progress) {
      const clip = clips.get(name);
      if (!clip || clip === lastClip && lastProgress === progress) return;
      if (lastClip !== clip) {
        for (const channel of lastClip?.channels ?? []) channel.property.copyFrom(channel.rest);
      }
      const frame = clip.from + (clip.to - clip.from) * progress;
      for (const { animation, property } of clip.channels) property.copyFrom(animation.evaluate(frame));
      lastClip = clip;
      lastProgress = progress;
    }
  };
}

// Several runners share a skeleton pose while retaining their own world transform.
export function crowdPose(scene, asset, options, simplify) {
  const root = new TransformNode('Formación animada',scene);
  const model = animatedModel(scene,asset,root,options);
  for (const mesh of model.meshes) simplify(mesh);
  return crowdInstances(root,model.meshes,model.pose);
}

export function crowdInstances(root, meshes, pose) {
  let capacity = 0;
  const parts = meshes.map(mesh=>{
    const world=mesh.computeWorldMatrix(true).clone();
    const inverse=world.clone().invert();
    // The source is at the origin. Its instances can span the whole road.
    mesh.alwaysSelectAsActiveMesh=true;
    return {mesh,world,inverse,buffer:null};
  });
  const position=new Vector3(), scale=new Vector3();
  const rotation=new Quaternion();
  const transform=new Matrix(), local=new Matrix();
  let count=0;
  return {
    reset() { count=0; },
    add(x,y,z,pitch,yaw,size) {
      if (count===capacity) {
        capacity=Math.max(16,capacity*2);
        for (const part of parts) {
          const buffer=new Float32Array(capacity*16);
          if (part.buffer) buffer.set(part.buffer);
          part.buffer=buffer;
          part.mesh.thinInstanceSetBuffer('matrix',buffer,16,false);
        }
      }
      position.set(x,y,z);
      scale.setAll(size);
      Quaternion.RotationYawPitchRollToRef(yaw,pitch,0,rotation);
      Matrix.ComposeToRef(scale,rotation,position,transform);
      for (const {world,inverse,buffer} of parts) {
        // Babylon composes the thin instance inside the source mesh's world matrix.
        world.multiplyToRef(transform,local);
        local.multiplyToArray(inverse,buffer,count*16);
      }
      count++;
    },
    draw(clip,phase) {
      root.setEnabled(count>0);
      if (!count) return;
      pose?.(clip,phase);
      for (const {mesh} of parts) {
        mesh.thinInstanceCount=count;
        mesh.thinInstanceBufferUpdated('matrix');
      }
    }
  };
}
