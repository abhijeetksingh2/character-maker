import * as THREE from 'three';
import {
  createDogBandanaTexture,
  createDogBodyTexture,
  createDogCoatBumpTexture,
  createDogEyeTexture,
  createDogHeadTexture,
  createDogLimbTexture,
  createDogTailTexture,
  DogTextureSpec,
} from '../textures/dogTextureFactory';

export type DogEarStyle =
  | 'pom_perky'
  | 'corgi_upright'
  | 'shiba_pointed'
  | 'bat_upright'
  | 'wavy_floppy'
  | 'feathered_drop'
  | 'smooth_floppy';

export type DogTailStyle =
  | 'plume_up'
  | 'bobtail'
  | 'curled_shiba'
  | 'feathered_wag'
  | 'tapered_hound';

export interface DogCharacterSpec {
  id: string;
  textures: DogTextureSpec;
  sheenColor: string;
  muzzleColor: string;
  chinColor: string;
  chestColor: string;
  pawColor: string;
  thighColor: string;
  earColor: string;
  innerEarColor: string;
  eyelidColor: string;
  noseColor: string;
  bandanaColor: string;
  bandanaPawColor: string;
  bandanaKnotSide?: boolean;
  smileMode: 'open_tongue' | 'closed_smile' | 'frenchie_pout';
  earStyle: DogEarStyle;
  tailStyle: DogTailStyle;
  headWidthScale?: number;
  headHeightScale?: number;
  muzzleLengthScale?: number;
  muzzleWidthScale?: number;
  torsoWidthScale?: number;
  torsoStretchZ?: number;
  legHeightScale?: number;
  fluffRuff?: boolean;
  topknot?: boolean;
  topknotBandColor?: string;
  mustacheTufts?: boolean;
  browDotsColor?: string;
  browFolds?: boolean;
  pawFeathering?: boolean;
  frenchiePinkLip?: boolean;
}

export interface BuiltDogRig {
  root: THREE.Group;
  dispose: () => void;
}

