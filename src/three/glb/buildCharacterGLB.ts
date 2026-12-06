import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  ALL_CHARACTERS,
  CharacterCategory,
  CharacterId,
  DogCharacterId,
  FloofieCharacterId,
  KittenCharacterId,
} from '../registry';

export interface LoadedCharacterGLB {
  characterId: CharacterId;
  gltf: GLTF;
  glbBuffer: ArrayBuffer;
  dispose: () => void;
}

// Cache compiled GLB binary buffers so switching back to any of the 22 characters is instant
const glbBufferCache = new Map<CharacterId, ArrayBuffer>();

async function buildGLBBufferForCharacter(
  characterId: CharacterId,
  category: CharacterCategory,
): Promise<ArrayBuffer> {
  let root: THREE.Group;
  let disposeRig: () => void;
  let clips: THREE.AnimationClip[];

  if (category === 'kittens') {
    const [{ KITTEN_MODEL_BUILDERS }, { buildKittenAnimationClips }] =
      await Promise.all([
        import('../kittens'),
        import('../animations/kittenAnimations'),
      ]);
    const rig = KITTEN_MODEL_BUILDERS[characterId as KittenCharacterId]();
    root = rig.root;
    disposeRig = rig.dispose;
    clips = buildKittenAnimationClips();
  } else if (category === 'floofies') {
    const [{ FLOOFIE_MODEL_BUILDERS }, { buildFloofieAnimationClips }] =
      await Promise.all([
        import('../floofies'),
        import('../animations/floofies/floofieAnimations'),
      ]);
    const rig = FLOOFIE_MODEL_BUILDERS[characterId as FloofieCharacterId]();
    root = rig.root;
    disposeRig = rig.dispose;
    clips = buildFloofieAnimationClips();
  } else {
    const [{ buildLazyDogModel }, { buildDogAnimationClips }] =
      await Promise.all([
        import('../dogs'),
        import('../animations/dogs/dogAnimations'),
      ]);
    const rig = await buildLazyDogModel(characterId as DogCharacterId);
    root = rig.root;
    disposeRig = rig.dispose;
    clips = buildDogAnimationClips(characterId as DogCharacterId);
  }

  const exporter = new GLTFExporter();
  const glbResult = await exporter.parseAsync(root, {
    binary: true,
    embedImages: true,
    animations: clips,
  });

  disposeRig();

  if (!(glbResult instanceof ArrayBuffer)) {
    throw new Error(`Expected binary GLB ArrayBuffer for ${characterId}.`);
  }

  return glbResult;
}

export async function buildAndLoadCharacterGLB(
  characterId: CharacterId,
): Promise<LoadedCharacterGLB> {
  const entry = ALL_CHARACTERS.find((c) => c.id === characterId);
  if (!entry) {
    throw new Error(`Unknown character ID: ${characterId}`);
  }

  let glbBuffer = glbBufferCache.get(characterId);
  if (!glbBuffer) {
    glbBuffer = await buildGLBBufferForCharacter(characterId, entry.category);
    glbBufferCache.set(characterId, glbBuffer);
  }

  const loader = new GLTFLoader();
  const gltf = await loader.parseAsync(glbBuffer, '');

  gltf.scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const isOuterShell = mesh.name.startsWith('FloofieFurShell');
      mesh.castShadow = !isOuterShell || mesh.name === 'FloofieFurShell1';
      mesh.receiveShadow = true;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        if (mat && 'envMapIntensity' in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity =
            entry.category === 'floofies' ? 0.78 : 0.72;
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

  return { characterId, gltf, glbBuffer, dispose };
}

export function downloadCharacterGLBBuffer(buffer: ArrayBuffer, filename: string) {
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
