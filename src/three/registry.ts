import britishShorthairImg from '../../design/British_Shorthair_Kitten__No_BG_.png';
import creamPeachImg from '../../design/Cream___Peach_Kitten__No_BG_.png';
import greyWhiteImg from '../../design/Grey___White_Kitten__No_BG_.png';
import japaneseBobtailImg from '../../design/Japanese_Bobtail_Kitten__No_BG_.png';
import orangeTabbyImg from '../../design/Orange_Tabby_Kitten__No_BG_.png';
import persianImg from '../../design/Persian_Kitten__No_BG_.png';
import siameseImg from '../../design/Siamese_Kitten__No_BG_.png';

export type CharacterCategory = 'kittens' | 'floofies' | 'dogs';

export type KittenAnimationName =
  | 'Idle'
  | 'Walk'
  | 'Run'
  | 'Sit'
  | 'Jump'
  | 'Playful'
  | 'Sleep';

export type FloofieAnimationName =
  | 'Idle'
  | 'Bouncing'
  | 'Rolling'
  | 'Jumping'
  | 'Happy'
  | 'Sad'
  | 'Sleeping'
  | 'Surprised';

export type DogAnimationName =
  | 'Idle'
  | 'Walk'
  | 'Run'
  | 'Sit'
  | 'Jump'
  | 'Happy'
  | 'Sleep'
  | 'Bark'
  | 'Play';

export type AnimationName =
  | KittenAnimationName
  | FloofieAnimationName
  | DogAnimationName;

export type KittenCharacterId =
  | 'orange-tabby'
  | 'grey-white'
  | 'cream-peach'
  | 'british-shorthair'
  | 'siamese'
  | 'japanese-bobtail'
  | 'persian';

export type FloofieCharacterId =
  | 'pink-floofie'
  | 'teal-blue-floofie'
  | 'orange-floofie'
  | 'emerald-green-floofie'
  | 'royal-purple-floofie'
  | 'bright-yellow-floofie'
  | 'coral-red-floofie'
  | 'sky-blue-floofie';

export type DogCharacterId =
  | 'pomeranian'
  | 'corgi'
  | 'cavalier'
  | 'shiba-inu'
  | 'shih-tzu'
  | 'dachshund'
  | 'french-bulldog';

export type CharacterId =
  | KittenCharacterId
  | FloofieCharacterId
  | DogCharacterId;

export const KITTEN_ANIMATION_LIST: {
  id: KittenAnimationName;
  label: string;
  description: string;
}[] = [
  { id: 'Idle', label: 'Idle', description: 'Breathing, gentle blinking & tail sway' },
  { id: 'Walk', label: 'Walk', description: 'Four-legged diagonal stride' },
  { id: 'Run', label: 'Run', description: 'Coordinated bounding gallop' },
  { id: 'Sit', label: 'Sit', description: 'Cozy seated posture with head look' },
  { id: 'Jump', label: 'Jump', description: 'Springy leap & cushioned landing' },
  { id: 'Playful', label: 'Playful', description: 'Head tilts, curiosity & paw batting' },
  { id: 'Sleep', label: 'Sleep', description: 'Eyes closed, relaxed slow breathing' },
];

export const FLOOFIE_ANIMATION_LIST: {
  id: FloofieAnimationName;
  label: string;
  description: string;
}[] = [
  { id: 'Idle', label: 'Idle', description: 'Gentle wobble, breathing & blinking' },
  { id: 'Bouncing', label: 'Bouncing', description: 'Smooth squash-and-stretch bounce' },
  { id: 'Rolling', label: 'Rolling', description: 'Natural spherical rolling path' },
  { id: 'Jumping', label: 'Jumping', description: 'Cute leap with soft landing' },
  { id: 'Happy', label: 'Happy', description: 'Excited hops, blinks & cheerful brows' },
  { id: 'Sad', label: 'Sad', description: 'Droopy eyes, sad brows & gentle wobble' },
  { id: 'Sleeping', label: 'Sleeping', description: 'Closed eyes & slow calm breathing' },
  { id: 'Surprised', label: 'Surprised', description: 'Wide eyes, quick pop & gasp' },
];

export const DOG_ANIMATION_LIST: {
  id: DogAnimationName;
  label: string;
  description: string;
}[] = [
  { id: 'Idle', label: 'Idle', description: 'Breathing, blinking, ear twitch & tail wag' },
  { id: 'Walk', label: 'Walk', description: 'Natural four-legged diagonal walk' },
  { id: 'Run', label: 'Run', description: 'Smooth bounding run & body bounce' },
  { id: 'Sit', label: 'Sit', description: 'Smooth sit with relaxed head & tail wag' },
  { id: 'Jump', label: 'Jump', description: 'Cartoon leap & cushioned landing' },
  { id: 'Happy', label: 'Happy', description: 'Excited tail wag & playful bounce' },
  { id: 'Sleep', label: 'Sleep', description: 'Closed eyes, slow breathing & relaxed pose' },
  { id: 'Bark', label: 'Bark', description: 'Mouth opening/closing & lively head bark' },
  { id: 'Play', label: 'Play', description: 'Head tilting & cheerful paw batting' },
];

