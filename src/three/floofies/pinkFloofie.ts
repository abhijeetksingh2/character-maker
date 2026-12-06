import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createPinkFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'pink-floofie',
    sheenColor: '#C25B7C',
    textures: {
      furBase: '#7D2944',
      furHighlight: '#9E3E5C',
      furShadow: '#54162A',
      furDeepShadow: '#330A18',
      cheekColor: '#D65C74',
      cheekStyle: 'smooth',
      browColor: '#451122',
      browProminence: 'subtle',
    },
  });
}
