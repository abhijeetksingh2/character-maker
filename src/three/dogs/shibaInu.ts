import { buildDogRig, BuiltDogRig } from './buildDogRig';

export function createShibaInuModel(): BuiltDogRig {
  return buildDogRig({
    id: 'shiba-inu',
    sheenColor: '#FFE1C4',
    muzzleColor: '#F4ECE2',
    chinColor: '#F4ECE2',
    chestColor: '#F4ECE2',
    pawColor: '#F4ECE2',
    thighColor: '#DF6F29',
    earColor: '#DF6F29',
    innerEarColor: '#E5BCA7',
    eyelidColor: '#DF6F29',
    noseColor: '#3D2820',
    bandanaColor: '#8AA27D',
    bandanaPawColor: '#6A825D',
    bandanaKnotSide: true,
    smileMode: 'closed_smile',
    earStyle: 'shiba_pointed',
    tailStyle: 'curled_shiba',
    headWidthScale: 1.12,
    headHeightScale: 0.95,
    torsoWidthScale: 1.02,
    legHeightScale: 0.95,
    browDotsColor: '#F4ECE2',
    textures: {
      pattern: 'shiba',
      baseColor: '#DF6F29',
      lightColor: '#EC833D',
      darkColor: '#BA5319',
      blazeColor: '#F4ECE2',
      accentColor: '#F4ECE2',
      bandanaColor: '#8AA27D',
      eyeIrisColor: '#3B2318',
      strandColors: ['#F29855', '#BD561B', '#F6EFE6'],
    },
  });
}
