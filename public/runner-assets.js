import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';

const root = '/assets/runner/';

export function runnerAsset(scene, file) {
  let container;
  let disposed = false;
  LoadAssetContainerAsync(`${root}${file}.glb`, scene).then(asset => {
    if (disposed) asset.dispose();
    else {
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
  for (const mesh of anchor.getChildMeshes()) mesh.isPickable = false;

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
