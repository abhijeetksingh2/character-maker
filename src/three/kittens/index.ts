import { KittenCharacterId } from '../registry';
import { BuiltKittenRig } from './buildKittenRig';
import { createBritishShorthairModel } from './britishShorthair';
import { createCreamPeachModel } from './creamPeach';
import { createGreyWhiteModel } from './greyWhite';
import { createJapaneseBobtailModel } from './japaneseBobtail';
import { createOrangeTabbyModel } from './orangeTabby';
import { createPersianModel } from './persian';
import { createSiameseModel } from './siamese';

export const KITTEN_MODEL_BUILDERS: Record<KittenCharacterId, () => BuiltKittenRig> = {
  'orange-tabby': createOrangeTabbyModel,
  'grey-white': createGreyWhiteModel,
  'cream-peach': createCreamPeachModel,
  'british-shorthair': createBritishShorthairModel,
  siamese: createSiameseModel,
  'japanese-bobtail': createJapaneseBobtailModel,
  persian: createPersianModel,
};
