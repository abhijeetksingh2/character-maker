import { buildKittenRig, BuiltKittenRig, KittenCharacterSpec } from './buildKittenRig';

export const BRITISH_SHORTHAIR_SPEC: KittenCharacterSpec = {
  id: 'british-shorthair',
  textures: {
    pattern: 'solid_mitten',
    baseColor: '#6D7F97',
    baseLightColor: '#7C8EA6',
    baseDarkColor: '#5B6C82',
    stripeColor: 'rgba(85, 98, 118, 0.25)',
    blazeColor: '#F6F8FB',
    pointColor: '#6D7F97',
    eyeOuterRim: '#2E1605',
    eyeIrisOuter: '#E07A22',
    eyeIrisMid: '#C05A12',
    eyeIrisInner: '#7D3508',
    furStrandColors: ['#95A6BC', '#58687E', '#A8B7CB', '#4C5B70'],
  },
  sheenColor: '#D6E0EC',
  muzzleColor: '#73859D',
  chestColor: '#6F8199',
  pawColor: '#F5F7FA',
  thighColor: '#697B92',
  earLeftColor: '#687990',
  earRightColor: '#687990',
  innerEarColor: '#CCA7AF',
  eyelidColor: '#6F8199',
  cheekTuftColor: '#6F8199',
  noseColor: '#48525F',
  freckleColor: '#3B4450',
  smileMode: 'open_tongue',
  tailStyle: 'curled_long',
  cheekWidthScale: 1.22,
  earScale: 0.90,
};

export function createBritishShorthairModel(): BuiltKittenRig {
  return buildKittenRig(BRITISH_SHORTHAIR_SPEC);
}
