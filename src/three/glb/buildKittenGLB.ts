import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildKittenAnimationClips } from '../animations/kittenAnimations';
import { KITTEN_MODEL_BUILDERS } from '../kittens';
import { KittenCharacterId } from '../registry';

export interface LoadedGLBCharacter {
  characterId: KittenCharacterId;
  gltf: GLTF;
  glbBuffer: ArrayBuffer;
  dispose: () => void;
}

export async function buildAndLoadKittenGLB(
  characterId: KittenCharacterId,
): Promise<LoadedGLBCharacter> {
  const builder = KITTEN_MODEL_BUILDERS[characterId];
  const rig = builder();
  const clips = buildKittenAnimationClips();

  const exporter = new GLTFExporter();
  const glbResult = await exporter.parseAsync(rig.root, {
    binary: true,
    embedImages: true,
    animations: clips,
  });

  rig.dispose();

  if (!(glbResult instanceof ArrayBuffer)) {
    throw new Error(`Expected binary GLB ArrayBuffer for ${characterId}.`);
  }

  const loader = new GLTFLoader();
  const gltf = await loader.parseAsync(glbResult, '');

  gltf.scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        if (mat && 'envMapIntensity' in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.72;
        }
      });
    }
  });

  const dispose = () => {
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          const std = m as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.bumpMap?.dispose();
          std.normalMap?.dispose();
          std.roughnessMap?.dispose();
          m.dispose();
        });
      }
    });
  };

  return { characterId, gltf, glbBuffer: glbResult, dispose };
}

export function downloadGLBBuffer(buffer: ArrayBuffer, filename: string) {
  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
