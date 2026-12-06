import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const ORANGE_TABBY_SPEC: KittenCharacterSpec = {
  id: 'orange-tabby',
  textures: {
    pattern: 'tabby',
    baseColor: '#D97B31',
    baseLightColor: '#E58C43',
    baseDarkColor: '#CE6E28',
    stripeColor: 'rgba(164, 72, 22, 0.78)',
    blazeColor: '#FAF2E6',
    pointColor: '#D97B31',
    eyeOuterRim: '#231208',
    eyeIrisOuter: '#C47D34',
    eyeIrisMid: '#8E4B1B',
    eyeIrisInner: '#5A2C0F',
    furStrandColors: ['#F5B67A', '#C86724', '#F8DEC1', '#B65319'],
  },
  sheenColor: '#FFE6CB',
  muzzleColor: '#FBF4EA',
  chestColor: '#FAF2E6',
  pawColor: '#FBF6EE',
  thighColor: '#DF7E34',
  earLeftColor: '#DF7E34',
  earRightColor: '#DF7E34',
  innerEarColor: '#F2B2AB',
  eyelidColor: '#DF7E34',
  cheekTuftColor: '#DF7E34',
  noseColor: '#EC8E8D',
  freckleColor: '#9C5A34',
  smileMode: 'open_tongue',
  tailStyle: 'curled_long',
};

export function createOrangeTabbyModel(): BuiltKittenRig {
  return buildKittenRig(ORANGE_TABBY_SPEC);
}
