import * as THREE from 'three';
import { DogCharacterId } from '../../registry';

interface DogAnimationProfile {
  pelvisBaseY: number;
  baseEarL: [number, number, number];
  baseEarR: [number, number, number];
  isDropEar: boolean;
  baseJawX: number;
  strideAmp: number;
  bounceAmp: number;
  wagAmp: number;
}

const DOG_ANIM_PROFILES: Record<DogCharacterId, DogAnimationProfile> = {
  pomeranian: {
    pelvisBaseY: 0.43 * 0.92 + 0.03,
    baseEarL: [0.06, -0.16, 0.22],
    baseEarR: [0.06, 0.16, -0.22],
    isDropEar: false,
    baseJawX: 0.18,
    strideAmp: 0.34,
    bounceAmp: 1.12,
    wagAmp: 0.32,
  },
  corgi: {
    pelvisBaseY: 0.43 * 0.86 + 0.03,
    baseEarL: [0.06, -0.16, 0.28],
    baseEarR: [0.06, 0.16, -0.28],
    isDropEar: false,
    baseJawX: 0.18,
    strideAmp: 0.29,
    bounceAmp: 1.0,
    wagAmp: 0.42,
  },
  cavalier: {
    pelvisBaseY: 0.43 * 0.96 + 0.03,
    baseEarL: [0.04, -0.16, -0.12],
    baseEarR: [0.04, 0.16, 0.12],
    isDropEar: true,
    baseJawX: 0.0,
    strideAmp: 0.35,
    bounceAmp: 0.98,
    wagAmp: 0.38,
  },
  'shiba-inu': {
    pelvisBaseY: 0.43 * 0.95 + 0.03,
    baseEarL: [0.06, -0.16, 0.22],
    baseEarR: [0.06, 0.16, -0.22],
    isDropEar: false,
    baseJawX: 0.0,
    strideAmp: 0.35,
    bounceAmp: 1.05,
    wagAmp: 0.28,
  },
  'shih-tzu': {
    pelvisBaseY: 0.43 * 0.92 + 0.03,
    baseEarL: [0.04, -0.16, -0.12],
    baseEarR: [0.04, 0.16, 0.12],
    isDropEar: true,
    baseJawX: 0.0,
    strideAmp: 0.32,
    bounceAmp: 1.04,
    wagAmp: 0.36,
  },
  dachshund: {
    pelvisBaseY: 0.43 * 0.78 + 0.03,
    baseEarL: [0.04, -0.16, -0.14],
    baseEarR: [0.04, 0.16, 0.14],
    isDropEar: true,
    baseJawX: 0.0,
    strideAmp: 0.26,
    bounceAmp: 0.88,
    wagAmp: 0.40,
  },
  'french-bulldog': {
    pelvisBaseY: 0.43 * 0.92 + 0.03,
    baseEarL: [0.06, -0.16, 0.20],
    baseEarR: [0.06, 0.16, -0.20],
    isDropEar: false,
    baseJawX: 0.0,
    strideAmp: 0.31,
    bounceAmp: 0.96,
    wagAmp: 0.42,
  },
};

