import * as THREE from 'three';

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
 * Generates all 7 independent AnimationClips targeting our kitten rig node names.
 * Embedded directly into the exported .glb and driven by THREE.AnimationMixer.
 */
export function buildKittenAnimationClips(): THREE.AnimationClip[] {
  // 1. IDLE: Cozy sitting silhouette matching reference image + breathing, blinking, head, ear & tail motion
  const idleClip = new THREE.AnimationClip('Idle', 4.0, [
    makeVecTrack('Pelvis', 'position', [0, 2, 4], [
      [0, 0.46, 0],
      [0, 0.468, 0],
      [0, 0.46, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 1.0, 2.0, 3.0, 4.0], [
      [1, 1, 1],
      [1.022, 0.99, 1.022],
      [1, 1, 1],
      [1.022, 0.99, 1.022],
      [1, 1, 1],
    ]),
    makeQuatTrack('HeadPivot', [0, 1.0, 2.0, 3.0, 4.0], [
      [-0.02, 0.08, 0.02],
      [0.02, 0.14, -0.04],
      [-0.01, 0.04, 0.03],
      [0.03, -0.04, 0.01],
      [-0.02, 0.08, 0.02],
    ]),
    // Gentle double-blink around t = 1.6s and 3.3s
    makeQuatTrack('EyelidL', [0, 1.5, 1.62, 1.75, 3.2, 3.32, 3.45, 4.0], [
      [-1.12, -0.22, 0],
      [-1.12, -0.22, 0],
      [0.05, -0.22, 0],
      [-1.12, -0.22, 0],
      [-1.12, -0.22, 0],
      [0.05, -0.22, 0],
      [-1.12, -0.22, 0],
      [-1.12, -0.22, 0],
    ], 'YXZ'),
    makeQuatTrack('EyelidR', [0, 1.5, 1.62, 1.75, 3.2, 3.32, 3.45, 4.0], [
      [-1.12, 0.22, 0],
      [-1.12, 0.22, 0],
      [0.05, 0.22, 0],
      [-1.12, 0.22, 0],
      [-1.12, 0.22, 0],
      [0.05, 0.22, 0],
      [-1.12, 0.22, 0],
      [-1.12, 0.22, 0],
    ], 'YXZ'),
    makeQuatTrack('EarL', [0, 1.8, 2.0, 2.2, 4.0], [
      [0.08, -0.18, 0.44],
      [0.08, -0.18, 0.44],
      [0.14, -0.22, 0.56],
      [0.08, -0.18, 0.44],
      [0.08, -0.18, 0.44],
    ]),
    makeQuatTrack('EarR', [0, 0.9, 1.1, 1.3, 4.0], [
      [0.08, 0.18, -0.44],
      [0.08, 0.18, -0.44],
      [0.14, 0.22, -0.56],
      [0.08, 0.18, -0.44],
      [0.08, 0.18, -0.44],
    ]),
    makeQuatTrack('TailBase', [0, 1.0, 2.0, 3.0, 4.0], [
      [0, 0, 0],
      [0.04, 0.12, 0.05],
      [0, 0, 0],
      [-0.04, -0.10, -0.04],
      [0, 0, 0],
    ]),
    makeQuatTrack('TailMid', [0, 1.0, 2.0, 3.0, 4.0], [
      [0, 0, 0],
      [0.06, 0.14, 0],
      [0, 0, 0],
      [-0.05, -0.12, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('TailTip', [0, 1.0, 2.0, 3.0, 4.0], [
      [0, 0, 0],
      [0.08, 0.16, 0.06],
      [0, 0, 0],
      [-0.06, -0.14, -0.04],
      [0, 0, 0],
    ]),
  ]);

  // 2. WALK: Four-legged diagonal walk stride with horizontal torso & tail balance
  const walkClip = new THREE.AnimationClip('Walk', 1.2, [
    makeVecTrack('Pelvis', 'position', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0.50, 0],
      [0, 0.53, 0.02],
      [0, 0.50, 0],
      [0, 0.53, 0.02],
      [0, 0.50, 0],
    ]),
    makeQuatTrack('Pelvis', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0, 0.03],
      [0, 0.04, 0],
      [0, 0, -0.03],
      [0, -0.04, 0],
      [0, 0, 0.03],
    ]),
    makeQuatTrack('Torso', [0, 0.3, 0.6, 0.9, 1.2], [
      [0.44, 0, 0],
      [0.47, 0.03, 0],
      [0.44, 0, 0],
      [0.47, -0.03, 0],
      [0.44, 0, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.3, 0.6, 0.9, 1.2], [
      [-0.42, 0.03, 0],
      [-0.46, 0, 0.02],
      [-0.42, -0.03, 0],
      [-0.46, 0, -0.02],
      [-0.42, 0.03, 0],
    ]),
    // Diagonal Gait: FL + BR vs FR + BL
    makeQuatTrack('FrontLegL', [0, 0.3, 0.6, 0.9, 1.2], [
      [-0.36, 0, 0],
      [0.05, 0, 0],
      [0.36, 0, 0],
      [-0.08, 0, 0],
      [-0.36, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.3, 0.6, 0.9, 1.2], [
      [0.36, 0, 0],
      [-0.08, 0, 0],
      [-0.36, 0, 0],
      [0.05, 0, 0],
      [0.36, 0, 0],
    ]),
    makeQuatTrack('BackLegL', [0, 0.3, 0.6, 0.9, 1.2], [
      [0.32, 0, 0],
      [-0.08, 0, 0],
      [-0.32, 0, 0],
      [0.05, 0, 0],
      [0.32, 0, 0],
    ]),
    makeQuatTrack('BackLegR', [0, 0.3, 0.6, 0.9, 1.2], [
      [-0.32, 0, 0],
      [0.05, 0, 0],
      [0.32, 0, 0],
      [-0.08, 0, 0],
      [-0.32, 0, 0],
    ]),
    makeQuatTrack('TailBase', [0, 0.3, 0.6, 0.9, 1.2], [
      [0.45, -0.35, -0.15],
      [0.52, -0.15, 0],
      [0.45, 0.10, 0.15],
      [0.52, -0.15, 0],
      [0.45, -0.35, -0.15],
    ]),
    makeQuatTrack('TailMid', [0, 0.6, 1.2], [
      [0.12, -0.25, 0],
      [0.12, 0.22, 0],
      [0.12, -0.25, 0],
    ]),
  ]);

  // 3. RUN: Energetic cartoon bounding gallop with natural body bounce
  const runClip = new THREE.AnimationClip('Run', 0.65, [
    makeVecTrack('Pelvis', 'position', [0, 0.16, 0.32, 0.48, 0.65], [
      [0, 0.48, 0],
      [0, 0.64, 0.04],
      [0, 0.56, 0],
      [0, 0.45, -0.02],
      [0, 0.48, 0],
    ]),
    makeQuatTrack('Torso', [0, 0.16, 0.32, 0.48, 0.65], [
      [0.62, 0, 0],
      [0.42, 0, 0],
      [0.58, 0, 0],
      [0.72, 0, 0],
      [0.62, 0, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 0.16, 0.32, 0.48, 0.65], [
      [1.04, 0.96, 1.04],
      [0.95, 1.06, 0.98],
      [1.0, 1.0, 1.0],
      [1.05, 0.94, 1.05],
      [1.04, 0.96, 1.04],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.16, 0.32, 0.48, 0.65], [
      [-0.56, 0, 0],
      [-0.38, 0, 0],
      [-0.52, 0, 0],
      [-0.65, 0, 0],
      [-0.56, 0, 0],
    ]),
    makeQuatTrack('FrontLegL', [0, 0.16, 0.32, 0.48, 0.65], [
      [0.45, 0, 0],
      [-0.62, 0, 0],
      [-0.25, 0, 0],
      [0.52, 0, 0],
      [0.45, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.16, 0.32, 0.48, 0.65], [
      [0.32, 0, 0],
      [-0.52, 0, 0],
      [-0.35, 0, 0],
      [0.48, 0, 0],
      [0.32, 0, 0],
    ]),
    makeQuatTrack('BackLegL', [0, 0.16, 0.32, 0.48, 0.65], [
      [-0.52, 0, 0],
      [0.48, 0, 0],
      [0.32, 0, 0],
      [-0.45, 0, 0],
      [-0.52, 0, 0],
    ]),
    makeQuatTrack('BackLegR', [0, 0.16, 0.32, 0.48, 0.65], [
      [-0.42, 0, 0],
      [0.54, 0, 0],
      [0.24, 0, 0],
      [-0.50, 0, 0],
      [-0.42, 0, 0],
    ]),
    makeQuatTrack('TailBase', [0, 0.32, 0.65], [
      [0.65, -0.30, 0],
      [0.42, 0.15, 0],
      [0.65, -0.30, 0],
    ]),
  ]);

  // 4. SIT: Smooth transition from upright stand down into classic sitting pose + head look & tail curl
  const sitClip = new THREE.AnimationClip('Sit', 3.4, [
    makeVecTrack('Pelvis', 'position', [0, 0.65, 1.7, 3.4], [
      [0, 0.51, 0],
      [0, 0.45, 0],
      [0, 0.46, 0],
      [0, 0.46, 0],
    ]),
    makeQuatTrack('Torso', [0, 0.65, 1.7, 3.4], [
      [0.34, 0, 0],
      [-0.08, 0, 0],
      [-0.06, 0.03, 0],
      [-0.06, 0, 0],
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
      [-0.02, 0.12, 0.04],
      [0.02, -0.14, -0.05],
      [-0.01, 0.08, 0.02],
      [-0.02, 0.08, 0.02],
    ]),
    makeQuatTrack('TailBase', [0, 0.8, 2.1, 3.4], [
      [0.25, -0.2, 0],
      [0, 0.14, 0],
      [0, -0.08, 0],
      [0, 0.04, 0],
    ]),
  ]);

  // 5. JUMP: Anticipation crouch -> joyful high leap -> stretched midair -> cushioned landing
  const jumpClip = new THREE.AnimationClip('Jump', 1.6, [
    makeVecTrack('Pelvis', 'position', [0, 0.25, 0.58, 0.85, 1.15, 1.32, 1.6], [
      [0, 0.46, 0],
      [0, 0.38, -0.04],
      [0, 0.96, 0.08],
      [0, 1.02, 0.06],
      [0, 0.42, 0.02],
      [0, 0.47, 0],
      [0, 0.46, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 0.25, 0.58, 0.85, 1.15, 1.35, 1.6], [
      [1, 1, 1],
      [1.10, 0.86, 1.10],
      [0.92, 1.12, 0.94],
      [0.96, 1.05, 0.96],
      [1.12, 0.84, 1.12],
      [1, 1, 1],
      [1, 1, 1],
    ]),
    makeQuatTrack('Torso', [0, 0.25, 0.58, 0.85, 1.15, 1.6], [
      [0, 0, 0],
      [0.25, 0, 0],
      [-0.22, 0, 0],
      [0.10, 0, 0],
      [0.18, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.25, 0.58, 1.15, 1.6], [
      [0, 0, 0],
      [-0.18, 0, 0],
      [-0.10, 0, 0],
      [0.12, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('FrontLegL', [0, 0.25, 0.58, 0.9, 1.15, 1.6], [
      [0, 0, 0],
      [0.25, 0, 0],
      [-0.65, 0, 0],
      [-0.40, 0, 0],
      [0.15, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('FrontLegR', [0, 0.25, 0.58, 0.9, 1.15, 1.6], [
      [0, 0, 0],
      [0.25, 0, 0],
      [-0.65, 0, 0],
      [-0.40, 0, 0],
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
      [0.08, -0.18, 0.44],
      [0.25, -0.18, 0.34],
      [-0.08, -0.18, 0.54],
      [0.08, -0.18, 0.44],
    ]),
    makeQuatTrack('EarR', [0, 0.58, 1.15, 1.6], [
      [0.08, 0.18, -0.44],
      [0.25, 0.18, -0.34],
      [-0.08, 0.18, -0.54],
      [0.08, 0.18, -0.44],
    ]),
    makeQuatTrack('TailBase', [0, 0.58, 1.15, 1.6], [
      [0, 0, 0],
      [0.45, 0.1, 0],
      [-0.15, 0, 0],
      [0, 0, 0],
    ]),
  ]);

  // 6. PLAYFUL: Curious head tilts, looking left/right, cute paw batting & tail wag
  const playfulClip = new THREE.AnimationClip('Playful', 2.8, [
    makeVecTrack('Pelvis', 'position', [0, 0.7, 1.4, 2.1, 2.8], [
      [0, 0.46, 0],
      [0, 0.48, 0.02],
      [0, 0.46, 0],
      [0, 0.48, 0.02],
      [0, 0.46, 0],
    ]),
    makeQuatTrack('HeadPivot', [0, 0.5, 1.1, 1.7, 2.2, 2.8], [
      [0, 0, 0],
      [0.04, 0.24, 0.24],
      [-0.04, -0.24, -0.22],
      [0.06, 0.18, 0.16],
      [-0.03, -0.12, -0.14],
      [0, 0, 0],
    ]),
    // Cute paw wave / batting twice!
    makeQuatTrack('FrontLegR', [0, 0.45, 0.8, 1.15, 1.5, 1.9, 2.8], [
      [0, 0, 0],
      [-0.95, 0, -0.22],
      [-0.55, 0, -0.12],
      [-1.05, 0, -0.26],
      [-0.50, 0, -0.10],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    makeQuatTrack('EarL', [0, 0.5, 1.1, 2.2, 2.8], [
      [0.08, -0.18, 0.44],
      [0.16, -0.12, 0.34],
      [0.02, -0.24, 0.54],
      [0.15, -0.12, 0.36],
      [0.08, -0.18, 0.44],
    ]),
    makeQuatTrack('EarR', [0, 0.5, 1.1, 2.2, 2.8], [
      [0.08, 0.18, -0.44],
      [0.02, 0.24, -0.54],
      [0.16, 0.12, -0.34],
      [0.02, 0.22, -0.52],
      [0.08, 0.18, -0.44],
    ]),
    makeQuatTrack('TailBase', [0, 0.45, 0.9, 1.4, 1.9, 2.4, 2.8], [
      [0, 0, 0],
      [0.15, 0.34, 0.14],
      [-0.1, -0.28, -0.1],
      [0.15, 0.34, 0.14],
      [-0.1, -0.28, -0.1],
      [0.10, 0.22, 0.08],
      [0, 0, 0],
    ]),
  ]);

  // 7. SLEEP: Curled relaxed loaf posture, eyes closed, slow deep breathing
  const sleepClip = new THREE.AnimationClip('Sleep', 4.5, [
    makeVecTrack('Pelvis', 'position', [0, 2.25, 4.5], [
      [0, 0.34, 0],
      [0, 0.352, 0],
      [0, 0.34, 0],
    ]),
    makeQuatTrack('Torso', [0, 4.5], [
      [0.42, 0, 0],
      [0.42, 0, 0],
    ]),
    makeVecTrack('Torso', 'scale', [0, 2.25, 4.5], [
      [1.06, 0.92, 1.06],
      [1.10, 0.95, 1.10],
      [1.06, 0.92, 1.06],
    ]),
    makeQuatTrack('HeadPivot', [0, 2.25, 4.5], [
      [-0.15, 0.18, 0.16],
      [-0.12, 0.18, 0.18],
      [-0.15, 0.18, 0.16],
    ]),
    makeQuatTrack('FrontLegL', [0, 4.5], [
      [-1.05, 0, 0.15],
      [-1.05, 0, 0.15],
    ]),
    makeQuatTrack('FrontLegR', [0, 4.5], [
      [-1.05, 0, -0.15],
      [-1.05, 0, -0.15],
    ]),
    // Eyes gently closed throughout sleep
    makeQuatTrack('EyelidL', [0, 4.5], [
      [0.08, -0.22, 0],
      [0.08, -0.22, 0],
    ], 'YXZ'),
    makeQuatTrack('EyelidR', [0, 4.5], [
      [0.08, 0.22, 0],
      [0.08, 0.22, 0],
    ], 'YXZ'),
    makeQuatTrack('EarL', [0, 2.25, 4.5], [
      [0.02, -0.25, 0.58],
      [0.04, -0.25, 0.61],
      [0.02, -0.25, 0.58],
    ]),
    makeQuatTrack('EarR', [0, 2.25, 4.5], [
      [0.02, 0.25, -0.58],
      [0.04, 0.25, -0.61],
      [0.02, 0.25, -0.58],
    ]),
    makeQuatTrack('TailBase', [0, 2.25, 4.5], [
      [-0.1, 0.12, 0.05],
      [-0.1, 0.18, 0.07],
      [-0.1, 0.12, 0.05],
    ]),
  ]);

  return [idleClip, walkClip, runClip, sitClip, jumpClip, playfulClip, sleepClip];
}
