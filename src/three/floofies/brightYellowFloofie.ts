import { buildFloofieRig, BuiltFloofieRig } from './buildFloofieRig';

export function createBrightYellowFloofieModel(): BuiltFloofieRig {
  return buildFloofieRig({
    id: 'bright-yellow-floofie',
    sheenColor: '#CF9C32',
    textures: {
      furBase: '#8C620F',
      furHighlight: '#B3811C',
      furShadow: '#5E4006',
      furDeepShadow: '#382502',
      cheekColor: '#D46175',
      cheekStyle: 'smooth',
      browColor: '#473004',
      browProminence: 'prominent',
    },
  });
}
