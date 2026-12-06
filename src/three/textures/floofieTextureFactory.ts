import * as THREE from 'three';

export interface FloofieTextureSpec {
  furBase: string;
  furHighlight: string;
  furShadow: string;
  furDeepShadow: string;
  cheekColor: string;
  cheekStyle: 'smooth' | 'fuzzy';
  browColor: string;
  browProminence: 'prominent' | 'subtle';
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for Floofie texture.');
  }
  return [canvas, ctx];
}

function makeSeededRandom(seedInit = 7331) {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Generates dense, layered pom-pom fur texture centered around u=0.5, v=0.5 (front face).
 * Includes soft recessed shadow wells behind the eye sockets so eyes nestle softly in fur.
 */
export function createFloofieCoreTexture(spec: FloofieTextureSpec): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size);
  const rand = makeSeededRandom(9103);

  const bgGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.46,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.56,
  );
  bgGrad.addColorStop(0, spec.furHighlight);
  bgGrad.addColorStop(0.55, spec.furBase);
  bgGrad.addColorStop(1, spec.furShadow);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Paint rich directional fur tuft clumps swirling out from center face
  const palette = [
    spec.furDeepShadow,
    spec.furShadow,
    spec.furBase,
    spec.furHighlight,
  ];

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 8200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const dx = x - size * 0.5;
    const dy = y - size * 0.48;
    const radialAngle = Math.atan2(dy, dx);
    // Blend downward gravity with radial pom-pom splay
    const angle = radialAngle * 0.45 + Math.PI * 0.5 * 0.55 + (rand() - 0.5) * 0.55;
    const len = 14 + rand() * 24;
    const col = palette[Math.floor(rand() * palette.length)];

    ctx.globalAlpha = 0.28 + rand() * 0.25;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6 + rand() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();

  // Soft recessed eye-socket fur shadow directly behind EyeL & EyeR (u ~ 0.455 & 0.545, v ~ 0.475)
  [0.452, 0.548].forEach((ux) => {
    const ex = size * ux;
    const ey = size * 0.475;
    const well = ctx.createRadialGradient(ex, ey, 4, ex, ey, size * 0.048);
    well.addColorStop(0, spec.furDeepShadow);
    well.addColorStop(0.6, spec.furShadow);
    well.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = well;
    ctx.beginPath();
    ctx.arc(ex, ey, size * 0.052, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an alpha-masked volumetric fur shell layer (0 = inner dense layer, 2 = airy outer tips).
 * Keeps the facial feature zone clear so fur frames the eyes and cheeks without poking through.
 */
export function createFloofieShellTexture(
  spec: FloofieTextureSpec,
  layerIndex: number,
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const rand = makeSeededRandom(3100 + layerIndex * 997);

  ctx.clearRect(0, 0, size, size);

  const strandCount = layerIndex === 0 ? 5200 : layerIndex === 1 ? 3600 : 2200;
  const lenMin = layerIndex === 0 ? 9 : layerIndex === 1 ? 7 : 5;
  const lenMax = layerIndex === 0 ? 18 : layerIndex === 1 ? 14 : 11;
  const widthBase = layerIndex === 0 ? 3.2 : layerIndex === 1 ? 2.4 : 1.7;

  const palette =
    layerIndex === 2
      ? [spec.furHighlight, spec.furHighlight, spec.furBase]
      : layerIndex === 1
        ? [spec.furBase, spec.furHighlight, spec.furShadow]
        : [spec.furShadow, spec.furBase, spec.furHighlight];

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < strandCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const u = x / size;
    const v = y / size;

    // Clear subtle window right over eye centers & w-mouth so shell tips frame instead of occluding eyes
    const distEyeL = Math.hypot((u - 0.452) * 1.4, v - 0.475);
    const distEyeR = Math.hypot((u - 0.548) * 1.4, v - 0.475);
    const distMouth = Math.hypot((u - 0.5) * 1.5, v - 0.525);
    if (distEyeL < 0.045 || distEyeR < 0.045 || distMouth < 0.03) {
      continue;
    }

    const dx = x - size * 0.5;
    const dy = y - size * 0.48;
    const angle = Math.atan2(dy, dx) * 0.45 + Math.PI * 0.5 * 0.55 + (rand() - 0.5) * 0.55;
    const len = lenMin + rand() * (lenMax - lenMin);

    ctx.strokeStyle = palette[Math.floor(rand() * palette.length)];
    ctx.lineWidth = widthBase * (0.7 + rand() * 0.65);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates fuzzy fur-blended rosy pink cheek texture for Floofies with furred cheeks.
 */
export function createFloofieFuzzyCheekTexture(
  spec: FloofieTextureSpec,
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const rand = makeSeededRandom(5512);

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.5,
  );
  grad.addColorStop(0, spec.cheekColor);
  grad.addColorStop(0.62, spec.cheekColor);
  grad.addColorStop(1, spec.furBase);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 950; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const d = Math.hypot(x - size * 0.5, y - size * 0.5) / (size * 0.5);
    ctx.strokeStyle = d < 0.68 ? spec.cheekColor : spec.furHighlight;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2.0;
    const angle = Math.PI * 0.5 + (rand() - 0.5) * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * 11, y + Math.sin(angle) * 11);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates watery, innocent dark glossy Floofie eyes with the signature milky lower rim
 * and dual bright specular catchlights seen in all 8 Floofie reference PNGs.
 */
export function createFloofieEyeTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = '#120E18';
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const r = size * 0.46;

  // Deep glossy plum-charcoal iris
  const irisGrad = ctx.createRadialGradient(cx, cy - 16, size * 0.08, cx, cy, r);
  irisGrad.addColorStop(0, '#0D0B12');
  irisGrad.addColorStop(0.56, '#231D2D');
  irisGrad.addColorStop(0.84, '#3A3147');
  irisGrad.addColorStop(1, '#15101B');

  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Signature watery milky-white lower rim reflection
  const lowerGlow = ctx.createRadialGradient(cx, cy + r * 0.72, 10, cx, cy + r * 0.55, r * 0.72);
  lowerGlow.addColorStop(0, 'rgba(252, 253, 255, 0.94)');
  lowerGlow.addColorStop(0.45, 'rgba(220, 228, 240, 0.58)');
  lowerGlow.addColorStop(1, 'rgba(220, 228, 240, 0)');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.95, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.fillStyle = lowerGlow;
  ctx.fill();
  ctx.restore();

  // Large deep black pupil center
  ctx.fillStyle = '#07060A';
  ctx.beginPath();
  ctx.arc(cx, cy - size * 0.03, size * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Primary large glossy upper-left catchlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.beginPath();
  ctx.ellipse(
    cx - size * 0.13,
    cy - size * 0.16,
    size * 0.095,
    size * 0.072,
    -0.42,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Secondary upper-right glossy dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(cx + size * 0.14, cy - size * 0.13, size * 0.036, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createFloofieFurBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const rand = makeSeededRandom(1208);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = Math.PI * 0.5 + (rand() - 0.5) * 0.5;
    const len = 8 + rand() * 14;
    ctx.strokeStyle = i % 2 === 0 ? '#AEAEAE' : '#525252';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}
