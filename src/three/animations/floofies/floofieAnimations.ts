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
  const prevQuat = new THREE.Quaternion();

  eulers.forEach(([rx, ry, rz], idx) => {
    euler.set(rx, ry, rz, order);
    quat.setFromEuler(euler);
    // Ensure shortest hemisphere continuity so multi-turn rolls stay continuous
    if (idx > 0 && quat.dot(prevQuat) < 0) {
      quat.set(-quat.x, -quat.y, -quat.z, -quat.w);
    }
    prevQuat.copy(quat);
    values.push(quat.x, quat.y, quat.z, quat.w);
  });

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
 * Generates all 8 independent AnimationClips for the spherical Floofie rig.
 * Embedded directly into the exported .glb and driven by THREE.AnimationMixer.
 */
export function buildFloofieAnimationClips(): THREE.AnimationClip[] {
  // 1. IDLE: Gentle body wobble, natural breathing, blinking & subtle brow lift
  const idleClip = new THREE.AnimationClip('Idle', 4.0, [
    makeVecTrack('FloofieSquash', 'scale', [0, 1.0, 2.0, 3.0, 4.0], [
      [1, 1, 1],
      [1.028, 0.978, 1.028],
      [1, 1, 1],
      [1.025, 0.982, 1.025],
      [1, 1, 1],
    ]),
    makeQuatTrack('FloofieBall', [0, 1.0, 2.0, 3.0, 4.0], [
      [0, 0, 0.02],
      [0.02, 0.05, -0.025],
      [0, 0, 0.02],
      [-0.02, -0.05, -0.02],
      [0, 0, 0.02],
    ]),
    makeQuatTrack(
      'EyelidUpperL',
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
      'EyelidUpperR',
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
    makeVecTrack('BrowL', 'position', [0, 2.0, 4.0], [
      [-0.175, 0.195, 0.465],
      [-0.175, 0.203, 0.465],
      [-0.175, 0.195, 0.465],
    ]),
    makeVecTrack('BrowR', 'position', [0, 2.0, 4.0], [
      [0.175, 0.195, 0.465],
      [0.175, 0.203, 0.465],
      [0.175, 0.195, 0.465],
    ]),
  ]);

  // 2. BOUNCING: Smooth upward/downward bouncing with juicy squash-and-stretch & soft landing
  const bouncingClip = new THREE.AnimationClip('Bouncing', 1.15, [
    makeVecTrack('FloofieBall', 'position', [0, 0.18, 0.52, 0.85, 1.0, 1.15], [
      [0, 0.54, 0],
      [0, 0.51, 0],
      [0, 0.96, 0],
      [0, 0.53, 0],
      [0, 0.57, 0],
      [0, 0.54, 0],
    ]),
    makeVecTrack('FloofieSquash', 'scale', [0, 0.18, 0.45, 0.65, 0.88, 1.02, 1.15], [
      [1.04, 0.96, 1.04],
      [1.14, 0.84, 1.14],
      [0.91, 1.13, 0.91],
      [0.98, 1.03, 0.98],
      [1.15, 0.83, 1.15],
      [0.97, 1.04, 0.97],
      [1.04, 0.96, 1.04],
    ]),
    makeQuatTrack('FloofieBall', [0, 0.52, 0.88, 1.15], [
      [0.04, 0, 0],
      [-0.08, 0, 0.04],
      [0.06, 0, -0.03],
      [0.04, 0, 0],
    ]),
  ]);

  // 3. ROLLING: Natural 360-degree rolling in multiple directions + smooth stopping wobble
  const rollingClip = new THREE.AnimationClip('Rolling', 3.4, [
    makeVecTrack(
      'FloofieSquash',
      'position',
      [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8, 3.1, 3.4],
      [
        [0, 0, 0],
        [0, 0, 0.20],
        [0, 0, 0.36],
        [0, 0, 0.18],
        [0, 0, 0],
        [0.20, 0, 0],
        [0.36, 0, 0],
        [0.18, 0, 0],
        [0, 0, 0],
        [-0.02, 0, 0],
        [0, 0, 0],
      ],
    ),
    makeVecTrack(
      'FloofieBall',
      'position',
      [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8, 3.1, 3.4],
      [
        [0, 0.55, 0],
        [0, 0.58, 0],
        [0, 0.55, 0],
        [0, 0.58, 0],
        [0, 0.55, 0],
        [0, 0.58, 0],
        [0, 0.55, 0],
        [0, 0.58, 0],
        [0, 0.55, 0],
        [0, 0.54, 0],
        [0, 0.55, 0],
      ],
    ),
    makeQuatTrack(
      'FloofieBall',
      [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.45, 2.8, 3.05, 3.22, 3.4],
      [
        [0, 0, 0],
        [Math.PI * 0.5, 0, 0],
        [Math.PI, 0, 0],
        [Math.PI * 1.5, 0, 0],
        [Math.PI * 2, 0, 0],
        [0, 0, -Math.PI * 0.5],
        [0, 0, -Math.PI],
        [0, 0, -Math.PI * 1.5],
        [0, 0, -Math.PI * 2],
        [0, 0, 0.10],
        [0, 0, -0.04],
        [0, 0, 0],
      ],
    ),
    makeVecTrack('FloofieSquash', 'scale', [0, 1.4, 2.8, 3.05, 3.4], [
      [1, 1, 1],
      [1.04, 0.96, 1.04],
      [1.05, 0.95, 1.05],
      [1.07, 0.93, 1.07],
      [1, 1, 1],
    ]),
  ]);

  // 4. JUMPING: Cute anticipation dip -> cartoon leap -> landing & rebound mini-bounce
  const jumpingClip = new THREE.AnimationClip('Jumping', 1.55, [
    makeVecTrack('FloofieBall', 'position', [0, 0.24, 0.58, 0.8, 1.08, 1.24, 1.38, 1.55], [
      [0, 0.55, 0],
      [0, 0.48, 0],
      [0, 1.12, 0.04],
      [0, 1.15, 0.03],
      [0, 0.53, 0],
      [0, 0.65, 0],
      [0, 0.54, 0],
      [0, 0.55, 0],
    ]),
    makeVecTrack('FloofieSquash', 'scale', [0, 0.24, 0.56, 0.85, 1.08, 1.24, 1.4, 1.55], [
      [1, 1, 1],
      [1.16, 0.82, 1.16],
      [0.89, 1.16, 0.89],
      [0.98, 1.03, 0.98],
      [1.18, 0.81, 1.18],
      [0.95, 1.06, 0.95],
      [1.05, 0.95, 1.05],
      [1, 1, 1],
    ]),
    makeQuatTrack('FloofieBall', [0, 0.24, 0.58, 1.08, 1.55], [
      [0, 0, 0],
      [0.08, 0, 0],
      [-0.14, 0.08, 0],
      [0.06, 0, 0],
      [0, 0, 0],
    ]),
  ]);

  // 5. HAPPY: Excited bounces, cheerful lower-lid squint blinks, rosy cheek puff & brow wiggle
  const happyClip = new THREE.AnimationClip('Happy', 1.8, [
    makeVecTrack('FloofieBall', 'position', [0, 0.22, 0.45, 0.68, 0.9, 1.12, 1.35, 1.58, 1.8], [
      [0, 0.55, 0],
      [0, 0.72, 0],
      [0, 0.54, 0],
      [0, 0.74, 0],
      [0, 0.54, 0],
      [0, 0.72, 0],
      [0, 0.54, 0],
      [0, 0.68, 0],
      [0, 0.55, 0],
    ]),
    makeVecTrack('FloofieSquash', 'scale', [0, 0.22, 0.45, 0.68, 0.9, 1.12, 1.35, 1.58, 1.8], [
      [1.06, 0.93, 1.06],
      [0.94, 1.08, 0.94],
      [1.08, 0.91, 1.08],
      [0.94, 1.08, 0.94],
      [1.08, 0.91, 1.08],
      [0.94, 1.08, 0.94],
      [1.08, 0.91, 1.08],
      [0.95, 1.06, 0.95],
      [1.06, 0.93, 1.06],
    ]),
    makeQuatTrack('FloofieBall', [0, 0.45, 0.9, 1.35, 1.8], [
      [0, -0.08, -0.06],
      [0, 0.1, 0.07],
      [0, -0.1, -0.07],
      [0, 0.08, 0.06],
      [0, -0.08, -0.06],
    ]),
    // Happy squint + joyful blink
    makeQuatTrack(
      'EyelidLowerL',
      [0, 0.45, 0.9, 1.35, 1.8],
      [
        [0.82, -0.22, 0],
        [0.74, -0.22, 0],
        [0.82, -0.22, 0],
        [0.74, -0.22, 0],
        [0.82, -0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidLowerR',
      [0, 0.45, 0.9, 1.35, 1.8],
      [
        [0.82, 0.22, 0],
        [0.74, 0.22, 0],
        [0.82, 0.22, 0],
        [0.74, 0.22, 0],
        [0.82, 0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidUpperL',
      [0, 0.8, 0.92, 1.04, 1.8],
      [
        [-1.16, -0.22, 0],
        [-1.16, -0.22, 0],
        [0.05, -0.22, 0],
        [-1.16, -0.22, 0],
        [-1.16, -0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidUpperR',
      [0, 0.8, 0.92, 1.04, 1.8],
      [
        [-1.16, 0.22, 0],
        [-1.16, 0.22, 0],
        [0.05, 0.22, 0],
        [-1.16, 0.22, 0],
        [-1.16, 0.22, 0],
      ],
      'YXZ',
    ),
    makeVecTrack('CheekL', 'scale', [0, 0.45, 0.9, 1.35, 1.8], [
      [1.1, 1.1, 1.1],
      [1.16, 1.16, 1.16],
      [1.1, 1.1, 1.1],
      [1.16, 1.16, 1.16],
      [1.1, 1.1, 1.1],
    ]),
    makeVecTrack('CheekR', 'scale', [0, 0.45, 0.9, 1.35, 1.8], [
      [1.1, 1.1, 1.1],
      [1.16, 1.16, 1.16],
      [1.1, 1.1, 1.1],
      [1.16, 1.16, 1.16],
      [1.1, 1.1, 1.1],
    ]),
  ]);

  // 6. SAD: Slight downward slump, droopy eyelids & furrowed sad brows, gentle wobble
  const sadClip = new THREE.AnimationClip('Sad', 3.4, [
    makeVecTrack('FloofieBall', 'position', [0, 1.7, 3.4], [
      [0, 0.51, 0],
      [0, 0.50, 0],
      [0, 0.51, 0],
    ]),
    makeVecTrack('FloofieSquash', 'scale', [0, 1.7, 3.4], [
      [1.06, 0.91, 1.06],
      [1.08, 0.89, 1.08],
      [1.06, 0.91, 1.06],
    ]),
    makeQuatTrack('FloofieBall', [0, 0.85, 1.7, 2.55, 3.4], [
      [0.14, 0, 0.04],
      [0.16, -0.05, -0.04],
      [0.14, 0, 0.04],
      [0.16, 0.05, -0.04],
      [0.14, 0, 0.04],
    ]),
    makeQuatTrack(
      'EyelidUpperL',
      [0, 1.7, 3.4],
      [
        [-0.56, -0.22, -0.18],
        [-0.50, -0.22, -0.20],
        [-0.56, -0.22, -0.18],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidUpperR',
      [0, 1.7, 3.4],
      [
        [-0.56, 0.22, 0.18],
        [-0.50, 0.22, 0.20],
        [-0.56, 0.22, 0.18],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'BrowL',
      [0, 1.7, 3.4],
      [
        [0, -0.24, 0.42],
        [0, -0.24, 0.46],
        [0, -0.24, 0.42],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'BrowR',
      [0, 1.7, 3.4],
      [
        [0, 0.24, -0.42],
        [0, 0.24, -0.46],
        [0, 0.24, -0.42],
      ],
      'YXZ',
    ),
  ]);

  // 7. SLEEPING: Eyes softly closed, slow deep breathing, relaxed low posture
  const sleepingClip = new THREE.AnimationClip('Sleeping', 4.4, [
    makeVecTrack('FloofieBall', 'position', [0, 2.2, 4.4], [
      [0, 0.50, 0],
      [0, 0.515, 0],
      [0, 0.50, 0],
    ]),
    makeVecTrack('FloofieSquash', 'scale', [0, 2.2, 4.4], [
      [1.07, 0.90, 1.07],
      [1.11, 0.935, 1.11],
      [1.07, 0.90, 1.07],
    ]),
    makeQuatTrack('FloofieBall', [0, 2.2, 4.4], [
      [0.08, 0.04, 0.05],
      [0.10, 0.04, 0.08],
      [0.08, 0.04, 0.05],
    ]),
    makeQuatTrack(
      'EyelidUpperL',
      [0, 4.4],
      [
        [0.08, -0.22, 0],
        [0.08, -0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidUpperR',
      [0, 4.4],
      [
        [0.08, 0.22, 0],
        [0.08, 0.22, 0],
      ],
      'YXZ',
    ),
  ]);

  // 8. SURPRISED: Quick startle hop, wide eyes, raised brows, tiny surprised "o" mouth
  const surprisedClip = new THREE.AnimationClip('Surprised', 2.2, [
    makeVecTrack('FloofieBall', 'position', [0, 0.14, 0.34, 0.55, 1.3, 1.85, 2.2], [
      [0, 0.55, 0],
      [0, 0.84, -0.03],
      [0, 0.56, 0],
      [0, 0.59, 0],
      [0, 0.56, 0],
      [0, 0.55, 0],
      [0, 0.55, 0],
    ]),
    makeVecTrack('FloofieSquash', 'scale', [0, 0.14, 0.34, 0.52, 1.4, 2.2], [
      [1, 1, 1],
      [0.88, 1.16, 0.88],
      [1.12, 0.88, 1.12],
      [0.98, 1.03, 0.98],
      [1.0, 1.0, 1.0],
      [1, 1, 1],
    ]),
    makeVecTrack('EyeL', 'scale', [0, 0.14, 1.5, 2.0, 2.2], [
      [1, 1, 1],
      [1.22, 1.24, 1.15],
      [1.18, 1.20, 1.12],
      [1, 1, 1],
      [1, 1, 1],
    ]),
    makeVecTrack('EyeR', 'scale', [0, 0.14, 1.5, 2.0, 2.2], [
      [1, 1, 1],
      [1.22, 1.24, 1.15],
      [1.18, 1.20, 1.12],
      [1, 1, 1],
      [1, 1, 1],
    ]),
    makeQuatTrack(
      'EyelidUpperL',
      [0, 0.14, 1.6, 2.2],
      [
        [-1.16, -0.22, 0],
        [-1.44, -0.22, 0],
        [-1.40, -0.22, 0],
        [-1.16, -0.22, 0],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'EyelidUpperR',
      [0, 0.14, 1.6, 2.2],
      [
        [-1.16, 0.22, 0],
        [-1.44, 0.22, 0],
        [-1.40, 0.22, 0],
        [-1.16, 0.22, 0],
      ],
      'YXZ',
    ),
    makeVecTrack('BrowL', 'position', [0, 0.14, 1.55, 2.2], [
      [-0.175, 0.195, 0.465],
      [-0.175, 0.245, 0.458],
      [-0.175, 0.238, 0.46],
      [-0.175, 0.195, 0.465],
    ]),
    makeVecTrack('BrowR', 'position', [0, 0.14, 1.55, 2.2], [
      [0.175, 0.195, 0.465],
      [0.175, 0.245, 0.458],
      [0.175, 0.238, 0.46],
      [0.175, 0.195, 0.465],
    ]),
    makeQuatTrack(
      'BrowL',
      [0, 0.14, 1.55, 2.2],
      [
        [0, -0.24, 0.22],
        [0, -0.24, -0.06],
        [0, -0.24, -0.04],
        [0, -0.24, 0.22],
      ],
      'YXZ',
    ),
    makeQuatTrack(
      'BrowR',
      [0, 0.14, 1.55, 2.2],
      [
        [0, 0.24, -0.22],
        [0, 0.24, 0.06],
        [0, 0.24, 0.04],
        [0, 0.24, -0.22],
      ],
      'YXZ',
    ),
    // Smoothly swap w-smile to surprised "o" gasp
    makeVecTrack('MouthSmile', 'scale', [0, 0.1, 0.16, 1.6, 1.85, 2.2], [
      [1, 1, 1],
      [0.001, 0.001, 0.001],
      [0.001, 0.001, 0.001],
      [0.001, 0.001, 0.001],
      [1, 1, 1],
      [1, 1, 1],
    ]),
    makeVecTrack('MouthSurprised', 'scale', [0, 0.1, 0.18, 1.55, 1.8, 2.2], [
      [0.001, 0.001, 0.001],
      [1.2, 1.2, 1.2],
      [1.08, 1.08, 1.08],
      [1.05, 1.05, 1.05],
      [0.001, 0.001, 0.001],
      [0.001, 0.001, 0.001],
    ]),
  ]);

  return [
    idleClip,
    bouncingClip,
    rollingClip,
    jumpingClip,
    happyClip,
    sadClip,
    sleepingClip,
    surprisedClip,
  ];
}
