import { buildDogRig, BuiltDogRig } from './buildDogRig';

export function createCavalierModel(): BuiltDogRig {
  return buildDogRig({
    id: 'cavalier',
    sheenColor: '#FBE8D9',
    muzzleColor: '#F4ECE4',
    chinColor: '#F4ECE4',
    chestColor: '#F4ECE4',
    pawColor: '#F4ECE4',
    thighColor: '#B86A36',
    earColor: '#B86A36',
    innerEarColor: '#D6A18E',
    eyelidColor: '#B86A36',
    noseColor: '#4A3027',
    bandanaColor: '#977BC7',
    bandanaPawColor: '#775BA8',
    smileMode: 'closed_smile',
    earStyle: 'wavy_floppy',
    tailStyle: 'feathered_wag',
    headWidthScale: 1.05,
    headHeightScale: 0.97,
    torsoWidthScale: 0.98,
    legHeightScale: 0.96,
    pawFeathering: true,
    textures: {
      pattern: 'cavalier',
      baseColor: '#B86A36',
      lightColor: '#CE7D45',
      darkColor: '#944F23',
      blazeColor: '#F4ECE4',
      accentColor: '#B86A36',
      bandanaColor: '#977BC7',
      eyeIrisColor: '#3B2318',
      strandColors: ['#D98E57', '#924D22', '#F5EFE8'],
    },
  });
}
