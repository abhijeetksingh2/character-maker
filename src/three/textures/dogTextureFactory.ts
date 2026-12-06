import * as THREE from 'three';

export type DogCoatPattern =
  | 'pomeranian'
  | 'corgi'
  | 'cavalier'
  | 'shiba'
  | 'shih_tzu'
  | 'dachshund'
  | 'frenchie';

export interface DogTextureSpec {
  pattern: DogCoatPattern;
  baseColor: string;
  lightColor: string;
  darkColor: string;
  blazeColor: string;
  accentColor: string;
  bandanaColor: string;
  eyeIrisColor: string;
  strandColors: string[];
  smoothCoat?: boolean;
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for dog texture.');
  }
  return [canvas, ctx];
}

function paintFurStrokes(
  ctx: CanvasRenderingContext2D,
  size: number,
  colors: string[],
  count: number,
  lenMin: number,
  lenMax: number,
  alpha = 0.22,
  lineWidthBase = 1.4,
) {
  let seed = 8847;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = lenMin + rand() * (lenMax - lenMin);
    const angle = Math.PI * 0.5 + (rand() - 0.5) * 0.32;
    ctx.strokeStyle = colors[Math.floor(rand() * colors.length)];
    ctx.lineWidth = lineWidthBase + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

export function createDogHeadTexture(spec: DogTextureSpec): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, spec.baseColor);
  grad.addColorStop(0.55, spec.lightColor);
  grad.addColorStop(1, spec.darkColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (spec.pattern === 'pomeranian') {
    // Soft peach-cream muzzle cheek highlight + cute light brow shading
    const muzGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.62,
      16,
      size * 0.5,
      size * 0.62,
      size * 0.16,
    );
    muzGrad.addColorStop(0, spec.blazeColor);
    muzGrad.addColorStop(0.65, spec.blazeColor);
    muzGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = muzGrad;
    ctx.fillRect(size * 0.3, size * 0.44, size * 0.4, size * 0.38);
  } else if (spec.pattern === 'corgi' || spec.pattern === 'cavalier') {
    // Crisp broad white forehead blaze widening over lower cheeks & muzzle
    ctx.save();
    ctx.fillStyle = spec.blazeColor;
    ctx.shadowColor = spec.blazeColor;
    ctx.shadowBlur = 12;

    // Forehead stripe between eyes
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.16);
    ctx.quadraticCurveTo(size * 0.445, size * 0.32, size * 0.468, size * 0.48);
    ctx.lineTo(size * 0.532, size * 0.48);
    ctx.quadraticCurveTo(size * 0.555, size * 0.32, size * 0.5, size * 0.16);
    ctx.closePath();
    ctx.fill();

    // Broad white cheeks & muzzle
    ctx.beginPath();
    ctx.ellipse(
      size * 0.5,
      size * 0.64,
      spec.pattern === 'corgi' ? size * 0.24 : size * 0.19,
      size * 0.17,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  } else if (spec.pattern === 'shiba') {
    // Signature Shiba urajiro cream cheeks & lower jaw + cute cream brow dots
    ctx.save();
    ctx.fillStyle = spec.blazeColor;
    ctx.shadowColor = spec.blazeColor;
    ctx.shadowBlur = 12;

    // Urajiro cheek flare
    ctx.beginPath();
    ctx.moveTo(size * 0.26, size * 0.58);
    ctx.quadraticCurveTo(size * 0.38, size * 0.52, size * 0.5, size * 0.50);
    ctx.quadraticCurveTo(size * 0.62, size * 0.52, size * 0.74, size * 0.58);
    ctx.quadraticCurveTo(size * 0.74, size * 0.78, size * 0.5, size * 0.84);
    ctx.quadraticCurveTo(size * 0.26, size * 0.78, size * 0.26, size * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (spec.pattern === 'shih_tzu') {
    // Silky white blaze up crown + fluffy cream beard/muzzle
    ctx.save();
    ctx.fillStyle = spec.blazeColor;
    ctx.shadowColor = spec.blazeColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.35, size * 0.065, size * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.63, size * 0.19, size * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (spec.pattern === 'frenchie') {
    // Subtle dark shading around eye sockets & brow wrinkle creases
    ctx.save();
    ctx.strokeStyle = spec.darkColor;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.55;
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.moveTo(size * (0.5 + s * 0.03), size * 0.37);
      ctx.quadraticCurveTo(
        size * (0.5 + s * 0.08),
        size * 0.35,
        size * (0.5 + s * 0.12),
        size * 0.38,
      );
      ctx.stroke();
    });
    ctx.restore();
  }

  const strandCount = spec.smoothCoat ? 1800 : 5400;
  const strandAlpha = spec.smoothCoat ? 0.08 : 0.24;
  paintFurStrokes(ctx, size, spec.strandColors, strandCount, 10, 24, strandAlpha);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createDogBodyTexture(spec: DogTextureSpec): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, spec.baseColor);
  grad.addColorStop(0.55, spec.lightColor);
  grad.addColorStop(1, spec.darkColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (
    spec.pattern === 'corgi' ||
    spec.pattern === 'cavalier' ||
    spec.pattern === 'shiba' ||
    spec.pattern === 'shih_tzu'
  ) {
    // Creamy white chest bib & belly on front (centered around u = 0.5)
    ctx.save();
    ctx.fillStyle = spec.blazeColor;
    ctx.shadowColor = spec.blazeColor;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(
      size * 0.5,
      size * 0.54,
      spec.pattern === 'cavalier' ? size * 0.21 : size * 0.17,
      size * 0.34,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  } else if (spec.pattern === 'frenchie') {
    // Subtle lighter cream belly highlight on fawn Frenchie
    const bellyGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.56,
      20,
      size * 0.5,
      size * 0.56,
      size * 0.2,
    );
    bellyGrad.addColorStop(0, spec.blazeColor);
    bellyGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bellyGrad;
    ctx.fillRect(size * 0.26, size * 0.25, size * 0.48, size * 0.62);
  }

  const strandCount = spec.smoothCoat ? 1600 : 5200;
  const strandAlpha = spec.smoothCoat ? 0.08 : 0.22;
  paintFurStrokes(ctx, size, spec.strandColors, strandCount, 12, 26, strandAlpha);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createDogLimbTexture(spec: DogTextureSpec): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  if (
    spec.pattern === 'corgi' ||
    spec.pattern === 'shiba' ||
    spec.pattern === 'shih_tzu'
  ) {
    // Tan/orange upper leg grading cleanly into cream-white socks/paws
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, spec.baseColor);
    grad.addColorStop(0.55, spec.lightColor);
    grad.addColorStop(0.75, spec.blazeColor);
    grad.addColorStop(1, spec.blazeColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else if (spec.pattern === 'cavalier') {
    // Pearl-white front legs with subtle tan touch near shoulder
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, spec.lightColor);
    grad.addColorStop(0.24, spec.blazeColor);
    grad.addColorStop(1, spec.blazeColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = spec.baseColor;
    ctx.fillRect(0, 0, size, size);
  }

  paintFurStrokes(
    ctx,
    size,
    spec.strandColors,
    spec.smoothCoat ? 600 : 1800,
    7,
    15,
    spec.smoothCoat ? 0.08 : 0.2,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createDogTailTexture(spec: DogTextureSpec): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  if (spec.pattern === 'shiba' || spec.pattern === 'cavalier') {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, spec.baseColor);
    grad.addColorStop(0.6, spec.baseColor);
    grad.addColorStop(0.85, spec.blazeColor);
    grad.addColorStop(1, spec.blazeColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = spec.baseColor;
    ctx.fillRect(0, 0, size, size);
  }

  paintFurStrokes(
    ctx,
    size,
    spec.strandColors,
    spec.smoothCoat ? 500 : 1500,
    8,
    16,
    spec.smoothCoat ? 0.08 : 0.22,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createDogEyeTexture(irisColor: string): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  // Subtle sclera rim around dark cartoon eye
  ctx.fillStyle = '#F7F3EE';
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const irisR = size * 0.43;

  const irisGrad = ctx.createRadialGradient(cx, cy + 12, size * 0.12, cx, cy, irisR);
  irisGrad.addColorStop(0, '#120C0A');
  irisGrad.addColorStop(0.58, irisColor);
  irisGrad.addColorStop(0.88, '#2B1B15');
  irisGrad.addColorStop(1, '#120C0A');

  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  // Deep crisp pupil
  ctx.fillStyle = '#090708';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.27, 0, Math.PI * 2);
  ctx.fill();

  // Bright glossy upper-left catchlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.ellipse(
    cx - size * 0.11,
    cy - size * 0.12,
    size * 0.072,
    size * 0.058,
    -0.38,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Soft lower-right reflection dot
  ctx.fillStyle = 'rgba(255, 252, 245, 0.72)';
  ctx.beginPath();
  ctx.arc(cx + size * 0.12, cy + size * 0.12, size * 0.025, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createDogBandanaTexture(baseHex: string): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle cotton twill weave lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let i = -size; i < size * 2; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
  for (let i = -size; i < size * 2; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createDogCoatBumpTexture(smoothCoat = false): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  paintFurStrokes(
    ctx,
    size,
    ['#A8A8A8', '#5E5E5E', '#969696', '#6E6E6E'],
    smoothCoat ? 2200 : 4800,
    smoothCoat ? 3 : 8,
    smoothCoat ? 7 : 18,
    smoothCoat ? 0.18 : 0.45,
    smoothCoat ? 1.0 : 1.5,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}