function makeQuatTrack(
  nodeName: string,
  times: number[],
  eulers: [number, number, number][],
  order: THREE.EulerOrder = 'XYZ',
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();

  for (const [rx, ry, rz] of eulers) {
    euler.set(rx, ry, rz, order);
    quat.setFromEuler(euler);
    values.push(quat.x, quat.y, quat.z, quat.w);
  }

  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

function makeVecTrack(
  nodeName: string,
  property: 'position' | 'scale',
  times: number[],
  vecs: [number, number, number][],
): THREE.VectorKeyframeTrack {
  const values: number[] = [];
  for (const [x, y, z] of vecs) {
    values.push(x, y, z);
  }
  return new THREE.VectorKeyframeTrack(`${nodeName}.${property}`, times, values);
}

/**
 * Generates an independent set of all 9 Dog AnimationClips calibrated to the specific breed's proportions:
 * Idle, Walk, Run, Sit, Jump, Happy, Sleep, Bark, and Play.
 */
export function buildDogAnimationClips(
  characterId: DogCharacterId,
): THREE.AnimationClip[] {
  const p = DOG_ANIM_PROFILES[characterId];
  const py = p.pelvisBaseY;
  const [elx, ely, elz] = p.baseEarL;
  const [erx, ery, erz] = p.baseEarR;
  const earSign = p.isDropEar ? -1 : 1;
  const s = p.strideAmp;
  const b = p.bounceAmp;
  const w = p.wagAmp;

  // 1. IDLE: Natural breathing, blinking, subtle ear twitch, tail wag & slight head look
  const idleClip = new THREE.AnimationClip('Idle', 4.0, [
    makeVecTrack('Pelvis', 'position', [0, 2.0, 4.0], [
      [0, py, 0],
      [0, py + 0.008, 0],
      [0, py, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 1.0, 2.0, 3.0, 4.0], [
      [1, 1, 1],
      [1.022, 0.99, 1.022],
      [1, 1, 1],
      [1.022, 0.99, 1.022],
      [1, 1, 1],
    ]),
    makeQuatTrack('HeadPivot', [0, 1.0, 2.0, 3.0, 4.0], [
      [-0.01, 0.04, 0.02],
      [0.02, 0.11, -0.04],
      [-0.01, 0.02, 0.03],
      [0.03, -0.07, 0.01],
      [-0.01, 0.04, 0.02],
    ]),
    makeQuatTrack(
      'EyelidL',
      [0, 1.45, 1.57, 1.7, 3.15, 3.27, 3.4, 4.0],
      [
        [-1.16, -0.22, 0],
        [-1.16, -0.22, 0],
        [0.06, -0.22, 0],
        [-1.16, -0.22, 0],
        [-1.16, -0.22, 0],
        [0.06, -0.22, 0],
        [-1.16, -0.22, 0],
        [-1.16, -0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidR',
      [0, 1.45, 1.57, 1.7, 3.15, 3.27, 3.4, 4.0],
      [
        [-1.16, 0.22, 0],
        [-1.16, 0.22, 0],
        [0.06, 0.22, 0],
        [-1.16, 0.22, 0],
        [-1.16, 0.22, 0],
        [0.06, 0.22, 0],
        [-1.16, 0.22, 0],
        [-1.16, 0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack('EarL', [0, 1.6, 1.8, 2.0, 4.0], [
      [elx, ely, elz],
      [elx, ely, elz],
      [elx + 0.06, ely, elz + 0.11 * earSign],
      [elx, ely, elz],
      [elx, ely, elz],
    ]),
    makeQuatTrack('EarR', [0, 0.85, 1.05, 1.25, 4.0], [
      [erx, ery, erz],
      [erx, ery, erz],
      [erx + 0.06, ery, erz - 0.11 * earSign],
      [erx, ery, erz],
      [erx, ery, erz],
    ]),
    makeQuatTrack('TailBase', [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0], [
      [0, -w * 0.55, -w * 0.2],
      [0, w * 0.55, w * 0.2],
      [0, -w * 0.55, -w * 0.2],
      [0, w * 0.55, w * 0.2],
      [0, -w * 0.55, -w * 0.2],
      [0, w * 0.55, w * 0.2],
      [0, -w * 0.55, -w * 0.2],
      [0, w * 0.55, w * 0.2],
      [0, -w * 0.55, -w * 0.2],
    ]),
    makeQuatTrack('TailMid', [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0], [
      [0, -w * 0.45, 0],
      [0, w * 0.45, 0],
      [0, -w * 0.45, 0],
      [0, w * 0.45, 0],
      [0, -w * 0.45, 0],
      [0, w * 0.45, 0],
      [0, -w * 0.45, 0],
      [0, w * 0.45, 0],
      [0, -w * 0.45, 0],
    ]),
  ]);

  // 2. WALK: Natural four-legged diagonal walk stride with tail balancing
  const walkClip = new THREE.AnimationClip('Walk', 1.15, [
    makeVecTrack('Pelvis', 'position', [0, 0.28, 0.57, 0.86, 1.15], [
      [0, py + 0.03, 0],
      [0, py + 0.055, 0.02],
      [0, py + 0.03, 0],
      [0, py + 0.055, 0.02],
      [0, py + 0.03, 0],
    ]),
    makeQuatTrack('Pelvis', [0, 0.28, 0.57, 0.86, 1.15], [
      [0, 0, 0.03],
      [0, 0.04, 0],
      [0, 0, -0.03],
      [0, -0.04, 0],
      [0, 0, 0.03],
    ]),
    makeQuatTrack('Torso', [0, 0.28, 0.57, 0.86, 1.15], [
      [0.42, 0, 0],
      [0.45, 0.03, 0],
      [0.42, 0, 0],
      [0.45, -0.03, 0],
      [0.42, 0, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.28, 0.57, 0.86, 1.15], [
      [-0.4, 0.03, 0],
      [-0.44, 0, 0.02],
      [-0.4, -0.03, 0],
      [-0.44, 0, -0.02],
      [-0.4, 0.03, 0],
    ]),
    makeQuatTrack('FrontLegL', [0, 0.28, 0.57, 0.86, 1.15], [
      [-s, 0, 0],
      [0.05, 0, 0],
      [s, 0, 0],
      [-0.08, 0, 0],
      [-s, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.28, 0.57, 0.86, 1.15], [
      [s, 0, 0],
      [-0.08, 0, 0],
      [-s, 0, 0],
      [0.05, 0, 0],
      [s, 0, 0],
    ]),
    makeQuatTrack('BackLegL', [0, 0.28, 0.57, 0.86, 1.15], [
      [s * 0.9, 0, 0],
      [-0.08, 0, 0],
      [-s * 0.9, 0, 0],
      [0.05, 0, 0],
      [s * 0.9, 0, 0],
    ]),
    makeQuatTrack('BackLegR', [0, 0.28, 0.57, 0.86, 1.15], [
      [-s * 0.9, 0, 0],
      [0.05, 0, 0],
      [s * 0.9, 0, 0],
      [-0.08, 0, 0],
      [-s * 0.9, 0, 0],
    ]),
    makeQuatTrack('EarL', [0, 0.28, 0.57, 0.86, 1.15], [
      [elx, ely, elz],
      [elx + 0.08, ely, elz + 0.06],
      [elx, ely, elz],
      [elx + 0.08, ely, elz + 0.06],
      [elx, ely, elz],
    ]),
    makeQuatTrack('EarR', [0, 0.28, 0.57, 0.86, 1.15], [
      [erx, ery, erz],
      [erx + 0.08, ery, erz - 0.06],
      [erx, ery, erz],
      [erx + 0.08, ery, erz - 0.06],
      [erx, ery, erz],
    ]),
    makeQuatTrack('TailBase', [0, 0.28, 0.57, 0.86, 1.15], [
      [0.35, -w * 0.8, -0.1],
      [0.42, 0, 0],
      [0.35, w * 0.8, 0.1],
      [0.42, 0, 0],
      [0.35, -w * 0.8, -0.1],
    ]),
  ]);

  // 3. RUN: Energetic cartoon bounding run with smooth bounce & leg extension
  const runClip = new THREE.AnimationClip('Run', 0.62, [
    makeVecTrack('Pelvis', 'position', [0, 0.15, 0.31, 0.46, 0.62], [
      [0, py + 0.02, 0],
      [0, py + 0.16 * b, 0.04],
      [0, py + 0.08 * b, 0],
      [0, py - 0.01, -0.02],
      [0, py + 0.02, 0],
    ]),
    makeQuatTrack('Torso', [0, 0.15, 0.31, 0.46, 0.62], [
      [0.58, 0, 0],
      [0.38, 0, 0],
      [0.54, 0, 0],
      [0.68, 0, 0],
      [0.58, 0, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 0.15, 0.31, 0.46, 0.62], [
      [1.04, 0.96, 1.04],
      [0.95, 1.06, 0.97],
      [1, 1, 1],
      [1.05, 0.94, 1.05],
      [1.04, 0.96, 1.04],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.15, 0.31, 0.46, 0.62], [
      [-0.52, 0, 0],
      [-0.34, 0, 0],
      [-0.48, 0, 0],
      [-0.6, 0, 0],
      [-0.52, 0, 0],
    ]),
    makeQuatTrack('FrontLegL', [0, 0.15, 0.31, 0.46, 0.62], [
      [s * 1.2, 0, 0],
      [-s * 1.6, 0, 0],
      [-s * 0.7, 0, 0],
      [s * 1.4, 0, 0],
      [s * 1.2, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.15, 0.31, 0.46, 0.62], [
      [s * 0.9, 0, 0],
      [-s * 1.4, 0, 0],
      [-s * 0.9, 0, 0],
      [s * 1.25, 0, 0],
      [s * 0.9, 0, 0],
    ]),
    makeQuatTrack('BackLegL', [0, 0.15, 0.31, 0.46, 0.62], [
      [-s * 1.4, 0, 0],
      [s * 1.3, 0, 0],
      [s * 0.9, 0, 0],
      [-s * 1.2, 0, 0],
      [-s * 1.4, 0, 0],
    ]),
    makeQuatTrack('BackLegR', [0, 0.15, 0.31, 0.46, 0.62], [
      [-s * 1.15, 0, 0],
      [s * 1.45, 0, 0],
      [s * 0.7, 0, 0],
      [-s * 1.35, 0, 0],
      [-s * 1.15, 0, 0],
    ]),
    makeQuatTrack('EarL', [0, 0.15, 0.31, 0.46, 0.62], [
      [elx, ely, elz],
      [elx - 0.14, ely, elz + 0.15 * earSign],
      [elx + 0.12, ely, elz - 0.08 * earSign],
      [elx + 0.16, ely, elz],
      [elx, ely, elz],
    ]),
    makeQuatTrack('EarR', [0, 0.15, 0.31, 0.46, 0.62], [
      [erx, ery, erz],
      [erx - 0.14, ery, erz - 0.15 * earSign],
      [erx + 0.12, ery, erz + 0.08 * earSign],
      [erx + 0.16, ery, erz],
      [erx, ery, erz],
    ]),
    makeQuatTrack('TailBase', [0, 0.31, 0.62], [
      [0.55, -w, 0],
      [0.35, w, 0],
      [0.55, -w, 0],
    ]),
  ]);

  // 4. SIT: Smooth transition from standing into sitting pose with relaxed head look & tail wag
  const sitClip = new THREE.AnimationClip('Sit', 3.4, [
    makeVecTrack('Pelvis', 'position', [0, 0.65, 1.7, 3.4], [
      [0, py + 0.04, 0],
      [0, py - 0.01, 0],
      [0, py, 0],
      [0, py, 0],
    ]),
    makeQuatTrack('Torso', [0, 0.65, 1.7, 3.4], [
      [0.34, 0, 0],
      [-0.08, 0, 0],
      [-0.05, 0.03, 0],
      [-0.05, 0, 0],
    ]),
    makeQuatTrack('FrontLegL', [0, 0.65, 3.4], [
      [-0.18, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.65, 3.4], [
      [-0.18, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.65, 1.5, 2.5, 3.4], [
      [-0.25, 0, 0],
      [-0.02, 0.11, 0.04],
      [0.02, -0.13, -0.05],
      [-0.01, 0.07, 0.02],
      [-0.02, 0.04, 0.01],
    ]),
    makeQuatTrack('TailBase', [0, 0.85, 1.7, 2.55, 3.4], [
      [0.15, -w * 0.5, 0],
      [0, w * 0.7, 0],
      [0, -w * 0.6, 0],
      [0, w * 0.6, 0],
      [0, -w * 0.5, 0],
    ]),
  ]);

  // 5. JUMP: Cartoon anticipation crouch -> high leap -> soft landing bounce
  const jumpClip = new THREE.AnimationClip('Jump', 1.6, [
    makeVecTrack('Pelvis', 'position', [0, 0.25, 0.58, 0.85, 1.15, 1.32, 1.6], [
      [0, py, 0],
      [0, py - 0.08, -0.03],
      [0, py + 0.5 * b, 0.07],
      [0, py + 0.54 * b, 0.05],
      [0, py - 0.04, 0.02],
      [0, py + 0.02, 0],
      [0, py, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 0.25, 0.58, 0.85, 1.15, 1.35, 1.6], [
      [1, 1, 1],
      [1.1, 0.86, 1.1],
      [0.92, 1.12, 0.94],
      [0.96, 1.05, 0.96],
      [1.12, 0.84, 1.12],
      [1, 1, 1],
      [1, 1, 1],
    ]),
    makeQuatTrack('Torso', [0, 0.25, 0.58, 0.85, 1.15, 1.6], [
      [0, 0, 0],
      [0.24, 0, 0],
      [-0.22, 0, 0],
      [0.1, 0, 0],
      [0.16, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.25, 0.58, 1.15, 1.6], [
      [0, 0, 0],
      [-0.18, 0, 0],
      [-0.08, 0, 0],
      [0.12, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('FrontLegL', [0, 0.25, 0.58, 0.9, 1.15, 1.6], [
      [0, 0, 0],
      [0.25, 0, 0],
      [-0.65, 0, 0],
      [-0.4, 0, 0],
      [0.15, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.25, 0.58, 0.9, 1.15, 1.6], [
      [0, 0, 0],
      [0.25, 0, 0],
      [-0.65, 0, 0],
      [-0.4, 0, 0],
      [0.15, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('BackLegL', [0, 0.25, 0.58, 0.9, 1.15, 1.6], [
      [0, 0, 0],
      [-0.25, 0, 0],
      [0.62, 0, 0],
      [0.35, 0, 0],
      [-0.12, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('BackLegR', [0, 0.25, 0.58, 0.9, 1.15, 1.6], [
      [0, 0, 0],
      [-0.25, 0, 0],
      [0.62, 0, 0],
      [0.35, 0, 0],
      [-0.12, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('EarL', [0, 0.58, 1.15, 1.6], [
      [elx, ely, elz],
      [elx - 0.16, ely, elz + 0.16 * earSign],
      [elx + 0.14, ely, elz - 0.08 * earSign],
      [elx, ely, elz],
    ]),
    makeQuatTrack('EarR', [0, 0.58, 1.15, 1.6], [
      [erx, ery, erz],
      [erx - 0.16, ery, erz - 0.16 * earSign],
      [erx + 0.14, ery, erz + 0.08 * earSign],
      [erx, ery, erz],
    ]),
    makeQuatTrack('TailBase', [0, 0.58, 1.15, 1.6], [
      [0, 0, 0],
      [0.45, w * 0.5, 0],
      [-0.15, 0, 0],
      [0, 0, 0],
    ]),
  ]);

  // 6. HAPPY: Excited rapid tail wagging, cheerful hops, playful head wiggle & happy open jaw
  const happyClip = new THREE.AnimationClip('Happy', 1.6, [
    makeVecTrack('Pelvis', 'position', [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6], [
      [0, py, 0],
      [0, py + 0.09 * b, 0],
      [0, py, 0],
      [0, py + 0.1 * b, 0],
      [0, py, 0],
      [0, py + 0.09 * b, 0],
      [0, py, 0],
      [0, py + 0.08 * b, 0],
      [0, py, 0],
    ]),
    makeQuatTrack('Torso', [0, 0.4, 0.8, 1.2, 1.6], [
      [0, -0.05, -0.04],
      [0, 0.06, 0.05],
      [0, -0.06, -0.05],
      [0, 0.05, 0.04],
      [0, -0.05, -0.04],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.4, 0.8, 1.2, 1.6], [
      [-0.04, 0.08, 0.1],
      [0.02, -0.08, -0.1],
      [-0.04, 0.08, 0.1],
      [0.02, -0.08, -0.1],
      [-0.04, 0.08, 0.1],
    ]),
    makeQuatTrack('Jaw', [0, 0.4, 0.8, 1.2, 1.6], [
      [Math.max(p.baseJawX, 0.2), 0, 0],
      [Math.max(p.baseJawX, 0.28), 0, 0],
      [Math.max(p.baseJawX, 0.2), 0, 0],
      [Math.max(p.baseJawX, 0.28), 0, 0],
      [Math.max(p.baseJawX, 0.2), 0, 0],
    ]),
    makeQuatTrack('TailBase', [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6], [
      [0.12, -w * 1.4, -0.18],
      [0.12, w * 1.4, 0.18],
      [0.12, -w * 1.4, -0.18],
      [0.12, w * 1.4, 0.18],
      [0.12, -w * 1.4, -0.18],
      [0.12, w * 1.4, 0.18],
      [0.12, -w * 1.4, -0.18],
      [0.12, w * 1.4, 0.18],
      [0.12, -w * 1.4, -0.18],
    ]),
    makeQuatTrack('TailMid', [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6], [
      [0, -w, 0],
      [0, w, 0],
      [0, -w, 0],
      [0, w, 0],
      [0, -w, 0],
      [0, w, 0],
      [0, -w, 0],
      [0, w, 0],
      [0, -w, 0],
    ]),
  ]);

  // 7. SLEEP: Eyes closed, gentle breathing, relaxed lowered posture
  const sleepClip = new THREE.AnimationClip('Sleep', 4.5, [
    makeVecTrack('Pelvis', 'position', [0, 2.25, 4.5], [
      [0, py - 0.11, 0],
      [0, py - 0.098, 0],
      [0, py - 0.11, 0],
    ]),
    makeQuatTrack('Torso', [0, 4.5], [
      [0.4, 0, 0],
      [0.4, 0, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 2.25, 4.5], [
      [1.06, 0.92, 1.06],
      [1.1, 0.955, 1.1],
      [1.06, 0.92, 1.06],
    ]),
    makeQuatTrack('HeadPivot', [0, 2.25, 4.5], [
      [-0.14, 0.18, 0.16],
      [-0.11, 0.18, 0.18],
      [-0.14, 0.18, 0.16],
    ]),
    makeQuatTrack('FrontLegL', [0, 4.5], [
      [-1.02, 0, 0.14],
      [-1.02, 0, 0.14],
    ]),
    makeQuatTrack('FrontLegR', [0, 4.5], [
      [-1.02, 0, -0.14],
      [-1.02, 0, -0.14],
    ]),
    makeQuatTrack(
      'EyelidL',
      [0, 4.5],
      [
        [0.08, -0.22, 0],
        [0.08, -0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidR',
      [0, 4.5],
      [
        [0.08, 0.22, 0],
        [0.08, 0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack('EarL', [0, 2.25, 4.5], [
      [elx + 0.06, ely, elz + 0.18 * earSign],
      [elx + 0.08, ely, elz + 0.2 * earSign],
      [elx + 0.06, ely, elz + 0.18 * earSign],
    ]),
    makeQuatTrack('EarR', [0, 2.25, 4.5], [
      [erx + 0.06, ery, erz - 0.18 * earSign],
      [erx + 0.08, ery, erz - 0.2 * earSign],
      [erx + 0.06, ery, erz - 0.18 * earSign],
    ]),
    makeQuatTrack('TailBase', [0, 2.25, 4.5], [
      [-0.1, 0.12, 0.05],
      [-0.1, 0.18, 0.07],
      [-0.1, 0.12, 0.05],
    ]),
  ]);

  // 8. BARK: Crisp mouth opening/closing twice ("Woof! Woof!"), lively head pop & chest reaction
  const barkClip = new THREE.AnimationClip('Bark', 1.75, [
    makeVecTrack('Pelvis', 'position', [0, 0.2, 0.36, 0.62, 0.8, 0.96, 1.25, 1.75], [
      [0, py, 0],
      [0, py - 0.02, 0],
      [0, py + 0.055 * b, 0.02],
      [0, py, 0],
      [0, py - 0.02, 0],
      [0, py + 0.06 * b, 0.02],
      [0, py, 0],
      [0, py, 0],
    ]),
    makeQuatTrack('Torso', [0, 0.2, 0.36, 0.62, 0.8, 0.96, 1.25, 1.75], [
      [0, 0, 0],
      [0.08, 0, 0],
      [-0.12, 0, 0],
      [0.02, 0, 0],
      [0.08, 0, 0],
      [-0.14, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.2, 0.36, 0.62, 0.8, 0.96, 1.25, 1.75], [
      [0, 0, 0],
      [0.08, 0, 0],
      [-0.22, 0.04, 0.04],
      [0.02, 0, 0],
      [0.08, 0, 0],
      [-0.24, -0.04, -0.04],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    // Visible mouth opening & closing!
    makeQuatTrack('Jaw', [0, 0.22, 0.36, 0.58, 0.82, 0.96, 1.22, 1.75], [
      [p.baseJawX, 0, 0],
      [p.baseJawX, 0, 0],
      [0.48, 0, 0],
      [p.baseJawX + 0.04, 0, 0],
      [p.baseJawX, 0, 0],
      [0.52, 0, 0],
      [p.baseJawX, 0, 0],
      [p.baseJawX, 0, 0],
    ]),
    makeQuatTrack('EarL', [0, 0.36, 0.62, 0.96, 1.25, 1.75], [
      [elx, ely, elz],
      [elx - 0.14, ely, elz + 0.16 * earSign],
      [elx, ely, elz],
      [elx - 0.14, ely, elz + 0.16 * earSign],
      [elx, ely, elz],
      [elx, ely, elz],
    ]),
    makeQuatTrack('EarR', [0, 0.36, 0.62, 0.96, 1.25, 1.75], [
      [erx, ery, erz],
      [erx - 0.14, ery, erz - 0.16 * earSign],
      [erx, ery, erz],
      [erx - 0.14, ery, erz - 0.16 * earSign],
      [erx, ery, erz],
      [erx, ery, erz],
    ]),
    makeQuatTrack('TailBase', [0, 0.36, 0.68, 0.96, 1.35, 1.75], [
      [0, -w * 0.5, 0],
      [0.2, w, 0],
      [0.05, -w, 0],
      [0.2, w, 0],
      [0, -w * 0.5, 0],
      [0, -w * 0.5, 0],
    ]),
  ]);

  // 9. PLAY: Head tilting, curious looking around, front paw batting & playful tail wag
  const playClip = new THREE.AnimationClip('Play', 2.8, [
    makeVecTrack('Pelvis', 'position', [0, 0.65, 1.4, 2.1, 2.8], [
      [0, py, 0],
      [0, py + 0.025, 0.02],
      [0, py, 0],
      [0, py + 0.025, 0.02],
      [0, py, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.5, 1.1, 1.7, 2.2, 2.8], [
      [0, 0, 0],
      [0.05, 0.24, 0.25],
      [-0.04, -0.24, -0.24],
      [0.06, 0.18, 0.18],
      [-0.03, -0.14, -0.14],
      [0, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.42, 0.78, 1.12, 1.48, 1.9, 2.8], [
      [0, 0, 0],
      [-0.92, 0, -0.22],
      [-0.52, 0, -0.1],
      [-1.02, 0, -0.25],
      [-0.48, 0, -0.08],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('EarL', [0, 0.5, 1.1, 2.2, 2.8], [
      [elx, ely, elz],
      [elx + 0.12, ely, elz + 0.1 * earSign],
      [elx - 0.06, ely, elz - 0.1 * earSign],
      [elx + 0.1, ely, elz + 0.08 * earSign],
      [elx, ely, elz],
    ]),
    makeQuatTrack('EarR', [0, 0.5, 1.1, 2.2, 2.8], [
      [erx, ery, erz],
      [erx - 0.06, ery, erz + 0.1 * earSign],
      [erx + 0.12, ery, erz - 0.1 * earSign],
      [erx - 0.06, ery, erz + 0.08 * earSign],
      [erx, ery, erz],
    ]),
    makeQuatTrack('TailBase', [0, 0.45, 0.9, 1.4, 1.9, 2.4, 2.8], [
      [0, 0, 0],
      [0.15, w, 0.14],
      [-0.08, -w, -0.1],
      [0.15, w, 0.14],
      [-0.08, -w, -0.1],
      [0.1, w * 0.6, 0.08],
      [0, 0, 0],
    ]),
  ]);

  return [
    idleClip,
    walkClip,
    runClip,
    sitClip,
    jumpClip,
    happyClip,
    sleepClip,
    barkClip,
    playClip,
  ];
}
