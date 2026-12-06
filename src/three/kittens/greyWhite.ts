import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const GREY_WHITE_SPEC: KittenCharacterSpec = {
  id: 'grey-white',
  textures: {
    pattern: 'bicolor_tabby',
    baseColor: '#8B919B',
    baseLightColor: '#9FA5AF',
    baseDarkColor: '#757B85',
    stripeColor: 'rgba(78, 84, 94, 0.76)',
    blazeColor: '#FFFFFF',
    pointColor: '#8B919B',
    eyeOuterRim: '#111419',
    eyeIrisOuter: '#4F5764',
    eyeIrisMid: '#2D323B',
    eyeIrisInner: '#181B21',
    furStrandColors: ['#D0D5DC', '#6C737E', '#FFFFFF', '#5A606B'],
  },
  sheenColor: '#EEF2F6',
  muzzleColor: '#FFFFFF',
  chestColor: '#FFFFFF',
  pawColor: '#FFFFFF',
  thighColor: '#8B919B',
  earLeftColor: '#868C96',
  earRightColor: '#868C96',
  innerEarColor: '#F2AEB4',
  eyelidColor: '#8E949E',
  cheekTuftColor: '#EEF1F4',
  noseColor: '#F1939A',
  freckleColor: '#9DA4B0',
  smileMode: 'open_tongue',
  tailStyle: 'curled_long',
};

export function createGreyWhiteModel(): BuiltKittenRig {
  return buildKittenRig(GREY_WHITE_SPEC);
}
