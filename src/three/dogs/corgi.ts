import { buildDogRig, BuiltDogRig } from './buildDogRig';

export function createCorgiModel(): BuiltDogRig {
  return buildDogRig({
    id: 'corgi',
    sheenColor: '#FFE4C7',
    muzzleColor: '#F5EFE6',
    chinColor: '#F5EFE6',
    chestColor: '#F5EFE6',
    pawColor: '#F5EFE6',
    thighColor: '#DF9B53',
    earColor: '#DF9B53',
    innerEarColor: '#DFA294',
    eyelidColor: '#DF9B53',
    noseColor: '#362620',
    bandanaColor: '#BD4353',
    bandanaPawColor: '#982E3C',
    smileMode: 'open_tongue',
    earStyle: 'corgi_upright',
    tailStyle: 'bobtail',
    headWidthScale: 1.12,
    headHeightScale: 0.96,
    torsoWidthScale: 1.04,
    legHeightScale: 0.86,
    textures: {
      pattern: 'corgi',
      baseColor: '#DF9B53',
      lightColor: '#ECAF6B',
      darkColor: '#BE7938',
      blazeColor: '#F5EFE6',
      accentColor: '#DFA294',
      bandanaColor: '#BD4353',
      eyeIrisColor: '#4B2A1B',
      strandColors: ['#F2BE82', '#C57F3D', '#F7F1E9'],
    },
  });
}
