import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createRoyalPurpleFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'royal-purple-floofie',
    sheenColor: '#5B3B96',
    textures: {
      furBase: '#27154A',
      furHighlight: '#3E2470',
      furShadow: '#160A2E',
      furDeepShadow: '#0B041A',
      cheekColor: '#C95D70',
      cheekStyle: 'fuzzy',
      browColor: '#120726',
      browProminence: 'prominent',
    },
  });
}