export interface CharacterEntry {
  id: CharacterId;
  category: CharacterCategory;
  order: number;
  name: string;
  referenceImage: string;
  status: 'ready';
  stageColor: string;
  notes: string;
}

export const KITTEN_CHARACTERS: CharacterEntry[] = [
  {
    id: 'orange-tabby',
    category: 'kittens',
    order: 1,
    name: 'Orange Tabby Kitten',
    referenceImage: orangeTabbyImg,
    status: 'ready',
    stageColor: '#F5EFE8',
    notes:
      'Warm ginger tabby coat, forehead M-stripes, cream muzzle & chest bib, four white paws, chestnut-amber eyes.',
  },
  {
    id: 'grey-white',
    category: 'kittens',
    order: 2,
    name: 'Grey & White Kitten',
    referenceImage: greyWhiteImg,
    status: 'ready',
    stageColor: '#EEF1F5',
    notes:
      'Silver-grey tabby coat with inverted-V white facial blaze, snowy chest & paws, pink nose, dark glossy eyes.',
  },
  {
    id: 'cream-peach',
    category: 'kittens',
    order: 3,
    name: 'Cream & Peach Kitten',
    referenceImage: creamPeachImg,
    status: 'ready',
    stageColor: '#F5EFE7',
    notes:
      'Soft buttercream & peach tabby swirls, cream chest & paws, coral-pink nose, warm honey-hazel eyes.',
  },
  {
    id: 'british-shorthair',
    category: 'kittens',
    order: 4,
    name: 'British Shorthair Kitten',
    referenceImage: britishShorthairImg,
    status: 'ready',
    stageColor: '#EDF1F6',
    notes:
      'Dense slate-blue plush coat, extra-round chubby cheeks, white mitten paw tips, charcoal nose, vivid copper-amber eyes.',
  },
  {
    id: 'siamese',
    category: 'kittens',
    order: 5,
    name: 'Siamese Kitten',
    referenceImage: siameseImg,
    status: 'ready',
    stageColor: '#F2EFEA',
    notes:
      'Warm ivory-cream body with rich chocolate seal-point mask, ears, paws & tail, sweet closed smile, bright sapphire-blue eyes.',
  },
  {
    id: 'japanese-bobtail',
    category: 'kittens',
    order: 6,
    name: 'Japanese Bobtail Kitten',
    referenceImage: japaneseBobtailImg,
    status: 'ready',
    stageColor: '#F3EFEA',
    notes:
      'Crisp snow-white mi-ke calico coat with asymmetric orange & black patches, signature pom-pom bobtail, golden-amber eyes.',
  },
  {
    id: 'persian',
    category: 'kittens',
    order: 7,
    name: 'Persian Kitten',
    referenceImage: persianImg,
    status: 'ready',
    stageColor: '#EFF2F0',
    notes:
      'Extra-fluffy ivory & champagne longhair coat with plush cheek and chest ruff, small rounded ears, vivid emerald-green eyes.',
  },
];

export const FLOOFIE_CHARACTERS: CharacterEntry[] = [
  {
    id: 'pink-floofie',
    category: 'floofies',
    order: 1,
    name: 'Pink Floofie',
    referenceImage: '/assets/aistudio/screen_c70649b8.png',
    status: 'ready',
    stageColor: '#F7EFF1',
    notes:
      'Deep dark berry-rose fluffy pom-pom ball, smooth rose round cheeks, glossy watery dark eyes, tiny w-smile.',
  },
  {
    id: 'teal-blue-floofie',
    category: 'floofies',
    order: 2,
    name: 'Teal Blue Floofie',
    referenceImage: '/assets/aistudio/screen_54e7ced4.png',
    status: 'ready',
    stageColor: '#EDF4F6',
    notes:
      'Deep dark abyssal teal fluffy sphere, soft furred coral-pink cheeks, glossy expressive dark eyes, innocent expression.',
  },
  {
    id: 'orange-floofie',
    category: 'floofies',
    order: 3,
    name: 'Orange Floofie',
    referenceImage: '/assets/aistudio/screen_a1f10e22.png',
    status: 'ready',
    stageColor: '#F8F1EA',
    notes:
      'Deep dark burnt-amber dense fur ball, furry dark brow tufts, plush rosy cheeks, big glossy eyes.',
  },
  {
    id: 'emerald-green-floofie',
    category: 'floofies',
    order: 4,
    name: 'Emerald Green Floofie',
    referenceImage: '/assets/aistudio/screen_c14c6521.png',
    status: 'ready',
    stageColor: '#EEF4F1',
    notes:
      'Deep dark pine-emerald fluffy pom-pom, fuzzy coral-pink cheeks, watery dark eyes, sweet tiny w-mouth.',
  },
  {
    id: 'royal-purple-floofie',
    category: 'floofies',
    order: 5,
    name: 'Royal Purple Floofie',
    referenceImage: '/assets/aistudio/screen_53417e90.png',
    status: 'ready',
    stageColor: '#F2EFF7',
    notes:
      'Deep dark midnight violet-purple dense fur ball, dark curved eyebrows, fuzzy pink cheeks, glossy dark eyes.',
  },
  {
    id: 'bright-yellow-floofie',
    category: 'floofies',
    order: 6,
    name: 'Bright Yellow Floofie',
    referenceImage: '/assets/aistudio/screen_6e53aa6a.png',
    status: 'ready',
    stageColor: '#F8F4E9',
    notes:
      'Deep dark ochre-gold fluffy pom-pom, dark bronze curved eyebrows, rosy plush cheeks, big pleading eyes.',
  },
  {
    id: 'coral-red-floofie',
    category: 'floofies',
    order: 7,
    name: 'Coral Red Floofie',
    referenceImage: '/assets/aistudio/screen_1c5b23f9.png',
    status: 'ready',
    stageColor: '#F8EEEC',
    notes:
      'Deep dark crimson-garnet dense fur ball, thin dark curved eyebrows, soft furred rosy cheeks, glossy dark eyes.',
  },
  {
    id: 'sky-blue-floofie',
    category: 'floofies',
    order: 8,
    name: 'Sky Blue Floofie',
    referenceImage: '/assets/aistudio/screen_693b94e4.png',
    status: 'ready',
    stageColor: '#EEF4F8',
    notes:
      'Deep dark midnight-cobalt fluffy ball, smooth matte-pink round cheeks, watery dark eyes, gentle tiny w-smile.',
  },
];

