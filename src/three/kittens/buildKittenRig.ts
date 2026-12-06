import * as THREE from 'three';
import {
  createBodyTexture,
  createEyeTexture,
  createHeadTexture,
  createLimbTexture,
  createSharedFurBumpTexture,
  createTailTexture,
  KittenTextureSpec,
} from '../textures/kittenTextureFactory';

export interface KittenCharacterSpec {
  id: string;
  textures: KittenTextureSpec;
  sheenColor: string;
  muzzleColor: string;
  chestColor: string;
  pawColor: string;
  thighColor: string;
  earLeftColor: string;
  earRightColor: string;
  innerEarColor: string;
  eyelidColor: string;
  cheekTuftColor: string;
  noseColor: string;
  freckleColor: string;
  smileMode: 'open_tongue' | 'closed_smile';
  tailStyle: 'curled_long' | 'fluffy_plume' | 'pom_bobtail';
  cheekWidthScale?: number;
  earScale?: number;
  fluffRuffScale?: number;
  whiskerColor?: string;
}

export interface BuiltKittenRig {
  root: THREE.Group;
  dispose: () => void;
}

function createSculptedHeadGeometry(cheekWidthScale = 1.15): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.41, 48, 36);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    x *= cheekWidthScale;
    y *= 0.94;
    z *= 0.97;

    if (y < 0.04) {
      const lowerWeight = THREE.MathUtils.clamp((-y + 0.04) / 0.36, 0, 1);
      const sideWeight = THREE.MathUtils.clamp(Math.abs(x) / 0.42, 0, 1);
      const puff = Math.sin(lowerWeight * Math.PI) * sideWeight;
      x += Math.sign(x) * puff * 0.068;
      z += puff * 0.032;
    }

    if (y > 0.12) {
      const topWeight = (y - 0.12) / 0.28;
      x *= 1 - topWeight * 0.06;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSculptedTorsoGeometry(fluffRuffScale = 1.0): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.24, -0.33),
    new THREE.Vector2(0.35, -0.24),
    new THREE.Vector2(0.37, -0.10),
    new THREE.Vector2(0.34 * fluffRuffScale, 0.06),
    new THREE.Vector2(0.29 * fluffRuffScale, 0.22),
    new THREE.Vector2(0.23 * fluffRuffScale, 0.34),
    new THREE.Vector2(0.14, 0.41),
    new THREE.Vector2(0.0, 0.43),
  ];

  const geo = new THREE.LatheGeometry(profile, 44);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    z *= 1.04;
    x *= 0.96;
    if (y < 0 && z > 0) {
      z += Math.sin(THREE.MathUtils.clamp((y + 0.34) / 0.34, 0, 1) * Math.PI) * 0.035;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSculptedEarGeometry(scale = 1, flattenZ = 0.56): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(0.16 * scale, 0.31 * scale, 28, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    y += 0.14 * scale;
    const hNorm = THREE.MathUtils.clamp(y / (0.31 * scale), 0, 1);

    if (hNorm > 0.78) {
      const tipBlend = (hNorm - 0.78) / 0.22;
      y -= tipBlend * tipBlend * 0.035 * scale;
    }

    z *= flattenZ;
    if (z > 0) {
      z -=
        Math.sin(hNorm * Math.PI) *
        0.022 *
        scale *
        (1 - Math.min(1, Math.abs(x) / (0.12 * scale)));
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPawGroup(
  pawMaterial: THREE.Material,
  padMaterial: THREE.Material,
  toeScale = 1,
): THREE.Group {
  const pawGroup = new THREE.Group();

  const mainFootGeo = new THREE.SphereGeometry(0.088 * toeScale, 20, 16);
  mainFootGeo.scale(1.06, 0.64, 1.24);
  const mainFoot = new THREE.Mesh(mainFootGeo, pawMaterial);
  mainFoot.castShadow = true;
  mainFoot.receiveShadow = true;
  pawGroup.add(mainFoot);

  const toeOffsets = [-0.048, -0.017, 0.017, 0.048];
  toeOffsets.forEach((tx, idx) => {
    const outer = idx === 0 || idx === 3;
    const toeGeo = new THREE.SphereGeometry(0.032 * toeScale, 14, 12);
    toeGeo.scale(0.9, 0.85, 1.15);
    const toe = new THREE.Mesh(toeGeo, pawMaterial);
    toe.position.set(
      tx * toeScale,
      -0.014 * toeScale,
      (outer ? 0.068 : 0.082) * toeScale,
    );
    toe.castShadow = true;
    pawGroup.add(toe);
  });

  const padGeo = new THREE.SphereGeometry(0.036 * toeScale, 12, 10);
  padGeo.scale(1.1, 0.35, 0.95);
  const pad = new THREE.Mesh(padGeo, padMaterial);
  pad.position.set(0, -0.046 * toeScale, 0.01 * toeScale);
  pawGroup.add(pad);

  return pawGroup;
}

export function buildKittenRig(spec: KittenCharacterSpec): BuiltKittenRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const headMap = track(createHeadTexture(spec.textures));
  const bodyMap = track(createBodyTexture(spec.textures));
  const limbMap = track(createLimbTexture(spec.textures));
  const tailMap = track(createTailTexture(spec.textures));
  const eyeMap = track(createEyeTexture(spec.textures));
  const furBump = track(createSharedFurBumpTexture());

  const sheenColor = new THREE.Color(spec.sheenColor);

  const headMat = track(
    new THREE.MeshPhysicalMaterial({
      map: headMap,
      bumpMap: furBump,
      bumpScale: 0.008,
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.65,
      sheenColor,
    }),
  );

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      map: bodyMap,
      bumpMap: furBump,
      bumpScale: 0.009,
      roughness: 0.86,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.68,
      sheenColor,
    }),
  );

  const limbMat = track(
    new THREE.MeshPhysicalMaterial({
      map: limbMap,
      bumpMap: furBump,
      bumpScale: 0.007,
      roughness: 0.83,
      metalness: 0.0,
      sheen: 0.78,
      sheenRoughness: 0.65,
      sheenColor,
    }),
  );

  const tailMat = track(
    new THREE.MeshPhysicalMaterial({
      map: tailMap,
      bumpMap: furBump,
      bumpScale: 0.009,
      roughness: 0.86,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.65,
      sheenColor,
    }),
  );

  const makeSolidFurMat = (hex: string) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        bumpMap: furBump,
        bumpScale: 0.006,
        roughness: 0.83,
        sheen: 0.82,
        sheenRoughness: 0.64,
        sheenColor,
      }),
    );

  const muzzleMat = makeSolidFurMat(spec.muzzleColor);
  const chestMat = makeSolidFurMat(spec.chestColor);
  const pawMat = makeSolidFurMat(spec.pawColor);
  const thighMat = makeSolidFurMat(spec.thighColor);
  const earLeftMat = makeSolidFurMat(spec.earLeftColor);
  const earRightMat = makeSolidFurMat(spec.earRightColor);
  const eyelidMat = makeSolidFurMat(spec.eyelidColor);
  const cheekTuftMat = makeSolidFurMat(spec.cheekTuftColor);

  const innerEarMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.innerEarColor),
      roughness: 0.72,
    }),
  );

  const noseMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.noseColor),
      roughness: 0.42,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
    }),
  );

  const mouthInnerMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6F2329'),
      roughness: 0.65,
    }),
  );

  const tongueMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#EA7A85'),
      roughness: 0.45,
      clearcoat: 0.2,
    }),
  );

  const smileLineMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4B2D26'),
      roughness: 0.65,
    }),
  );

  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      map: eyeMap,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
  );

  const whiskerMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.whiskerColor ?? '#FFFBF5'),
      roughness: 0.45,
    }),
  );

  const freckleMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.freckleColor),
      roughness: 0.85,
    }),
  );

  // =========================================================
  // Hierarchical Rig
  // =========================================================
  const root = new THREE.Group();
  root.name = 'KittenRoot';

  const pelvis = new THREE.Group();
  pelvis.name = 'Pelvis';
  pelvis.position.set(0, 0.46, 0);
  root.add(pelvis);

  const torso = new THREE.Group();
  torso.name = 'Torso';
  pelvis.add(torso);

  const ruffScale = spec.fluffRuffScale ?? 1.0;
  const torsoGeo = track(createSculptedTorsoGeometry(ruffScale));
  const torsoMesh = new THREE.Mesh(torsoGeo, bodyMat);
  torsoMesh.name = 'TorsoMesh';
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Plush chest bib tufts (larger on Persian!)
  const chestTuftGeo = track(new THREE.SphereGeometry(0.16 * ruffScale, 20, 16));
  chestTuftGeo.scale(1.14, 0.92, 0.68);
  const chestTuft = new THREE.Mesh(chestTuftGeo, chestMat);
  chestTuft.position.set(0, 0.21, 0.21);
  chestTuft.castShadow = true;
  torso.add(chestTuft);

  if (ruffScale > 1.05) {
    const collarGeo = track(new THREE.SphereGeometry(0.24, 22, 16));
    collarGeo.scale(1.38, 0.56, 1.15);
    const collar = new THREE.Mesh(collarGeo, chestMat);
    collar.position.set(0, 0.34, 0.06);
    collar.castShadow = true;
    torso.add(collar);
  }

  // --- Head Pivot ---
  const headPivot = new THREE.Group();
  headPivot.name = 'HeadPivot';
  headPivot.position.set(0, 0.45, 0.05);
  torso.add(headPivot);

  const headGeo = track(createSculptedHeadGeometry(spec.cheekWidthScale ?? 1.15));
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.name = 'HeadMesh';
  headMesh.position.set(0, 0.19, 0.01);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Cheek fluff tufts
  const cheekTuftGeo = track(new THREE.SphereGeometry(0.115 * ruffScale, 16, 14));
  cheekTuftGeo.scale(0.88, 0.74, 0.78);
  [-1, 1].forEach((side) => {
    const tuft = new THREE.Mesh(cheekTuftGeo, cheekTuftMat);
    tuft.position.set(side * 0.43 * (spec.cheekWidthScale ? spec.cheekWidthScale / 1.15 : 1), 0.10, -0.02);
    tuft.rotation.z = side * -0.25;
    tuft.castShadow = true;
    headPivot.add(tuft);
  });

  // --- Muzzle Cushions (:3 shape) + Chin ---
  const muzzlePadGeo = track(new THREE.SphereGeometry(0.088, 20, 16));
  muzzlePadGeo.scale(1.06, 0.88, 0.85);
  [-1, 1].forEach((side) => {
    const pad = new THREE.Mesh(muzzlePadGeo, muzzleMat);
    pad.position.set(side * 0.068, 0.105, 0.365);
    pad.castShadow = true;
    headPivot.add(pad);

    const dotGeo = track(new THREE.SphereGeometry(0.0082, 8, 8));
    [
      [0.028, 0.016, 0.072],
      [0.052, 0.004, 0.064],
      [0.038, -0.012, 0.068],
    ].forEach(([dx, dy, dz]) => {
      const dot = new THREE.Mesh(dotGeo, freckleMat);
      dot.position.set(side * (0.048 + dx), 0.105 + dy, 0.365 + dz);
      headPivot.add(dot);
    });
  });

  // Jaw & Mouth Expression
  const jawGroup = new THREE.Group();
  jawGroup.name = 'Jaw';
  jawGroup.position.set(0, 0.055, 0.34);
  headPivot.add(jawGroup);

  const chinGeo = track(new THREE.SphereGeometry(0.072, 16, 12));
  chinGeo.scale(1.18, 0.65, 0.85);
  const chinMesh = new THREE.Mesh(chinGeo, muzzleMat);
  chinMesh.position.set(0, -0.022, 0.015);
  jawGroup.add(chinMesh);

  if (spec.smileMode === 'open_tongue') {
    const mouthGeo = track(new THREE.SphereGeometry(0.045, 16, 12));
    mouthGeo.scale(1.15, 0.78, 0.55);
    const mouthCavity = new THREE.Mesh(mouthGeo, mouthInnerMat);
    mouthCavity.position.set(0, 0.012, 0.022);
    jawGroup.add(mouthCavity);

    const tongueGeo = track(new THREE.SphereGeometry(0.032, 14, 12));
    tongueGeo.scale(0.95, 0.52, 0.85);
    const tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
    tongueMesh.position.set(0, -0.004, 0.036);
    jawGroup.add(tongueMesh);
  } else {
    const smileCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.045, 0.028, 0.065),
      new THREE.Vector3(-0.022, 0.016, 0.088),
      new THREE.Vector3(0, 0.026, 0.095),
    ]);
    const smileCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.026, 0.095),
      new THREE.Vector3(0.022, 0.016, 0.088),
      new THREE.Vector3(0.045, 0.028, 0.065),
    ]);
    const smileGeoL = track(new THREE.TubeGeometry(smileCurveL, 10, 0.005, 6, false));
    const smileGeoR = track(new THREE.TubeGeometry(smileCurveR, 10, 0.005, 6, false));
    jawGroup.add(new THREE.Mesh(smileGeoL, smileLineMat));
    jawGroup.add(new THREE.Mesh(smileGeoR, smileLineMat));
  }

  // Nose
  const noseGeo = track(new THREE.SphereGeometry(0.034, 16, 14));
  noseGeo.scale(1.22, 0.86, 0.88);
  const noseMesh = new THREE.Mesh(noseGeo, noseMat);
  noseMesh.position.set(0, 0.145, 0.422);
  noseMesh.castShadow = true;
  headPivot.add(noseMesh);

  // Curved Whiskers
  [-1, 1].forEach((side) => {
    [0.015, 0, -0.018].forEach((yOff, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.09, 0.11 + yOff, 0.405),
        new THREE.Vector3(
          side * 0.24,
          0.11 + yOff + (idx === 0 ? 0.025 : -idx * 0.014),
          0.39,
        ),
        new THREE.Vector3(
          side * 0.38,
          0.09 + yOff + (idx === 0 ? 0.03 : -idx * 0.024),
          0.34,
        ),
      ]);
      const whiskerGeo = track(new THREE.TubeGeometry(curve, 10, 0.0032, 6, false));
      const whisker = new THREE.Mesh(whiskerGeo, whiskerMat);
      headPivot.add(whisker);
    });
  });

  // --- Expressive Eyes + Animated Eyelids ---
  const eyeGeo = track(new THREE.SphereGeometry(0.112, 28, 22));
  eyeGeo.rotateY(-Math.PI / 2);
  eyeGeo.scale(0.96, 1.04, 0.84);

  const eyelidGeo = track(
    new THREE.SphereGeometry(0.118, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
  );
  eyelidGeo.scale(0.98, 1.05, 0.87);

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const eyePivot = new THREE.Group();
    eyePivot.name = isLeft ? 'EyeL' : 'EyeR';
    eyePivot.position.set(side * 0.175, 0.215, 0.335);
    eyePivot.rotation.y = side * 0.22;
    headPivot.add(eyePivot);

    const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
    eyePivot.add(eyeMesh);

    const eyelidPivot = new THREE.Group();
    eyelidPivot.name = isLeft ? 'EyelidL' : 'EyelidR';
    eyelidPivot.position.copy(eyePivot.position);
    eyelidPivot.rotation.order = 'YXZ';
    eyelidPivot.rotation.y = eyePivot.rotation.y;
    eyelidPivot.rotation.x = -1.12;
    headPivot.add(eyelidPivot);

    const eyelidMesh = new THREE.Mesh(eyelidGeo, eyelidMat);
    eyelidMesh.rotation.x = Math.PI * 0.46;
    eyelidPivot.add(eyelidMesh);
  });

  // --- Sculpted Ears ---
  const earScale = spec.earScale ?? 1.0;
  const outerEarGeo = track(createSculptedEarGeometry(earScale, 0.56));
  const innerEarGeo = track(createSculptedEarGeometry(earScale * 0.68, 0.42));
  const earTuftGeo = track(new THREE.SphereGeometry(0.036 * earScale, 12, 10));
  earTuftGeo.scale(1.1, 0.65, 0.7);

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const earPivot = new THREE.Group();
    earPivot.name = isLeft ? 'EarL' : 'EarR';
    earPivot.position.set(side * 0.26, 0.46, -0.02);
    earPivot.rotation.z = side * -0.44;
    earPivot.rotation.y = side * 0.18;
    earPivot.rotation.x = 0.08;
    headPivot.add(earPivot);

    const outerEar = new THREE.Mesh(
      outerEarGeo,
      isLeft ? earLeftMat : earRightMat,
    );
    outerEar.castShadow = true;
    earPivot.add(outerEar);

    const innerEar = new THREE.Mesh(innerEarGeo, innerEarMat);
    innerEar.position.set(0, 0.025 * earScale, 0.034 * earScale);
    earPivot.add(innerEar);

    const tuft = new THREE.Mesh(earTuftGeo, chestMat);
    tuft.position.set(side * -0.025 * earScale, 0.03 * earScale, 0.055 * earScale);
    earPivot.add(tuft);
  });

  // --- Four Articulated Chubby Legs & Paws ---
  const frontLegGeo = track(new THREE.CylinderGeometry(0.088, 0.072, 0.36, 22, 4));
  const backThighGeo = track(new THREE.SphereGeometry(0.145, 22, 18));
  backThighGeo.scale(0.86, 1.12, 1.18);
  const backShinGeo = track(new THREE.CylinderGeometry(0.082, 0.068, 0.26, 20, 4));

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const frontLeg = new THREE.Group();
    frontLeg.name = isLeft ? 'FrontLegL' : 'FrontLegR';
    frontLeg.position.set(side * 0.145, -0.04, 0.19);
    pelvis.add(frontLeg);

    const fLimb = new THREE.Mesh(frontLegGeo, limbMat);
    fLimb.position.set(0, -0.19, 0);
    fLimb.castShadow = true;
    fLimb.receiveShadow = true;
    frontLeg.add(fLimb);

    const fPaw = createPawGroup(pawMat, innerEarMat, 0.96);
    fPaw.position.set(0, -0.37, 0.04);
    frontLeg.add(fPaw);

    const backLeg = new THREE.Group();
    backLeg.name = isLeft ? 'BackLegL' : 'BackLegR';
    backLeg.position.set(side * 0.25, -0.19, -0.04);
    pelvis.add(backLeg);

    const thigh = new THREE.Mesh(backThighGeo, thighMat);
    thigh.position.set(0, 0.03, -0.02);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    backLeg.add(thigh);

    const shin = new THREE.Mesh(backShinGeo, limbMat);
    shin.position.set(0, -0.11, 0.04);
    shin.rotation.x = 0.22;
    shin.castShadow = true;
    backLeg.add(shin);

    const bPaw = createPawGroup(pawMat, innerEarMat, 0.94);
    bPaw.position.set(side * 0.01, -0.22, 0.09);
    backLeg.add(bPaw);
  });

  // --- Tail Rig (Curled Long, Fluffy Persian Plume, or Japanese Bobtail Pom-Pom) ---
  const tailBase = new THREE.Group();
  tailBase.name = 'TailBase';
  tailBase.position.set(-0.08, -0.27, -0.28);
  pelvis.add(tailBase);

  const tailMid = new THREE.Group();
  tailMid.name = 'TailMid';
  const tailTip = new THREE.Group();
  tailTip.name = 'TailTip';

  if (spec.tailStyle === 'pom_bobtail') {
    // Signature fluffy pom-pom bobtail!
    const bobGeo = track(new THREE.SphereGeometry(0.115, 22, 18));
    bobGeo.scale(0.95, 1.05, 1.05);
    const bobBase = new THREE.Mesh(bobGeo, tailMat);
    bobBase.position.set(-0.05, 0.06, -0.06);
    bobBase.castShadow = true;
    tailBase.add(bobBase);

    tailMid.position.set(-0.05, 0.06, -0.06);
    tailBase.add(tailMid);

    tailTip.position.set(-0.03, 0.04, -0.03);
    tailMid.add(tailTip);

    const pomTipGeo = track(new THREE.SphereGeometry(0.085, 18, 14));
    const pomTip = new THREE.Mesh(pomTipGeo, tailMat);
    pomTip.castShadow = true;
    tailTip.add(pomTip);
  } else {
    const tailRadius = spec.tailStyle === 'fluffy_plume' ? 0.112 : 0.082;
    const seg1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.14, 0.01, -0.08),
      new THREE.Vector3(-0.26, 0.04, -0.04),
    ]);
    const seg1Geo = track(new THREE.TubeGeometry(seg1Curve, 16, tailRadius, 16, false));
    const seg1Mesh = new THREE.Mesh(seg1Geo, tailMat);
    seg1Mesh.castShadow = true;
    tailBase.add(seg1Mesh);

    tailMid.position.set(-0.26, 0.04, -0.04);
    tailBase.add(tailMid);

    const seg2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.11, 0.03, 0.09),
      new THREE.Vector3(-0.14, 0.06, 0.22),
    ]);
    const seg2Geo = track(
      new THREE.TubeGeometry(seg2Curve, 16, tailRadius * 0.96, 16, false),
    );
    const seg2Mesh = new THREE.Mesh(seg2Geo, tailMat);
    seg2Mesh.castShadow = true;
    tailMid.add(seg2Mesh);

    tailTip.position.set(-0.14, 0.06, 0.22);
    tailMid.add(tailTip);

    const tipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.01, 0.03, 0.09),
      new THREE.Vector3(0.06, 0.05, 0.14),
    ]);
    const tipGeo = track(
      new THREE.TubeGeometry(tipCurve, 12, tailRadius * 0.90, 16, false),
    );
    const tipMesh = new THREE.Mesh(tipGeo, tailMat);
    tipMesh.castShadow = true;
    tailTip.add(tipMesh);

    const tipCapGeo = track(new THREE.SphereGeometry(tailRadius * 0.92, 16, 14));
    const tipCap = new THREE.Mesh(
      tipCapGeo,
      spec.tailStyle === 'fluffy_plume' ? chestMat : tailMat,
    );
    tipCap.position.set(0.06, 0.05, 0.14);
    tipCap.castShadow = true;
    tailTip.add(tipCap);
  }

  return {
    root,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
