import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createTealBlueFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'teal-blue-floofie',
    sheenColor: '#2B8DA6',
    textures: {
      furBase: '#0E4959',
      furHighlight: '#1A687D',
      furShadow: '#072E3A',
      furDeepShadow: '#031A21',
      cheekColor: '#CC5C6E',
      cheekStyle: 'fuzzy',
      browColor: '#05222B',
      browProminence: 'subtle',
    },
  });
}
