import { FloofieCharacterId } from '../registry';
import { BuiltFloofieRig } from './buildFloofieRig';
import { createBrightYellowFloofieModel } from './brightYellowFloofie';
import { createCoralRedFloofieModel } from './coralRedFloofie';
import { createEmeraldGreenFloofieModel } from './emeraldGreenFloofie';
import { createOrangeFloofieModel } from './orangeFloofie';
import { createPinkFloofieModel } from './pinkFloofie';
import { createRoyalPurpleFloofieModel } from './royalPurpleFloofie';
import { createSkyBlueFloofieModel } from './skyBlueFloofie';
import { createTealBlueFloofieModel } from './tealBlueFloofie';

export const FLOOFIE_MODEL_BUILDERS: Record<
  FloofieCharacterId,
  () => BuiltFloofieRig
> = {
  'pink-floofie': createPinkFloofieModel,
  'teal-blue-floofie': createTealBlueFloofieModel,
  'orange-floofie': createOrangeFloofieModel,
  'emerald-green-floofie': createEmeraldGreenFloofieModel,
  'royal-purple-floofie': createRoyalPurpleFloofieModel,
  'bright-yellow-floofie': createBrightYellowFloofieModel,
  'coral-red-floofie': createCoralRedFloofieModel,
  'sky-blue-floofie': createSkyBlueFloofieModel,
};
