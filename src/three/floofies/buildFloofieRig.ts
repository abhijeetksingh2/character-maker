import * as THREE from 'three';
import {
  createFloofieCoreTexture,
  createFloofieEyeTexture,
  createFloofieFurBumpTexture,
  createFloofieFuzzyCheekTexture,
  createFloofieShellTexture,
  FloofieTextureSpec,
} from '../textures/floofieTextureFactory';

export interface FloofieCharacterSpec {
  id: string;
  textures: FloofieTextureSpec;
  sheenColor: string;
}

export interface BuiltFloofieRig {
  root: THREE.Group;
  dispose: () => void;
}

/**
 * Sculpts a spherical core with soft organic pom-pom fur tuft undulations
 * while preserving a clean round ball silhouette.
 */
function createOrganicBallGeometry(
  radius: number,
  clumpAmp = 0.018,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 48, 36);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Keep face pocket slightly smoother so eyes & cheeks sit cleanly
    const isFaceZone = z > radius * 0.55 && Math.abs(x) < radius * 0.58 && Math.abs(y) < radius * 0.42;
    const amp = isFaceZone ? clumpAmp * 0.25 : clumpAmp;

    const theta = Math.atan2(y, x);
    const phi = Math.atan2(Math.hypot(x, y), z);
    const noise =
      Math.sin(theta * 9 + phi * 5) * 0.55 +
      Math.cos(theta * 14 - phi * 11) * 0.45;

    const scale = 1 + (noise * amp) / radius;
    pos.setXYZ(i, x * scale, y * scale, z * scale);
  }

  geo.computeVertexNormals();
  return geo;
}

