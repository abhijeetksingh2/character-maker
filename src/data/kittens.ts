import britishShorthairImg from '../../design/British_Shorthair_Kitten__No_BG_.png';
import creamPeachImg from '../../design/Cream___Peach_Kitten__No_BG_.png';
import greyWhiteImg from '../../design/Grey___White_Kitten__No_BG_.png';
import japaneseBobtailImg from '../../design/Japanese_Bobtail_Kitten__No_BG_.png';
import orangeTabbyImg from '../../design/Orange_Tabby_Kitten__No_BG_.png';
import persianImg from '../../design/Persian_Kitten__No_BG_.png';
import siameseImg from '../../design/Siamese_Kitten__No_BG_.png';

export type CoatCategory = 'Short Coat' | 'Long & Plush';
export type EnergyProfile = 'Calm' | 'Balanced' | 'Playful';

export interface KittenProfile {
  id: string;
  name: string;
  breed: string;
  ageWeeks: number;
  weightGrams: number;
  coatCategory: CoatCategory;
  coatDescription: string;
  eyeColor: string;
  energyProfile: EnergyProfile;
  origin: string;
  tagline: string;
  biography: string;
  image: string;
  studioTint: string;
  pedestalAccent: string;
  traits: {
    affection: number;
    playfulness: number;
    groomingNeed: number;
    adaptability: number;
    vocalness: number;
  };
  favoriteToy: string;
  favoriteSnack: string;
  careTip: string;
  idealHome: {
    space: 'apartment' | 'house' | 'any';
    activity: 'quiet' | 'moderate' | 'lively';
    grooming: 'low' | 'medium' | 'high';
    vibe: 'lap' | 'curious' | 'social';
  };
  adoptionFee: number;
}

