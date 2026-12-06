import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const PERSIAN_SPEC: KittenCharacterSpec = {
  id: 'persian',
  textures: {
    pattern: 'persian_cream',
    baseColor: '#F4EDE1',
    baseLightColor: '#FAF6EF',
    baseDarkColor: '#E8DBC7',
    stripeColor: 'rgba(214, 182, 146, 0.52)',
    blazeColor: '#FCF9F4',
    pointColor: '#EFE3D1',
    eyeOuterRim: '#092E18',
    eyeIrisOuter: '#35BF6C',
    eyeIrisMid: '#158443',
    eyeIrisInner: '#0A4B25',
    furStrandColors: ['#FFFFFF', '#EFE3D1', '#E2CEB4', '#FAF7F2'],
  },
  sheenColor: '#FFFFFF',
  muzzleColor: '#FAF7F1',
  chestColor: '#FAF7F1',
  pawColor: '#FAF7F1',
  thighColor: '#F3ECE0',
  earLeftColor: '#F2E8D9',
  earRightColor: '#F2E8D9',
  innerEarColor: '#F3B7BC',
  eyelidColor: '#F4ECE0',
  cheekTuftColor: '#FAF7F1',
  noseColor: '#EE929A',
  freckleColor: '#CCB7A6',
  smileMode: 'closed_smile',
  tailStyle: 'fluffy_plume',
  cheekWidthScale: 1.20,
  earScale: 0.78,
  fluffRuffScale: 1.22,
};

export function createPersianModel(): BuiltKittenRig {
  return buildKittenRig(PERSIAN_SPEC);
}
