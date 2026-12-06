import * as THREE from 'three';

export type CoatPatternType =
  | 'tabby'
  | 'bicolor_tabby'
  | 'solid_mitten'
  | 'siamese_point'
  | 'calico_bobtail'
  | 'persian_cream';

export interface KittenTextureSpec {
  pattern: CoatPatternType;
  baseColor: string;
  baseLightColor: string;
  baseDarkColor: string;
  stripeColor: string;
  blazeColor: string;
  pointColor: string;
  calicoBlackColor?: string;
  eyeOuterRim: string;
  eyeIrisOuter: string;
  eyeIrisMid: string;
  eyeIrisInner: string;
  furStrandColors: string[];
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for texture generation.');
  }
  return [canvas, ctx];
}

function paintFurStrands(
  ctx: CanvasRenderingContext2D,
  size: number,
  colors: string[],
  count: number,
  lengthMin: number,
  lengthMax: number,
  alpha = 0.24,
) {
  let seed = 4219;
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
    const len = lengthMin + rand() * (lengthMax - lengthMin);
    const angle = Math.PI * 0.5 + (rand() - 0.5) * 0.36;
    ctx.strokeStyle = colors[Math.floor(rand() * colors.length)];
    ctx.lineWidth = 1.1 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStripe(
  ctx: CanvasRenderingContext2D,
  size: number,
  pts: [number, number][],
  width: number,
  color: string,
  blur = 6,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.beginPath();
  ctx.moveTo(pts[0][0] * size, pts[0][1] * size);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0] * size, pts[i][1] * size);
  }
  ctx.stroke();
  ctx.restore();
}

