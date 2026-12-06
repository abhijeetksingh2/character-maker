import { DogCharacterId } from '../registry';
import { BuiltDogRig } from './buildDogRig';

/**
 * Lazy-loading registry for all 7 independent dog 3D model builders.
 * Each breed module is dynamically imported only when selected.
 */
export async function buildLazyDogModel(
  characterId: DogCharacterId,
): Promise<BuiltDogRig> {
  switch (characterId) {
    case 'pomeranian': {
      const mod = await import('./pomeranian');
      return mod.createPomeranianModel();
    }
    case 'corgi': {
      const mod = await import('./corgi');
      return mod.createCorgiModel();
    }
    case 'cavalier': {
      const mod = await import('./cavalier');
      return mod.createCavalierModel();
    }
    case 'shiba-inu': {
      const mod = await import('./shibaInu');
      return mod.createShibaInuModel();
    }
    case 'shih-tzu': {
      const mod = await import('./shihTzu');
      return mod.createShihTzuModel();
    }
    case 'dachshund': {
      const mod = await import('./dachshund');
      return mod.createDachshundModel();
    }
    case 'french-bulldog': {
      const mod = await import('./frenchBulldog');
      return mod.createFrenchBulldogModel();
    }
  }
}
