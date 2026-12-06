import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createOrangeFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'orange-floofie',
    sheenColor: '#D66E28',
    textures: {
      furBase: '#8F3806',
      furHighlight: '#B84E10',
      furShadow: '#612202',
      furDeepShadow: '#3B1200',
      cheekColor: '#D96D80',
      cheekStyle: 'smooth',
      browColor: '#4A1802',
      browProminence: 'prominent',
    },
  });
}
