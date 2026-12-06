import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createSkyBlueFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'sky-blue-floofie',
    sheenColor: '#4884B5',
    textures: {
      furBase: '#1C476B',
      furHighlight: '#2E6694',
      furShadow: '#102C45',
      furDeepShadow: '#081929',
      cheekColor: '#D96A7C',
      cheekStyle: 'smooth',
      browColor: '#0B2033',
      browProminence: 'subtle',
    },
  });
}
