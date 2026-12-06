import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const SIAMESE_SPEC: KittenCharacterSpec = {
  id: 'siamese',
  textures: {
    pattern: 'siamese_point',
    baseColor: '#E8DAC6',
    baseLightColor: '#F2E7D6',
    baseDarkColor: '#D5C2A9',
    stripeColor: 'rgba(90, 60, 44, 0.35)',
    blazeColor: '#F2E7D6',
    pointColor: '#5B3D2E',
    eyeOuterRim: '#092B4A',
    eyeIrisOuter: '#5BC2FA',
    eyeIrisMid: '#1C8AE2',
    eyeIrisInner: '#0C529C',
    furStrandColors: ['#F5EBDD', '#C5AF95', '#684736', '#4A3024'],
  },
  sheenColor: '#F6ECE0',
  muzzleColor: '#5B3D2E',
  chestColor: '#EFE3D2',
  pawColor: '#462D21',
  thighColor: '#DFCEB7',
  earLeftColor: '#513527',
  earRightColor: '#513527',
  innerEarColor: '#B58980',
  eyelidColor: '#5E4031',
  cheekTuftColor: '#E9DBC7',
  noseColor: '#432A1E',
  freckleColor: '#341E14',
  smileMode: 'closed_smile',
  tailStyle: 'curled_long',
};

export function createSiameseModel(): BuiltKittenRig {
  return buildKittenRig(SIAMESE_SPEC);
}