export const DOG_CHARACTERS: CharacterEntry[] = [
  {
    id: 'pomeranian',
    category: 'dogs',
    order: 1,
    name: 'Pomeranian',
    referenceImage: '/assets/aistudio/screen_d987e70b.png',
    status: 'ready',
    stageColor: '#F6EFE8',
    notes:
      'Ultra-fluffy warm orange spitz coat with sculpted cheek & chest ruff tufts, cream muzzle & brow spots, happy open smile, periwinkle-blue paw bandana.',
  },
  {
    id: 'corgi',
    category: 'dogs',
    order: 2,
    name: 'Corgi',
    referenceImage: '/assets/aistudio/screen_fe070f14.png',
    status: 'ready',
    stageColor: '#F5EFE9',
    notes:
      'Golden-tan & white Pembroke coat, broad upright Corgi ears, joyful open smile with pink tongue, white chest & paws, crimson-red paw bandana.',
  },
  {
    id: 'cavalier',
    category: 'dogs',
    order: 3,
    name: 'Cavalier King Charles Spaniel',
    referenceImage: '/assets/aistudio/screen_5d20ff9b.png',
    status: 'ready',
    stageColor: '#F2EEF6',
    notes:
      'Blenheim chestnut & pearl-white coat, long wavy feathered spaniel ears, white forehead blaze & feathered legs, lavender-purple paw bandana.',
  },
  {
    id: 'shiba-inu',
    category: 'dogs',
    order: 4,
    name: 'Shiba Inu',
    referenceImage: '/assets/aistudio/screen_116b7f37.png',
    status: 'ready',
    stageColor: '#F1F3EE',
    notes:
      'Warm red-orange & urajiro cream coat, cream brow dots & cheeks, upright pointed ears, signature curled sickle tail, sage-green knotted paw bandana.',
  },
  {
    id: 'shih-tzu',
    category: 'dogs',
    order: 5,
    name: 'Shih Tzu',
    referenceImage: '/assets/aistudio/screen_a7ce74ba.png',
    status: 'ready',
    stageColor: '#F5EEF0',
    notes:
      'Silky biscuit-tan & cream longhaired coat, topknot ponytail with pink band, fluffy mustache & feathered drop ears, pastel-pink paw bandana.',
  },
  {
    id: 'dachshund',
    category: 'dogs',
    order: 6,
    name: 'Dachshund',
    referenceImage: '/assets/aistudio/screen_12515091.png',
    status: 'ready',
    stageColor: '#EEF1F6',
    notes:
      'Smooth satin mahogany-chocolate coat, sculpted elongated snout, large soft drooping hound ears, low-slung body, navy-blue paw bandana.',
  },
  {
    id: 'french-bulldog',
    category: 'dogs',
    order: 7,
    name: 'French Bulldog',
    referenceImage: '/assets/aistudio/screen_2a3bd4ea.png',
    status: 'ready',
    stageColor: '#F5F1E8',
    notes:
      'Smooth fawn coat, broad dark charcoal wrinkled muzzle with pink lower-lip peek, tall rounded bat ears, stocky stance, mustard-gold paw bandana.',
  },
];

export const ALL_CHARACTERS: CharacterEntry[] = [
  ...KITTEN_CHARACTERS,
  ...FLOOFIE_CHARACTERS,
  ...DOG_CHARACTERS,
];