export function buildFloofieRig(spec: FloofieCharacterSpec): BuiltFloofieRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const coreMap = track(createFloofieCoreTexture(spec.textures));
  const bumpMap = track(createFloofieFurBumpTexture());
  const eyeMap = track(createFloofieEyeTexture());
  const shellMaps = [0, 1, 2].map((idx) =>
    track(createFloofieShellTexture(spec.textures, idx)),
  );

  const sheenColor = new THREE.Color(spec.sheenColor);

  const coreMat = track(
    new THREE.MeshPhysicalMaterial({
      map: coreMap,
      bumpMap,
      bumpScale: 0.012,
      roughness: 0.90,
      metalness: 0.0,
      sheen: 0.65,
      sheenRoughness: 0.74,
      sheenColor,
    }),
  );

  const shellMats = shellMaps.map((map, idx) =>
    track(
      new THREE.MeshPhysicalMaterial({
        map,
        alphaTest: idx === 0 ? 0.42 : idx === 1 ? 0.45 : 0.48,
        side: THREE.DoubleSide,
        roughness: 0.88,
        metalness: 0.0,
        sheen: 0.62,
        sheenRoughness: 0.72,
        sheenColor,
      }),
    ),
  );

  const solidFurMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.textures.furBase),
      bumpMap,
      bumpScale: 0.008,
      roughness: 0.88,
      sheen: 0.60,
      sheenRoughness: 0.72,
      sheenColor,
    }),
  );

  const browMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.textures.browColor),
      bumpMap,
      bumpScale: 0.007,
      roughness: 0.82,
      sheen: 0.65,
      sheenColor,
    }),
  );

  const cheekMat =
    spec.textures.cheekStyle === 'fuzzy'
      ? track(
          new THREE.MeshPhysicalMaterial({
            map: track(createFloofieFuzzyCheekTexture(spec.textures)),
            bumpMap,
            bumpScale: 0.009,
            roughness: 0.85,
            sheen: 0.85,
            sheenRoughness: 0.65,
            sheenColor: new THREE.Color('#FFD6DE'),
          }),
        )
      : track(
          new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(spec.textures.cheekColor),
            roughness: 0.72,
            metalness: 0.0,
            sheen: 0.85,
            sheenRoughness: 0.6,
            sheenColor: new THREE.Color('#FFE5EA'),
          }),
        );

  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      map: eyeMap,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
  );

  const mouthMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#23181C'),
      roughness: 0.35,
      clearcoat: 0.45,
    }),
  );

  // =========================================================
  // Hierarchical Spherical Floofie Rig (No arms/legs/ears!)
  // =========================================================
  const root = new THREE.Group();
  root.name = 'FloofieRoot';

  const squashPivot = new THREE.Group();
  squashPivot.name = 'FloofieSquash';
  squashPivot.position.set(0, 0, 0);
  root.add(squashPivot);

  const ball = new THREE.Group();
  ball.name = 'FloofieBall';
  ball.position.set(0, 0.55, 0);
  squashPivot.add(ball);

  // Inner plush displaced spherical core
  const coreGeo = track(createOrganicBallGeometry(0.515, 0.02));
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.name = 'FloofieCoreMesh';
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  ball.add(coreMesh);

  // 3 Concentric volumetric fur shell layers (alpha-masked for crisp 3D fuzzy silhouette!)
  const shellRadii = [0.542, 0.568, 0.592];
  shellRadii.forEach((radius, idx) => {
    const shellGeo = track(createOrganicBallGeometry(radius, 0.024 + idx * 0.006));
    const shellMesh = new THREE.Mesh(shellGeo, shellMats[idx]);
    shellMesh.name = `FloofieFurShell${idx + 1}`;
    shellMesh.castShadow = idx === 0;
    shellMesh.receiveShadow = true;
    ball.add(shellMesh);
  });

  // Subtle sculpted fur tufts around perimeter silhouette (top/sides) for extra pom-pom depth
  const tuftGeo = track(new THREE.ConeGeometry(0.085, 0.14, 12));
  const tuftDirections: [number, number, number][] = [
    [0, 1, 0],
    [0.5, 0.86, 0],
    [-0.5, 0.86, 0],
    [0.86, 0.5, 0],
    [-0.86, 0.5, 0],
    [0.98, 0, 0],
    [-0.98, 0, 0],
    [0.7, 0.5, -0.5],
    [-0.7, 0.5, -0.5],
    [0, 0.7, -0.7],
    [0.5, 0.7, 0.45],
    [-0.5, 0.7, 0.45],
  ];
  tuftDirections.forEach(([dx, dy, dz], i) => {
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const tuft = new THREE.Mesh(tuftGeo, solidFurMat);
    tuft.position.copy(dir).multiplyScalar(0.515);
    tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    tuft.scale.set(1.15, 0.85 + (i % 3) * 0.12, 1.15);
    ball.add(tuft);
  });

  // =========================================================
  // Facial Features (Nested cleanly on front +Z of ball)
  // =========================================================
  const faceGroup = new THREE.Group();
  faceGroup.name = 'FaceGroup';
  ball.add(faceGroup);

  // --- Expressive Glossy Dark Eyes + Blinking Eyelids ---
  const eyeGeo = track(new THREE.SphereGeometry(0.11, 28, 22));
  eyeGeo.rotateY(-Math.PI / 2);
  eyeGeo.scale(0.95, 1.02, 0.84);

  const upperLidGeo = track(
    new THREE.SphereGeometry(0.118, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
  );
  upperLidGeo.scale(0.98, 1.04, 0.88);

  const lowerLidGeo = track(
    new THREE.SphereGeometry(0.116, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
  );
  lowerLidGeo.scale(0.98, 1.02, 0.88);

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const eyePivot = new THREE.Group();
    eyePivot.name = isLeft ? 'EyeL' : 'EyeR';
    eyePivot.position.set(side * 0.168, 0.058, 0.448);
    eyePivot.rotation.y = side * 0.22;
    faceGroup.add(eyePivot);

    const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
    eyePivot.add(eyeMesh);

    const upperLid = new THREE.Group();
    upperLid.name = isLeft ? 'EyelidUpperL' : 'EyelidUpperR';
    upperLid.position.copy(eyePivot.position);
    upperLid.rotation.order = 'YXZ';
    upperLid.rotation.y = eyePivot.rotation.y;
    upperLid.rotation.x = -1.16;
    faceGroup.add(upperLid);

    const upperLidMesh = new THREE.Mesh(upperLidGeo, solidFurMat);
    upperLidMesh.rotation.x = Math.PI * 0.46;
    upperLid.add(upperLidMesh);

    const lowerLid = new THREE.Group();
    lowerLid.name = isLeft ? 'EyelidLowerL' : 'EyelidLowerR';
    lowerLid.position.copy(eyePivot.position);
    lowerLid.rotation.order = 'YXZ';
    lowerLid.rotation.y = eyePivot.rotation.y;
    lowerLid.rotation.x = 1.25;
    faceGroup.add(lowerLid);

    const lowerLidMesh = new THREE.Mesh(lowerLidGeo, solidFurMat);
    lowerLidMesh.rotation.x = -Math.PI * 0.48;
    lowerLid.add(lowerLidMesh);
  });

  // --- Curved Eyebrows (Character-specific prominence & color) ---
  const browScaleMult = spec.textures.browProminence === 'prominent' ? 1.0 : 0.62;
  const browGeo = track(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.075, -0.025, 0),
        new THREE.Vector3(0, 0.02, 0.012),
        new THREE.Vector3(0.075, 0.005, 0.008),
      ]),
      14,
      0.022 * browScaleMult,
      10,
      false,
    ),
  );

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const browPivot = new THREE.Group();
    browPivot.name = isLeft ? 'BrowL' : 'BrowR';
    browPivot.position.set(side * 0.175, 0.195, 0.465);
    browPivot.rotation.order = 'YXZ';
    browPivot.rotation.y = side * 0.24;
    // Slight innocent upward inner tilt matching Floofie reference!
    browPivot.rotation.z = side * -0.22;
    faceGroup.add(browPivot);

    const browMesh = new THREE.Mesh(browGeo, browMat);
    if (!isLeft) {
      browMesh.scale.x = -1;
    }
    browMesh.castShadow = true;
    browPivot.add(browMesh);
  });

  // --- Rosy Round Pink Cheeks ---
  const cheekGeo = track(new THREE.SphereGeometry(0.105, 24, 18));
  cheekGeo.rotateY(-Math.PI / 2);
  cheekGeo.scale(1.06, 0.94, 0.72);

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const cheekPivot = new THREE.Group();
    cheekPivot.name = isLeft ? 'CheekL' : 'CheekR';
    cheekPivot.position.set(side * 0.268, -0.075, 0.422);
    cheekPivot.rotation.y = side * 0.42;
    faceGroup.add(cheekPivot);

    const cheekMesh = new THREE.Mesh(cheekGeo, cheekMat);
    cheekMesh.castShadow = true;
    cheekMesh.receiveShadow = true;
    cheekPivot.add(cheekMesh);
  });

  // --- Tiny Glossy Dark ":w" Mouth & Hidden Surprised "o" Mouth ---
  const mouthSmile = new THREE.Group();
  mouthSmile.name = 'MouthSmile';
  mouthSmile.position.set(0, -0.02, 0.515);
  faceGroup.add(mouthSmile);

  const wCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.048, 0.012, -0.01),
    new THREE.Vector3(-0.025, -0.008, 0.004),
    new THREE.Vector3(0, 0.009, 0.012),
    new THREE.Vector3(0.025, -0.008, 0.004),
    new THREE.Vector3(0.048, 0.012, -0.01),
  ]);
  const wGeo = track(new THREE.TubeGeometry(wCurve, 20, 0.0075, 8, false));
  const wMesh = new THREE.Mesh(wGeo, mouthMat);
  mouthSmile.add(wMesh);

  const mouthSurprised = new THREE.Group();
  mouthSurprised.name = 'MouthSurprised';
  mouthSurprised.position.set(0, -0.022, 0.518);
  mouthSurprised.scale.set(0.001, 0.001, 0.001);
  faceGroup.add(mouthSurprised);

  const oGeo = track(new THREE.TorusGeometry(0.024, 0.008, 12, 24));
  const oMesh = new THREE.Mesh(oGeo, mouthMat);
  mouthSurprised.add(oMesh);

  return {
    root,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
