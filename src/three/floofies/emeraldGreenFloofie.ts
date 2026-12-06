import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createEmeraldGreenFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'emerald-green-floofie',
    sheenColor: '#368C6B',
    textures: {
      furBase: '#124A34',
      furHighlight: '#216B4E',
      furShadow: '#092E1F',
      furDeepShadow: '#041A11',
      cheekColor: '#CC5E6F',
      cheekStyle: 'fuzzy',
      browColor: '#072217',
      browProminence: 'subtle',
    },
  });
}
