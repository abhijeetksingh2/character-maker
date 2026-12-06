import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const CREAM_PEACH_SPEC: KittenCharacterSpec = {
  id: 'cream-peach',
  textures: {
    pattern: 'tabby',
    baseColor: '#EFC9A2',
    baseLightColor: '#F5D8BA',
    baseDarkColor: '#E3B488',
    stripeColor: 'rgba(208, 134, 82, 0.70)',
    blazeColor: '#FDF8F1',
    pointColor: '#EFC9A2',
    eyeOuterRim: '#281F15',
    eyeIrisOuter: '#C6A368',
    eyeIrisMid: '#85693F',
    eyeIrisInner: '#4F3C22',
    furStrandColors: ['#FFF4E6', '#DC9F6C', '#F7DEC3', '#CE8E59'],
  },
  sheenColor: '#FFF3E4',
  muzzleColor: '#FDF8F1',
  chestColor: '#FCF5EC',
  pawColor: '#FDF9F2',
  thighColor: '#EFC9A2',
  earLeftColor: '#ECC299',
  earRightColor: '#ECC299',
  innerEarColor: '#F4B9B7',
  eyelidColor: '#ECC299',
  cheekTuftColor: '#F2CFB0',
  noseColor: '#F19698',
  freckleColor: '#B58464',
  smileMode: 'open_tongue',
  tailStyle: 'curled_long',
};

export function createCreamPeachModel(): BuiltKittenRig {
  return buildKittenRig(CREAM_PEACH_SPEC);
}
