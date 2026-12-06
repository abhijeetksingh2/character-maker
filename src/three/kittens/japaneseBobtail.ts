import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const JAPANESE_BOBTAIL_SPEC: KittenCharacterSpec = {
  id: 'japanese-bobtail',
  textures: {
    pattern: 'calico_bobtail',
    baseColor: '#FAF8F4',
    baseLightColor: '#FFFFFF',
    baseDarkColor: '#EFECE6',
    stripeColor: 'rgba(216, 123, 50, 0.5)',
    blazeColor: '#FFFFFF',
    pointColor: '#DA7E36',
    calicoBlackColor: '#272527',
    eyeOuterRim: '#2B1B05',
    eyeIrisOuter: '#E5AB2B',
    eyeIrisMid: '#C98417',
    eyeIrisInner: '#7D4D0A',
    furStrandColors: ['#FFFFFF', '#E8DDD0', '#DF853E', '#3A3638'],
  },
  sheenColor: '#FFFFFF',
  muzzleColor: '#FAF8F4',
  chestColor: '#FAF8F4',
  pawColor: '#FAF8F4',
  thighColor: '#FAF8F4',
  earLeftColor: '#D87B32',
  earRightColor: '#292729',
  innerEarColor: '#F2B5B8',
  eyelidColor: '#F7F4EE',
  cheekTuftColor: '#FAF8F4',
  noseColor: '#F1969E',
  freckleColor: '#C4ABA0',
  smileMode: 'closed_smile',
  tailStyle: 'pom_bobtail',
};

export function createJapaneseBobtailModel(): BuiltKittenRig {
  return buildKittenRig(JAPANESE_BOBTAIL_SPEC);
}