function createBreedHeadGeometry(spec: DogCharacterSpec): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.39, 48, 36);
  geo.rotateY(-Math.PI / 2);

  const wScale = spec.headWidthScale ?? 1.08;
  const hScale = spec.headHeightScale ?? 0.96;

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * wScale;
    let y = pos.getY(i) * hScale;
    let z = pos.getZ(i) * 0.98;

    // Puffy lower cheeks
    if (y < 0.05) {
      const lowerWeight = THREE.MathUtils.clamp((-y + 0.05) / 0.35, 0, 1);
      const sideWeight = THREE.MathUtils.clamp(Math.abs(x) / 0.4, 0, 1);
      const puff = Math.sin(lowerWeight * Math.PI) * sideWeight;
      x += Math.sign(x) * puff * (spec.fluffRuff ? 0.075 : 0.048);
      z += puff * 0.028;
    }

    // French Bulldog blocky brow
    if (spec.browFolds && y > 0.08 && z > 0.14) {
      z += 0.022;
      x *= 1.04;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBreedTorsoGeometry(spec: DogCharacterSpec): THREE.BufferGeometry {
  const wScale = spec.torsoWidthScale ?? 1.0;
  const zStretch = spec.torsoStretchZ ?? 1.0;
  const chestBoost = spec.fluffRuff ? 1.1 : 1.0;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.24 * wScale, -0.33),
    new THREE.Vector2(0.35 * wScale, -0.22),
    new THREE.Vector2(0.37 * wScale, -0.08),
    new THREE.Vector2(0.34 * wScale * chestBoost, 0.08),
    new THREE.Vector2(0.30 * wScale * chestBoost, 0.22),
    new THREE.Vector2(0.24 * wScale, 0.34),
    new THREE.Vector2(0.15 * wScale, 0.41),
    new THREE.Vector2(0.0, 0.43),
  ];

  const geo = new THREE.LatheGeometry(profile, 44);
  geo.rotateY(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * 0.96;
    const y = pos.getY(i);
    let z = pos.getZ(i) * 1.04 * zStretch;

    if (y < 0 && z > 0) {
      z +=
        Math.sin(THREE.MathUtils.clamp((y + 0.34) / 0.34, 0, 1) * Math.PI) *
        0.032;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createUprightEarGeometry(
  style: 'pom_perky' | 'corgi_upright' | 'shiba_pointed' | 'bat_upright',
): THREE.BufferGeometry {
  const radius =
    style === 'corgi_upright'
      ? 0.165
      : style === 'bat_upright'
        ? 0.155
        : style === 'shiba_pointed'
          ? 0.135
          : 0.12;
  const height =
    style === 'corgi_upright'
      ? 0.40
      : style === 'bat_upright'
        ? 0.37
        : style === 'shiba_pointed'
          ? 0.31
          : 0.25;

  const geo = new THREE.ConeGeometry(radius, height, 28, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) + height * 0.45;
    let z = pos.getZ(i);

    const hNorm = THREE.MathUtils.clamp(y / height, 0, 1);

    // Round off the tip naturally (broadly rounded for Bat/Corgi ears)
    const roundPower = style === 'bat_upright' ? 0.12 : 0.05;
    if (hNorm > 0.65) {
      const tipBlend = (hNorm - 0.65) / 0.35;
      y -= tipBlend * tipBlend * roundPower;
      if (style === 'bat_upright') {
        x *= 1 + (1 - tipBlend) * 0.16;
      }
    }

    z *= 0.48;
    // Slight concave inner pocket on front (+Z)
    if (z > 0) {
      z -=
        Math.sin(hNorm * Math.PI) *
        0.025 *
        (1 - Math.min(1, Math.abs(x) / (radius * 0.85)));
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createDroopingEarGeometry(
  style: 'wavy_floppy' | 'feathered_drop' | 'smooth_floppy',
): THREE.BufferGeometry {
  const height =
    style === 'wavy_floppy' ? 0.56 : style === 'feathered_drop' ? 0.44 : 0.42;
  const geo = new THREE.CylinderGeometry(0.085, 0.135, height, 28, 22);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) - height * 0.45;
    let z = pos.getZ(i);

    const t = THREE.MathUtils.clamp(-y / height, 0, 1);

    // Rounded teardrop bell curve near bottom
    const widthProfile =
      style === 'smooth_floppy'
        ? Math.sin(Math.pow(t, 0.65) * Math.PI * 0.88) * 1.15 + 0.32
        : Math.sin(Math.pow(t, 0.72) * Math.PI * 0.86) * 1.1 + 0.38;

    x *= widthProfile * 0.72;
    z *= 0.86 * (1 - t * 0.2);

    // Cavalier lush wavy crimps!
    if (style === 'wavy_floppy') {
      const wave = Math.sin(t * Math.PI * 4.5) * 0.028 * Math.sin(t * Math.PI);
      x += wave;
      z += Math.cos(t * Math.PI * 4.5) * 0.018 * Math.sin(t * Math.PI);
    } else if (style === 'feathered_drop') {
      const wave = Math.sin(t * Math.PI * 3.0) * 0.016 * Math.sin(t * Math.PI);
      x += wave;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBandanaBibGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.24, 0.06);
  shape.quadraticCurveTo(0, 0.03, 0.24, 0.06);
  shape.quadraticCurveTo(0.14, -0.10, 0.022, -0.22);
  shape.quadraticCurveTo(0, -0.24, -0.022, -0.22);
  shape.quadraticCurveTo(-0.14, -0.10, -0.24, 0.06);

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 2,
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 4,
  });

  // Gently curve the bandana bib outward so it drapes smoothly over the chest
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const curveZ = -x * x * 1.35 + (y < 0 ? -y * 0.14 : 0);
    z += curveZ;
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
  mainFootGeo.scale(1.06, 0.65, 1.24);
  const mainFoot = new THREE.Mesh(mainFootGeo, pawMaterial);
  mainFoot.castShadow = true;
  mainFoot.receiveShadow = true;
  pawGroup.add(mainFoot);

  const toeOffsets = [-0.046, -0.016, 0.016, 0.046];
  toeOffsets.forEach((tx, idx) => {
    const outer = idx === 0 || idx === 3;
    const toeGeo = new THREE.SphereGeometry(0.031 * toeScale, 14, 12);
    toeGeo.scale(0.92, 0.86, 1.15);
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

export function buildDogRig(spec: DogCharacterSpec): BuiltDogRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const headMap = track(createDogHeadTexture(spec.textures));
  const bodyMap = track(createDogBodyTexture(spec.textures));
  const limbMap = track(createDogLimbTexture(spec.textures));
  const tailMap = track(createDogTailTexture(spec.textures));
  const eyeMap = track(createDogEyeTexture(spec.textures.eyeIrisColor));
  const bandanaMap = track(createDogBandanaTexture(spec.bandanaColor));
  const coatBump = track(createDogCoatBumpTexture(spec.textures.smoothCoat));

  const sheenColor = new THREE.Color(spec.sheenColor);
  const isSmooth = Boolean(spec.textures.smoothCoat);

  const headMat = track(
    new THREE.MeshPhysicalMaterial({
      map: headMap,
      bumpMap: coatBump,
      bumpScale: isSmooth ? 0.003 : 0.0085,
      roughness: isSmooth ? 0.64 : 0.85,
      metalness: 0.0,
      sheen: isSmooth ? 0.35 : 0.88,
      sheenRoughness: 0.65,
      sheenColor,
    }),
  );

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      map: bodyMap,
      bumpMap: coatBump,
      bumpScale: isSmooth ? 0.003 : 0.009,
      roughness: isSmooth ? 0.64 : 0.86,
      metalness: 0.0,
      sheen: isSmooth ? 0.35 : 0.88,
      sheenRoughness: 0.68,
      sheenColor,
    }),
  );

  const limbMat = track(
    new THREE.MeshPhysicalMaterial({
      map: limbMap,
      bumpMap: coatBump,
      bumpScale: isSmooth ? 0.0025 : 0.007,
      roughness: isSmooth ? 0.62 : 0.84,
      metalness: 0.0,
      sheen: isSmooth ? 0.32 : 0.8,
      sheenRoughness: 0.65,
      sheenColor,
    }),
  );

  const tailMat = track(
    new THREE.MeshPhysicalMaterial({
      map: tailMap,
      bumpMap: coatBump,
      bumpScale: isSmooth ? 0.0025 : 0.009,
      roughness: isSmooth ? 0.62 : 0.86,
      metalness: 0.0,
      sheen: isSmooth ? 0.35 : 0.85,
      sheenRoughness: 0.65,
      sheenColor,
    }),
  );

  const makeSolidCoatMat = (hex: string) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        bumpMap: coatBump,
        bumpScale: isSmooth ? 0.0025 : 0.0065,
        roughness: isSmooth ? 0.64 : 0.84,
        sheen: isSmooth ? 0.32 : 0.82,
        sheenRoughness: 0.64,
        sheenColor,
      }),
    );

  const muzzleMat = makeSolidCoatMat(spec.muzzleColor);
  const chinMat = makeSolidCoatMat(spec.chinColor);
  const chestMat = makeSolidCoatMat(spec.chestColor);
  const pawMat = makeSolidCoatMat(spec.pawColor);
  const thighMat = makeSolidCoatMat(spec.thighColor);
  const earMat = makeSolidCoatMat(spec.earColor);
  const eyelidMat = makeSolidCoatMat(spec.eyelidColor);

  const innerEarMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.innerEarColor),
      roughness: 0.72,
    }),
  );

  const noseMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.noseColor),
      roughness: 0.32,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    }),
  );

  const mouthInnerMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5A1D22'),
      roughness: 0.65,
    }),
  );

  const tongueMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#EC7C88'),
      roughness: 0.42,
      clearcoat: 0.22,
    }),
  );

  const smileLineMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2E1E19'),
      roughness: 0.6,
    }),
  );

  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      map: eyeMap,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );

  const bandanaMat = track(
    new THREE.MeshPhysicalMaterial({
      map: bandanaMap,
      roughness: 0.78,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color('#FFFFFF'),
    }),
  );

  const bandanaPawMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.bandanaPawColor),
      roughness: 0.72,
    }),
  );

  // =========================================================
  // Hierarchical Articulated Dog Rig
  // =========================================================
  const legScale = spec.legHeightScale ?? 1.0;
  const pelvisBaseY = 0.43 * legScale + 0.03;

  const root = new THREE.Group();
  root.name = 'DogRoot';

  const pelvis = new THREE.Group();
  pelvis.name = 'Pelvis';
  pelvis.position.set(0, pelvisBaseY, 0);
  root.add(pelvis);

  const torso = new THREE.Group();
  torso.name = 'Torso';
  pelvis.add(torso);

  const torsoGeo = track(createBreedTorsoGeometry(spec));
  const torsoMesh = new THREE.Mesh(torsoGeo, bodyMat);
  torsoMesh.name = 'TorsoMesh';
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Fluffy chest bib / collar fluff (especially Pomeranian & Shih Tzu)
  const chestTuftGeo = track(
    new THREE.SphereGeometry(spec.fluffRuff ? 0.2 : 0.14, 20, 16),
  );
  chestTuftGeo.scale(1.16, 0.92, 0.72);
  const chestTuft = new THREE.Mesh(chestTuftGeo, chestMat);
  chestTuft.position.set(0, 0.16, 0.21 * (spec.torsoStretchZ ?? 1));
  chestTuft.castShadow = true;
  torso.add(chestTuft);

  if (spec.fluffRuff) {
    // Sculpted Pomeranian lower chest & belly fur tufts
    const puffGeo = track(new THREE.ConeGeometry(0.11, 0.2, 12));
    [
      [0, -0.06, 0.34, 2.75, 0],
      [-0.16, -0.04, 0.29, 2.7, -0.35],
      [0.16, -0.04, 0.29, 2.7, 0.35],
      [-0.27, 0.05, 0.18, 2.4, -0.65],
      [0.27, 0.05, 0.18, 2.4, 0.65],
    ].forEach(([px, py, pz, rx, rz]) => {
      const tuft = new THREE.Mesh(puffGeo, chestMat);
      tuft.position.set(px, py, pz);
      tuft.rotation.set(rx, 0, rz);
      tuft.castShadow = true;
      torso.add(tuft);
    });
  }

  // --- Original Signature 3D Bandana + Embossed Paw Print ---
  const wScale = spec.torsoWidthScale ?? 1.0;
  const zStretch = spec.torsoStretchZ ?? 1.0;
  const bibZOffset = (spec.fluffRuff ? 0.295 : 0.265) * wScale;

  const bandanaGroup = new THREE.Group();
  bandanaGroup.name = 'Bandana';
  bandanaGroup.position.set(0, 0.335, 0.075 * zStretch);
  torso.add(bandanaGroup);

  const collarGeo = track(
    new THREE.TorusGeometry(0.255 * wScale, 0.058, 18, 36),
  );
  collarGeo.rotateX(Math.PI * 0.44);
  collarGeo.scale(1.06, 1.0, 1.14 * zStretch);
  const collarMesh = new THREE.Mesh(collarGeo, bandanaMat);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  bandanaGroup.add(collarMesh);

  const bibGeo = track(createBandanaBibGeometry());
  const bibMesh = new THREE.Mesh(bibGeo, bandanaMat);
  bibMesh.position.set(0, -0.055, bibZOffset);
  bibMesh.rotation.x = -0.34;
  bibMesh.castShadow = true;
  bibMesh.receiveShadow = true;
  bandanaGroup.add(bibMesh);

  // Embossed 3D Paw-Print Medallion on Bandana Bib
  const pawEmblem = new THREE.Group();
  pawEmblem.position.set(0, -0.148, bibZOffset + 0.068);
  pawEmblem.rotation.x = -0.32;
  bandanaGroup.add(pawEmblem);

  const mainPadGeo = track(new THREE.SphereGeometry(0.025, 14, 12));
  mainPadGeo.scale(1.22, 0.92, 0.48);
  const mainPadMesh = new THREE.Mesh(mainPadGeo, bandanaPawMat);
  mainPadMesh.position.set(0, -0.012, 0);
  pawEmblem.add(mainPadMesh);

  const toeBeanGeo = track(new THREE.SphereGeometry(0.0105, 10, 10));
  toeBeanGeo.scale(0.95, 1.15, 0.48);
  [
    [-0.032, 0.016, -0.003],
    [-0.011, 0.027, 0.002],
    [0.011, 0.027, 0.002],
    [0.032, 0.016, -0.003],
  ].forEach(([tx, ty, tz]) => {
    const bean = new THREE.Mesh(toeBeanGeo, bandanaPawMat);
    bean.position.set(tx, ty, tz);
    pawEmblem.add(bean);
  });

  if (spec.bandanaKnotSide) {
    const knotGeo = track(new THREE.ConeGeometry(0.038, 0.11, 10));
    [-1, 1].forEach((k, idx) => {
      const tie = new THREE.Mesh(knotGeo, bandanaMat);
      tie.position.set(0.28, 0.02 + idx * 0.03, -0.03);
      tie.rotation.z = -1.15 + k * 0.35;
      tie.castShadow = true;
      bandanaGroup.add(tie);
    });
  }

  // --- Head Pivot ---
  const headPivot = new THREE.Group();
  headPivot.name = 'HeadPivot';
  headPivot.position.set(0, 0.44, 0.06 * (spec.torsoStretchZ ?? 1));
  torso.add(headPivot);

  const headGeo = track(createBreedHeadGeometry(spec));
  const headMesh = new THREE.Mesh(headGeo, headMat);
  headMesh.name = 'HeadMesh';
  headMesh.position.set(0, 0.19, 0.01);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Pomeranian Lion-Mane Cheek & Crown Fluff Spikes!
  if (spec.fluffRuff) {
    const ruffSpikeGeo = track(new THREE.ConeGeometry(0.095, 0.19, 10));
    const ruffPlacements: [number, number, number, number][] = [
      [-0.41, 0.18, 0.02, 1.55],
      [0.41, 0.18, 0.02, -1.55],
      [-0.43, 0.08, 0.06, 1.82],
      [0.43, 0.08, 0.06, -1.82],
      [-0.36, 0.32, 0.0, 1.15],
      [0.36, 0.32, 0.0, -1.15],
      [-0.34, -0.03, 0.11, 2.2],
      [0.34, -0.03, 0.11, -2.2],
      [-0.18, -0.08, 0.24, 2.6],
      [0.18, -0.08, 0.24, -2.6],
      [0, 0.50, -0.02, 0.0],
    ];
    ruffPlacements.forEach(([rx, ry, rz, rotZ]) => {
      const spike = new THREE.Mesh(ruffSpikeGeo, headMat);
      spike.position.set(rx, ry, rz);
      spike.rotation.z = rotZ;
      spike.castShadow = true;
      headPivot.add(spike);
    });
  }

  // Shih Tzu Crown Topknot Ponytail!
  if (spec.topknot) {
    const topknotGroup = new THREE.Group();
    topknotGroup.position.set(0, 0.55, 0.04);
    headPivot.add(topknotGroup);

    const bandMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(spec.topknotBandColor ?? '#E298A6'),
        roughness: 0.55,
      }),
    );
    const hairBandGeo = track(new THREE.TorusGeometry(0.045, 0.015, 10, 22));
    hairBandGeo.rotateX(Math.PI / 2);
    const hairBand = new THREE.Mesh(hairBandGeo, bandMat);
    topknotGroup.add(hairBand);

    const plumeGeo = track(new THREE.ConeGeometry(0.042, 0.15, 12));
    [
      [-0.04, 0.07, 0.01, 0.45, 0.55],
      [0.04, 0.08, 0.0, -0.35, -0.52],
      [0.0, 0.085, 0.04, -0.45, 0.08],
      [0.0, 0.075, -0.04, 0.45, -0.12],
    ].forEach(([px, py, pz, rx, rz]) => {
      const plume = new THREE.Mesh(plumeGeo, earMat);
      plume.position.set(px, py, pz);
      plume.rotation.set(rx, 0, rz);
      plume.castShadow = true;
      topknotGroup.add(plume);
    });
  }

  // Cute Raised 3D Cream Brow Dots (Shiba Inu & Pomeranian)
  if (spec.browDotsColor) {
    const dotMat = makeSolidCoatMat(spec.browDotsColor);
    const browDotGeo = track(new THREE.SphereGeometry(0.036, 14, 12));
    browDotGeo.scale(1.18, 0.72, 0.65);
    [-1, 1].forEach((side) => {
      const dot = new THREE.Mesh(browDotGeo, dotMat);
      dot.position.set(side * 0.125, 0.325, 0.345);
      dot.rotation.z = side * -0.18;
      headPivot.add(dot);
    });
  }

  // Breed-Sculpted Muzzle Pads & Snout Bridge
  const mLen = spec.muzzleLengthScale ?? 1.0;
  const mWid = spec.muzzleWidthScale ?? 1.0;

  const snoutBridgeGeo = track(new THREE.SphereGeometry(0.115 * mWid, 22, 18));
  snoutBridgeGeo.scale(1.06, 0.85, 1.15 * mLen);
  const snoutBridge = new THREE.Mesh(snoutBridgeGeo, muzzleMat);
  snoutBridge.position.set(0, 0.115, 0.33 + (mLen - 1) * 0.085);
  snoutBridge.castShadow = true;
  headPivot.add(snoutBridge);

  const muzzlePadGeo = track(new THREE.SphereGeometry(0.085 * mWid, 20, 16));
  muzzlePadGeo.scale(1.12, 0.88, 0.92 * Math.max(1, mLen * 0.82));
  [-1, 1].forEach((side) => {
    const pad = new THREE.Mesh(muzzlePadGeo, muzzleMat);
    pad.position.set(
      side * 0.068 * mWid,
      0.095,
      0.35 + (mLen - 1) * 0.075,
    );
    pad.castShadow = true;
    headPivot.add(pad);
  });

  if (spec.mustacheTufts) {
    const stacheGeo = track(new THREE.ConeGeometry(0.075, 0.16, 12));
    [-1, 1].forEach((side) => {
      const tuft = new THREE.Mesh(stacheGeo, chestMat);
      tuft.position.set(side * 0.12, 0.075, 0.35);
      tuft.rotation.set(0.25, 0, side * 2.55);
      tuft.castShadow = true;
      headPivot.add(tuft);
    });
  }

  // --- Articulated Lower Jaw Pivot (Moves visibly during Bark!) ---
  const jawGroup = new THREE.Group();
  jawGroup.name = 'Jaw';
  jawGroup.position.set(0, 0.065, 0.315 + (mLen - 1) * 0.06);
  // Open-tongue dogs keep jaw gently open; closed-smile dogs keep it closed until Bark
  jawGroup.rotation.x = spec.smileMode === 'open_tongue' ? 0.18 : 0.0;
  headPivot.add(jawGroup);

  const chinGeo = track(new THREE.SphereGeometry(0.078 * mWid, 18, 14));
  chinGeo.scale(1.18, 0.65, 1.02 * Math.max(1, mLen * 0.78));
  const chinMesh = new THREE.Mesh(chinGeo, chinMat);
  chinMesh.position.set(0, -0.025, 0.045);
  chinMesh.castShadow = true;
  jawGroup.add(chinMesh);

  // Dark mouth interior & rosy pink tongue mounted inside Jaw so Bark reveals it on EVERY breed!
  const mouthGeo = track(new THREE.SphereGeometry(0.056, 16, 12));
  mouthGeo.scale(1.18, 0.68, 0.75);
  const mouthCavity = new THREE.Mesh(mouthGeo, mouthInnerMat);
  mouthCavity.position.set(0, 0.008, 0.042);
  jawGroup.add(mouthCavity);

  const tongueGeo = track(new THREE.SphereGeometry(0.036, 14, 12));
  tongueGeo.scale(0.95, 0.45, 1.15);
  const tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
  tongueMesh.position.set(0, -0.003, 0.062);
  jawGroup.add(tongueMesh);

  if (spec.frenchiePinkLip) {
    const lipGeo = track(new THREE.SphereGeometry(0.026, 12, 10));
    lipGeo.scale(1.15, 0.55, 0.7);
    const lipMesh = new THREE.Mesh(lipGeo, tongueMat);
    lipMesh.position.set(0, 0.015, 0.11);
    jawGroup.add(lipMesh);
  }

  if (spec.smileMode !== 'open_tongue') {
    const smileCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.058 * mWid, 0.025, 0.068),
      new THREE.Vector3(-0.026 * mWid, 0.012, 0.105),
      new THREE.Vector3(0, 0.024, 0.115),
    ]);
    const smileCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.024, 0.115),
      new THREE.Vector3(0.026 * mWid, 0.012, 0.105),
      new THREE.Vector3(0.058 * mWid, 0.025, 0.068),
    ]);
    const smileGeoL = track(new THREE.TubeGeometry(smileCurveL, 10, 0.0055, 6, false));
    const smileGeoR = track(new THREE.TubeGeometry(smileCurveR, 10, 0.0055, 6, false));
    jawGroup.add(new THREE.Mesh(smileGeoL, smileLineMat));
    jawGroup.add(new THREE.Mesh(smileGeoR, smileLineMat));
  }

  // Glossy Dog Nose
  const noseGeo = track(new THREE.SphereGeometry(0.044, 18, 16));
  noseGeo.scale(1.25, 0.88, 0.92);
  const noseMesh = new THREE.Mesh(noseGeo, noseMat);
  noseMesh.position.set(0, 0.148, 0.435 + (mLen - 1) * 0.165);
  noseMesh.castShadow = true;
  headPivot.add(noseMesh);

  // --- Expressive Dark Cartoon Eyes + Animated Eyelids ---
  const eyeGeo = track(new THREE.SphereGeometry(0.095, 28, 22));
  eyeGeo.rotateY(-Math.PI / 2);
  eyeGeo.scale(0.96, 1.04, 0.86);

  const eyelidGeo = track(
    new THREE.SphereGeometry(0.102, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
  );
  eyelidGeo.scale(0.98, 1.05, 0.89);

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const eyePivot = new THREE.Group();
    eyePivot.name = isLeft ? 'EyeL' : 'EyeR';
    eyePivot.position.set(
      side * (spec.earStyle === 'bat_upright' ? 0.185 : 0.155),
      0.225,
      0.335,
    );
    eyePivot.rotation.y = side * 0.22;
    headPivot.add(eyePivot);

    const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
    eyePivot.add(eyeMesh);

    const eyelidPivot = new THREE.Group();
    eyelidPivot.name = isLeft ? 'EyelidL' : 'EyelidR';
    eyelidPivot.position.copy(eyePivot.position);
    eyelidPivot.rotation.order = 'YXZ';
    eyelidPivot.rotation.y = eyePivot.rotation.y;
    eyelidPivot.rotation.x = -1.16;
    headPivot.add(eyelidPivot);

    const eyelidMesh = new THREE.Mesh(eyelidGeo, eyelidMat);
    eyelidMesh.rotation.x = Math.PI * 0.46;
    eyelidPivot.add(eyelidMesh);
  });

  // --- Breed-Accurate Sculpted Ears ---
  const isUprightEar =
    spec.earStyle === 'pom_perky' ||
    spec.earStyle === 'corgi_upright' ||
    spec.earStyle === 'shiba_pointed' ||
    spec.earStyle === 'bat_upright';

  if (isUprightEar) {
    const outerGeo = track(
      createUprightEarGeometry(
        spec.earStyle as 'pom_perky' | 'corgi_upright' | 'shiba_pointed' | 'bat_upright',
      ),
    );
    const innerGeo = track(
      createUprightEarGeometry(
        spec.earStyle as 'pom_perky' | 'corgi_upright' | 'shiba_pointed' | 'bat_upright',
      ),
    );
    innerGeo.scale(0.68, 0.72, 0.55);

    const earX =
      spec.earStyle === 'corgi_upright'
        ? 0.235
        : spec.earStyle === 'bat_upright'
          ? 0.245
          : 0.22;
    const earY = spec.earStyle === 'pom_perky' ? 0.45 : 0.44;
    const earTiltZ =
      spec.earStyle === 'corgi_upright'
        ? -0.28
        : spec.earStyle === 'bat_upright'
          ? -0.20
          : -0.22;

    [-1, 1].forEach((side) => {
      const isLeft = side < 0;
      const earPivot = new THREE.Group();
      earPivot.name = isLeft ? 'EarL' : 'EarR';
      earPivot.position.set(side * earX, earY, -0.02);
      earPivot.rotation.set(0.06, side * 0.16, side * earTiltZ);
      headPivot.add(earPivot);

      const outer = new THREE.Mesh(outerGeo, earMat);
      outer.castShadow = true;
      earPivot.add(outer);

      const inner = new THREE.Mesh(innerGeo, innerEarMat);
      inner.position.set(0, 0.028, 0.028);
      earPivot.add(inner);
    });
  } else {
    const dropGeo = track(
      createDroopingEarGeometry(
        spec.earStyle as 'wavy_floppy' | 'feathered_drop' | 'smooth_floppy',
      ),
    );
    const earX = spec.earStyle === 'wavy_floppy' ? 0.36 : 0.34;
    const earY = spec.earStyle === 'smooth_floppy' ? 0.34 : 0.36;

    [-1, 1].forEach((side) => {
      const isLeft = side < 0;
      const earPivot = new THREE.Group();
      earPivot.name = isLeft ? 'EarL' : 'EarR';
      earPivot.position.set(side * earX, earY, -0.01);
      earPivot.rotation.set(
        0.04,
        side * 0.16,
        side * (spec.earStyle === 'smooth_floppy' ? 0.14 : 0.12),
      );
      headPivot.add(earPivot);

      const earMesh = new THREE.Mesh(dropGeo, earMat);
      earMesh.castShadow = true;
      earMesh.receiveShadow = true;
      earPivot.add(earMesh);
    });
  }

  // --- Four Articulated Breed-Proportioned Legs & Paws ---
  const legLen = 0.35 * legScale;
  const frontLegGeo = track(new THREE.CylinderGeometry(0.088, 0.072, legLen, 22, 4));
  const backThighGeo = track(new THREE.SphereGeometry(0.145, 22, 18));
  backThighGeo.scale(0.88, 1.08, 1.16);
  const backShinGeo = track(
    new THREE.CylinderGeometry(0.082, 0.068, 0.25 * legScale, 20, 4),
  );

  [-1, 1].forEach((side) => {
    const isLeft = side < 0;
    const frontLeg = new THREE.Group();
    frontLeg.name = isLeft ? 'FrontLegL' : 'FrontLegR';
    frontLeg.position.set(
      side * 0.148 * (spec.torsoWidthScale ?? 1),
      -0.04,
      0.19 * zStretch,
    );
    pelvis.add(frontLeg);

    const fLimb = new THREE.Mesh(frontLegGeo, limbMat);
    fLimb.position.set(0, -legLen * 0.52, 0);
    fLimb.castShadow = true;
    fLimb.receiveShadow = true;
    frontLeg.add(fLimb);

    if (spec.pawFeathering) {
      const fFeatherGeo = track(new THREE.ConeGeometry(0.042, 0.12, 8));
      const feather = new THREE.Mesh(fFeatherGeo, pawMat);
      feather.position.set(side * 0.04, -legLen * 0.55, -0.055);
      feather.rotation.set(0.35, 0, side * -0.22);
      frontLeg.add(feather);
    }

    const fPaw = createPawGroup(pawMat, innerEarMat, 0.96);
    fPaw.position.set(0, -legLen - 0.015, 0.04);
    frontLeg.add(fPaw);

    const backLeg = new THREE.Group();
    backLeg.name = isLeft ? 'BackLegL' : 'BackLegR';
    backLeg.position.set(
      side * 0.24 * (spec.torsoWidthScale ?? 1),
      -0.17 * legScale,
      -0.05 * zStretch,
    );
    pelvis.add(backLeg);

    const thigh = new THREE.Mesh(backThighGeo, thighMat);
    thigh.position.set(0, 0.03, -0.02);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    backLeg.add(thigh);

    const shin = new THREE.Mesh(backShinGeo, limbMat);
    shin.position.set(0, -0.105 * legScale, 0.04);
    shin.rotation.x = 0.22;
    shin.castShadow = true;
    backLeg.add(shin);

    const bPaw = createPawGroup(pawMat, innerEarMat, 0.94);
    bPaw.position.set(side * 0.01, -0.22 * legScale, 0.09);
    backLeg.add(bPaw);
  });

  // --- Breed-Accurate Articulated Tail ---
  const tailBase = new THREE.Group();
  tailBase.name = 'TailBase';
  tailBase.position.set(0, -0.18, -0.29 * zStretch);
  pelvis.add(tailBase);

  const tailMid = new THREE.Group();
  tailMid.name = 'TailMid';
  const tailTip = new THREE.Group();
  tailTip.name = 'TailTip';

  if (spec.tailStyle === 'bobtail') {
    const nubGeo = track(new THREE.SphereGeometry(0.088, 18, 14));
    nubGeo.scale(0.95, 1.1, 1.15);
    const nub = new THREE.Mesh(nubGeo, tailMat);
    nub.position.set(0, 0.03, -0.04);
    nub.castShadow = true;
    tailBase.add(nub);

    tailMid.position.set(0, 0.03, -0.04);
    tailBase.add(tailMid);
    tailTip.position.set(0, 0.02, -0.03);
    tailMid.add(tailTip);
  } else if (spec.tailStyle === 'curled_shiba') {
    // Signature fluffy Shiba Inu sickle/donut tail curving up & out on left hip!
    tailBase.position.set(-0.08, -0.14, -0.26);
    const seg1 = track(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(-0.15, 0.06, -0.09),
          new THREE.Vector3(-0.24, 0.22, -0.04),
        ]),
        16,
        0.096,
        16,
        false,
      ),
    );
    const m1 = new THREE.Mesh(seg1, tailMat);
    m1.castShadow = true;
    tailBase.add(m1);

    tailMid.position.set(-0.24, 0.22, -0.04);
    tailBase.add(tailMid);

    const seg2 = track(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(-0.04, 0.14, 0.07),
          new THREE.Vector3(0.08, 0.18, 0.12),
        ]),
        14,
        0.09,
        16,
        false,
      ),
    );
    const m2 = new THREE.Mesh(seg2, tailMat);
    m2.castShadow = true;
    tailMid.add(m2);

    tailTip.position.set(0.08, 0.18, 0.12);
    tailMid.add(tailTip);

    const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.088, 16, 14)), chestMat);
    cap.castShadow = true;
    tailTip.add(cap);
  } else {
    const r =
      spec.tailStyle === 'plume_up'
        ? 0.095
        : spec.tailStyle === 'feathered_wag'
          ? 0.078
          : 0.052;
    const isHound = spec.tailStyle === 'tapered_hound';
    const seg1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(isHound ? 0.1 : -0.06, 0.02, -0.14),
      new THREE.Vector3(isHound ? 0.18 : -0.11, isHound ? 0.02 : 0.14, -0.22),
    ]);
    const seg1Geo = track(new THREE.TubeGeometry(seg1Curve, 14, r, 14, false));
    const seg1Mesh = new THREE.Mesh(seg1Geo, tailMat);
    seg1Mesh.castShadow = true;
    tailBase.add(seg1Mesh);

    tailMid.position.set(isHound ? 0.18 : -0.11, isHound ? 0.02 : 0.14, -0.22);
    tailBase.add(tailMid);

    const seg2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, isHound ? 0.02 : 0.12, isHound ? -0.08 : 0.05),
      new THREE.Vector3(0, isHound ? 0.04 : 0.22, isHound ? -0.12 : 0.12),
    ]);
    const seg2Geo = track(new THREE.TubeGeometry(seg2Curve, 12, r * 0.85, 14, false));
    const seg2Mesh = new THREE.Mesh(seg2Geo, tailMat);
    seg2Mesh.castShadow = true;
    tailMid.add(seg2Mesh);

    tailTip.position.set(0, isHound ? 0.04 : 0.22, isHound ? -0.12 : 0.12);
    tailMid.add(tailTip);

    const tipCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(r * 0.82, 14, 12)),
      tailMat,
    );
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