export function createHeadTexture(spec: KittenTextureSpec): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size);

  const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, spec.baseColor);
  baseGrad.addColorStop(0.55, spec.baseLightColor);
  baseGrad.addColorStop(1, spec.baseDarkColor);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  if (spec.pattern === 'tabby' || spec.pattern === 'bicolor_tabby') {
    // Forehead M tabby stripes
    drawStripe(ctx, size, [[0.5, 0.39], [0.5, 0.27], [0.5, 0.16]], 14, spec.stripeColor, 6);
    drawStripe(ctx, size, [[0.465, 0.41], [0.455, 0.30], [0.47, 0.19]], 15, spec.stripeColor, 6);
    drawStripe(ctx, size, [[0.535, 0.41], [0.545, 0.30], [0.53, 0.19]], 15, spec.stripeColor, 6);
    drawStripe(ctx, size, [[0.43, 0.43], [0.41, 0.32], [0.425, 0.22]], 13, spec.stripeColor, 7);
    drawStripe(ctx, size, [[0.57, 0.43], [0.59, 0.32], [0.575, 0.22]], 13, spec.stripeColor, 7);

    // Cheek tabby stripes
    drawStripe(ctx, size, [[0.38, 0.53], [0.31, 0.55], [0.24, 0.58]], 14, spec.stripeColor, 7);
    drawStripe(ctx, size, [[0.37, 0.59], [0.30, 0.62], [0.23, 0.66]], 12, spec.stripeColor, 7);
    drawStripe(ctx, size, [[0.62, 0.53], [0.69, 0.55], [0.76, 0.58]], 14, spec.stripeColor, 7);
    drawStripe(ctx, size, [[0.63, 0.59], [0.70, 0.62], [0.77, 0.66]], 12, spec.stripeColor, 7);
  }

  if (spec.pattern === 'tabby') {
    const blazeGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.59,
      10,
      size * 0.5,
      size * 0.61,
      size * 0.15,
    );
    blazeGrad.addColorStop(0, spec.blazeColor);
    blazeGrad.addColorStop(0.55, spec.blazeColor);
    blazeGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = blazeGrad;
    ctx.fillRect(size * 0.32, size * 0.38, size * 0.36, size * 0.42);

    const bridgeGrad = ctx.createLinearGradient(0, size * 0.39, 0, size * 0.56);
    bridgeGrad.addColorStop(0, 'rgba(255,255,255,0)');
    bridgeGrad.addColorStop(0.55, spec.blazeColor);
    ctx.fillStyle = bridgeGrad;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.49, size * 0.032, size * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.pattern === 'bicolor_tabby') {
    // Broad crisp inverted-V white face mask (Grey & White Kitten!)
    ctx.save();
    ctx.fillStyle = spec.blazeColor;
    ctx.shadowColor = spec.blazeColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.38);
    ctx.quadraticCurveTo(size * 0.44, size * 0.48, size * 0.31, size * 0.57);
    ctx.quadraticCurveTo(size * 0.25, size * 0.68, size * 0.35, size * 0.85);
    ctx.lineTo(size * 0.65, size * 0.85);
    ctx.quadraticCurveTo(size * 0.75, size * 0.68, size * 0.69, size * 0.57);
    ctx.quadraticCurveTo(size * 0.56, size * 0.48, size * 0.5, size * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (spec.pattern === 'siamese_point') {
    // Chocolate seal-point face mask centered around nose & eyes
    const maskGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.54,
      size * 0.05,
      size * 0.5,
      size * 0.54,
      size * 0.22,
    );
    maskGrad.addColorStop(0, spec.pointColor);
    maskGrad.addColorStop(0.55, spec.pointColor);
    maskGrad.addColorStop(0.84, 'rgba(94, 63, 46, 0.52)');
    maskGrad.addColorStop(1, 'rgba(94, 63, 46, 0)');
    ctx.fillStyle = maskGrad;
    ctx.fillRect(size * 0.24, size * 0.28, size * 0.52, size * 0.52);
  } else if (spec.pattern === 'calico_bobtail') {
    // Snow-white face with asymmetric Mi-ke calico patches!
    // Viewer's left (-X -> u ~ 0.32..0.46) ginger-orange forehead/ear patch
    ctx.save();
    ctx.fillStyle = spec.pointColor;
    ctx.shadowColor = spec.pointColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(size * 0.34, size * 0.37, size * 0.145, size * 0.145, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // Viewer's right (+X -> u ~ 0.55..0.72) orange + black calico patch
    ctx.beginPath();
    ctx.ellipse(size * 0.65, size * 0.38, size * 0.135, size * 0.135, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = spec.calicoBlackColor || '#262426';
    ctx.shadowColor = spec.calicoBlackColor || '#262426';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(size * 0.69, size * 0.34, size * 0.085, size * 0.095, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.68, size * 0.52, size * 0.055, size * 0.045, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (spec.pattern === 'persian_cream') {
    // Soft pale champagne forehead shading + pure bright white muzzle cheeks
    drawStripe(ctx, size, [[0.47, 0.38], [0.46, 0.28]], 14, spec.stripeColor, 14);
    drawStripe(ctx, size, [[0.53, 0.38], [0.54, 0.28]], 14, spec.stripeColor, 14);
    const cheekLight = ctx.createRadialGradient(
      size * 0.5,
      size * 0.62,
      20,
      size * 0.5,
      size * 0.62,
      size * 0.25,
    );
    cheekLight.addColorStop(0, spec.blazeColor);
    cheekLight.addColorStop(0.65, spec.blazeColor);
    cheekLight.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cheekLight;
    ctx.fillRect(size * 0.2, size * 0.4, size * 0.6, size * 0.48);
  }

  paintFurStrands(ctx, size, spec.furStrandColors, 5200, 9, 22, 0.22);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createBodyTexture(spec: KittenTextureSpec): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size);

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, spec.baseColor);
  grad.addColorStop(0.5, spec.baseLightColor);
  grad.addColorStop(1, spec.baseDarkColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (spec.pattern === 'tabby' || spec.pattern === 'bicolor_tabby') {
    for (let i = 0; i < 4; i++) {
      const y = size * (0.28 + i * 0.14);
      drawStripe(ctx, size, [[0.04, y / size], [0.20, (y + 26) / size], [0.34, (y + 8) / size]], 22, spec.stripeColor, 12);
      drawStripe(ctx, size, [[0.96, y / size], [0.80, (y + 26) / size], [0.66, (y + 8) / size]], 22, spec.stripeColor, 12);
    }

    // Chest bib
    const chestGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.46,
      20,
      size * 0.5,
      size * 0.53,
      spec.pattern === 'bicolor_tabby' ? size * 0.26 : size * 0.22,
    );
    chestGrad.addColorStop(0, spec.blazeColor);
    chestGrad.addColorStop(0.65, spec.blazeColor);
    chestGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = chestGrad;
    ctx.fillRect(size * 0.2, size * 0.12, size * 0.6, size * 0.78);
  } else if (spec.pattern === 'calico_bobtail') {
    // Snow white body with orange & black calico saddle on back/left/right hips (away from u=0.5 front)
    ctx.save();
    ctx.fillStyle = spec.pointColor;
    ctx.shadowColor = spec.pointColor;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(size * 0.18, size * 0.56, size * 0.15, size * 0.22, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(size * 0.84, size * 0.58, size * 0.12, size * 0.18, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = spec.calicoBlackColor || '#262426';
    ctx.shadowColor = spec.calicoBlackColor || '#262426';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(size * 0.14, size * 0.64, size * 0.10, size * 0.14, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  paintFurStrands(ctx, size, spec.furStrandColors, 5400, 10, 24, 0.22);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createLimbTexture(spec: KittenTextureSpec): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  if (spec.pattern === 'siamese_point') {
    // Creamy upper shoulder grading down into deep chocolate-brown paws!
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, spec.baseLightColor);
    grad.addColorStop(0.28, '#B89B82');
    grad.addColorStop(0.62, spec.pointColor);
    grad.addColorStop(1, '#3D271C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else if (spec.pattern === 'solid_mitten') {
    // Solid blue-grey legs down to crisp white mitten toes at bottom
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, spec.baseColor);
    grad.addColorStop(0.84, spec.baseDarkColor);
    grad.addColorStop(0.92, spec.blazeColor);
    grad.addColorStop(1, spec.blazeColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else if (spec.pattern === 'calico_bobtail') {
    // White legs with a small cute orange calico wrist spot
    ctx.fillStyle = spec.baseColor;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = spec.pointColor;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.52, size * 0.35, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Tabby or Persian gradient into white/cream paw tips
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, spec.baseColor);
    grad.addColorStop(0.62, spec.baseLightColor);
    grad.addColorStop(0.78, spec.blazeColor);
    grad.addColorStop(1, spec.blazeColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    if (spec.pattern === 'tabby' || spec.pattern === 'bicolor_tabby') {
      ctx.save();
      ctx.fillStyle = spec.stripeColor;
      ctx.shadowColor = spec.stripeColor;
      ctx.shadowBlur = 8;
      [0.18, 0.36, 0.52].forEach((frac) => {
        ctx.fillRect(0, size * frac, size, size * 0.065);
      });
      ctx.restore();
    }
  }

  paintFurStrands(ctx, size, spec.furStrandColors, 1600, 6, 14, 0.2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createTailTexture(spec: KittenTextureSpec): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  if (spec.pattern === 'siamese_point') {
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, '#82634F');
    grad.addColorStop(0.35, spec.pointColor);
    grad.addColorStop(1, '#3D271C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else if (spec.pattern === 'calico_bobtail') {
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, spec.calicoBlackColor || '#262426');
    grad.addColorStop(0.45, spec.pointColor);
    grad.addColorStop(1, '#E6924A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = spec.baseColor;
    ctx.fillRect(0, 0, size, size);

    if (spec.pattern === 'tabby' || spec.pattern === 'bicolor_tabby') {
      ctx.save();
      ctx.fillStyle = spec.stripeColor;
      ctx.shadowColor = spec.stripeColor;
      ctx.shadowBlur = 8;
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(size * (0.08 + i * 0.16), 0, size * 0.065, size);
      }
      ctx.restore();
    }
  }

  paintFurStrands(ctx, size, spec.furStrandColors, 1600, 6, 14, 0.22);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createEyeTexture(spec: KittenTextureSpec): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = spec.eyeOuterRim;
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const irisR = size * 0.44;

  const irisGrad = ctx.createRadialGradient(cx, cy + 16, size * 0.14, cx, cy, irisR);
  irisGrad.addColorStop(0, spec.eyeIrisInner);
  irisGrad.addColorStop(0.55, spec.eyeIrisMid);
  irisGrad.addColorStop(0.84, spec.eyeIrisOuter);
  irisGrad.addColorStop(0.95, spec.eyeOuterRim);
  irisGrad.addColorStop(1, '#111111');

  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.16)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * size * 0.24, Math.sin(angle) * size * 0.24);
    ctx.lineTo(Math.cos(angle) * size * 0.42, Math.sin(angle) * size * 0.42);
    ctx.stroke();
  }
  ctx.restore();

  // Large cute round cartoon pupil
  ctx.fillStyle = '#080709';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.27, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glossy primary catchlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.ellipse(
    cx - size * 0.11,
    cy - size * 0.12,
    size * 0.075,
    size * 0.062,
    -0.35,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Secondary lower catchlight
  ctx.fillStyle = 'rgba(255, 250, 245, 0.72)';
  ctx.beginPath();
  ctx.arc(cx + size * 0.12, cy + size * 0.13, size * 0.026, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createSharedFurBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  paintFurStrands(
    ctx,
    size,
    ['#A8A8A8', '#5E5E5E', '#969696', '#6E6E6E'],
    4800,
    7,
    16,
    0.45,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}
