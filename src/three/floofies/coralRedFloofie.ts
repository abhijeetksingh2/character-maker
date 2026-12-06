import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createCoralRedFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'coral-red-floofie',
    sheenColor: '#CF4840',
    textures: {
      furBase: '#8A1C16',
      furHighlight: '#B32E27',
      furShadow: '#590E0A',
      furDeepShadow: '#360503',
      cheekColor: '#D66D77',
      cheekStyle: 'fuzzy',
      browColor: '#3D0906',
      browProminence: 'prominent',
    },
  });
}