export const KITTENS: KittenProfile[] = [
  {
    id: 'british-shorthair',
    name: 'Bluebell',
    breed: 'British Shorthair',
    ageWeeks: 11,
    weightGrams: 1180,
    coatCategory: 'Short Coat',
    coatDescription: 'Dense slate-blue plush with crisp white mittens',
    eyeColor: 'Warm Copper Amber',
    energyProfile: 'Calm',
    origin: 'United Kingdom',
    tagline: 'Plush velvet cheeks and unhurried afternoon naps.',
    biography:
      'Bluebell is a round-cheeked charmer who prefers sitting politely beside your keyboard rather than walking across it. She greets visitors with a soft chirp and settles quickly into quiet reading routines.',
    image: britishShorthairImg,
    studioTint: '#EEF2F6',
    pedestalAccent: '#CBD5E1',
    traits: {
      affection: 86,
      playfulness: 58,
      groomingNeed: 35,
      adaptability: 94,
      vocalness: 32,
    },
    favoriteToy: 'Wool felt mouse',
    favoriteSnack: 'Freeze-dried salmon cube',
    careTip:
      'Brush twice weekly with a wide-toothed rubber comb to keep her dense double undercoat airy and tangle-free.',
    idealHome: {
      space: 'apartment',
      activity: 'quiet',
      grooming: 'low',
      vibe: 'lap',
    },
    adoptionFee: 240,
  },
  {
    id: 'cream-peach',
    name: 'Mochi',
    breed: 'Cream & Peach Tabby',
    ageWeeks: 9,
    weightGrams: 940,
    coatCategory: 'Short Coat',
    coatDescription: 'Warm apricot swirls over buttercream plush',
    eyeColor: 'Hazel Honey',
    energyProfile: 'Balanced',
    origin: 'Domestic Shorthair',
    tagline: 'Sunny disposition with gentle curiosity for every room.',
    biography:
      'Mochi wakes up every morning eager to inspect sunbeams on the rug. Playful when a wand toy appears yet deeply affectionate after lunch, she fits naturally into first-time cat households.',
    image: creamPeachImg,
    studioTint: '#F6F1EA',
    pedestalAccent: '#E7D7C4',
    traits: {
      affection: 92,
      playfulness: 76,
      groomingNeed: 25,
      adaptability: 91,
      vocalness: 54,
    },
    favoriteToy: 'Silk ribbon wand',
    favoriteSnack: 'Steamed chicken flakes',
    careTip:
      'Offer short 10-minute chase sessions before dinner to support healthy muscle tone and restful evening sleep.',
    idealHome: {
      space: 'any',
      activity: 'moderate',
      grooming: 'low',
      vibe: 'lap',
    },
    adoptionFee: 185,
  },
  {
    id: 'grey-white',
    name: 'Pebble',
    breed: 'Grey & White Tabby',
    ageWeeks: 10,
    weightGrams: 1020,
    coatCategory: 'Short Coat',
    coatDescription: 'Silver mackerel stripes with snow-white bib and paws',
    eyeColor: 'Midnight Onyx',
    energyProfile: 'Balanced',
    origin: 'Domestic Shorthair',
    tagline: 'Bright-eyed observer who loves window perches and company.',
    biography:
      'Pebble has expressive silver brow markings and an irresistibly neat white bib. He watches birds from low window cushions and trots into the hallway whenever guests arrive.',
    image: greyWhiteImg,
    studioTint: '#F0F2F5',
    pedestalAccent: '#D4DBE3',
    traits: {
      affection: 84,
      playfulness: 79,
      groomingNeed: 28,
      adaptability: 89,
      vocalness: 48,
    },
    favoriteToy: 'Crinkle linen ball',
    favoriteSnack: 'Tuna puree',
    careTip:
      'Place a sturdy perch near a natural window; Pebble thrives on quiet visual enrichment during work hours.',
    idealHome: {
      space: 'apartment',
      activity: 'moderate',
      grooming: 'low',
      vibe: 'curious',
    },
    adoptionFee: 185,
  },
  {
    id: 'japanese-bobtail',
    name: 'Kiko',
    breed: 'Japanese Bobtail',
    ageWeeks: 10,
    weightGrams: 980,
    coatCategory: 'Short Coat',
    coatDescription: 'Mi-ke calico pattern with signature pom-pom bobtail',
    eyeColor: 'Golden Topaz',
    energyProfile: 'Playful',
    origin: 'Japan',
    tagline: 'Clever calico explorer known for fetching and cheerful trills.',
    biography:
      'Kiko carries her calico luck wherever she hops. Highly intelligent and agile, she learns puzzle feeders in minutes and loves carrying soft pom-pom balls back to your slippers.',
    image: japaneseBobtailImg,
    studioTint: '#F5F2EE',
    pedestalAccent: '#E2D9CE',
    traits: {
      affection: 88,
      playfulness: 95,
      groomingNeed: 22,
      adaptability: 92,
      vocalness: 78,
    },
    favoriteToy: 'Puzzle treat track',
    favoriteSnack: 'Bonito flakes',
    careTip:
      'Rotate interactive puzzle toys weekly—Kiko solves mechanical latches rapidly and enjoys learning gentle fetch cues.',
    idealHome: {
      space: 'house',
      activity: 'lively',
      grooming: 'low',
      vibe: 'curious',
    },
    adoptionFee: 260,
  },
  {
    id: 'orange-tabby',
    name: 'Marmalade',
    breed: 'Orange Tabby',
    ageWeeks: 9,
    weightGrams: 1010,
    coatCategory: 'Short Coat',
    coatDescription: 'Warm marmalade stripes with four dipped-cream paws',
    eyeColor: 'Chestnut Amber',
    energyProfile: 'Playful',
    origin: 'Domestic Shorthair',
    tagline: 'Boundless good cheer wrapped in ginger stripes.',
    biography:
      'Marmalade treats every cardboard box as a grand expedition. Cheerful, fearless, and social, he bonds quickly with families and greets the morning kettle with exuberant purrs.',
    image: orangeTabbyImg,
    studioTint: '#F7F1EB',
    pedestalAccent: '#E8D5C1',
    traits: {
      affection: 95,
      playfulness: 91,
      groomingNeed: 24,
      adaptability: 93,
      vocalness: 68,
    },
    favoriteToy: 'Feather spinner wand',
    favoriteSnack: 'Roasted turkey bite',
    careTip:
      'Provide a tall sisal climbing post so Marmalade can stretch his shoulders and survey the room safely.',
    idealHome: {
      space: 'any',
      activity: 'lively',
      grooming: 'low',
      vibe: 'social',
    },
    adoptionFee: 190,
  },
  {
    id: 'persian',
    name: 'Cloud',
    breed: 'Persian',
    ageWeeks: 12,
    weightGrams: 1150,
    coatCategory: 'Long & Plush',
    coatDescription: 'Ivory and champagne longhair ruff with emerald gaze',
    eyeColor: 'Vivid Emerald Green',
    energyProfile: 'Calm',
    origin: 'Persia / Iran',
    tagline: 'Serene, snowy cloud of fluff built for quiet sanctuaries.',
    biography:
      'Cloud radiates calm poise. She adores gentle cheek-brushing sessions on a linen cushion, prefers predictable quiet rooms, and rewards patience with deep, resonant purrs.',
    image: persianImg,
    studioTint: '#F2F4F3',
    pedestalAccent: '#D6DFDA',
    traits: {
      affection: 89,
      playfulness: 42,
      groomingNeed: 92,
      adaptability: 78,
      vocalness: 26,
    },
    favoriteToy: 'Soft cashmere pom-pom',
    favoriteSnack: 'Whitefish mousse',
    careTip:
      'Daily 5-minute combing around the neck ruff and behind the ears keeps Cloud’s silky coat completely mat-free.',
    idealHome: {
      space: 'apartment',
      activity: 'quiet',
      grooming: 'high',
      vibe: 'lap',
    },
    adoptionFee: 290,
  },
  {
    id: 'siamese',
    name: 'Biscuit',
    breed: 'Siamese',
    ageWeeks: 11,
    weightGrams: 1040,
    coatCategory: 'Short Coat',
    coatDescription: 'Velvet cream coat with warm chocolate seal points',
    eyeColor: 'Sapphire Blue',
    energyProfile: 'Balanced',
    origin: 'Thailand',
    tagline: 'Expressive blue-eyed companion who converses back.',
    biography:
      'Biscuit is deeply people-oriented and loves following conversations from room to room. His plush seal-point ears perk up at every spoken word, making him an attentive studio companion.',
    image: siameseImg,
    studioTint: '#F1EFEA',
    pedestalAccent: '#DDD4C8',
    traits: {
      affection: 97,
      playfulness: 82,
      groomingNeed: 20,
      adaptability: 84,
      vocalness: 94,
    },
    favoriteToy: 'Suede string teaser',
    favoriteSnack: 'Poached cod morsel',
    careTip:
      'Siamese kittens flourish with interactive companionship—talk back to Biscuit and keep cozy heated beds near your desk.',
    idealHome: {
      space: 'any',
      activity: 'moderate',
      grooming: 'medium',
      vibe: 'social',
    },
    adoptionFee: 250,
  },
];
