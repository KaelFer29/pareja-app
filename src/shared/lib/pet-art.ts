import type { ImageRequireSource } from 'react-native';

import { isChristmasSeason, type PetMood, type PetStage } from '@/shared/utils/pet';

type PetArt = Record<PetStage, Record<PetMood, ImageRequireSource>>;

const PET_ART: PetArt = {
  baby: {
    happy: require('../../../assets/pet/baby-happy.webp'),
    calm: require('../../../assets/pet/baby-calm.webp'),
    hungry: require('../../../assets/pet/baby-hungry.webp'),
    lonely: require('../../../assets/pet/baby-lonely.webp'),
    sleepy: require('../../../assets/pet/baby-sleepy.webp'),
  },
  puppy: {
    happy: require('../../../assets/pet/puppy-happy.webp'),
    calm: require('../../../assets/pet/puppy-calm.webp'),
    hungry: require('../../../assets/pet/puppy-hungry.webp'),
    lonely: require('../../../assets/pet/puppy-lonely.webp'),
    sleepy: require('../../../assets/pet/puppy-sleepy.webp'),
  },
  adult: {
    happy: require('../../../assets/pet/adult-happy.webp'),
    calm: require('../../../assets/pet/adult-calm.webp'),
    hungry: require('../../../assets/pet/adult-hungry.webp'),
    lonely: require('../../../assets/pet/adult-lonely.webp'),
    sleepy: require('../../../assets/pet/adult-sleepy.webp'),
  },
};

const CHRISTMAS_PET_ART: PetArt = {
  baby: {
    happy: require('../../../assets/pet/christmas/baby-happy.webp'),
    calm: require('../../../assets/pet/christmas/baby-calm.webp'),
    hungry: require('../../../assets/pet/christmas/baby-hungry.webp'),
    lonely: require('../../../assets/pet/christmas/baby-lonely.webp'),
    sleepy: require('../../../assets/pet/christmas/baby-sleepy.webp'),
  },
  puppy: {
    happy: require('../../../assets/pet/christmas/puppy-happy.webp'),
    calm: require('../../../assets/pet/christmas/puppy-calm.webp'),
    hungry: require('../../../assets/pet/christmas/puppy-hungry.webp'),
    lonely: require('../../../assets/pet/christmas/puppy-lonely.webp'),
    sleepy: require('../../../assets/pet/christmas/puppy-sleepy.webp'),
  },
  adult: {
    happy: require('../../../assets/pet/christmas/adult-happy.webp'),
    calm: require('../../../assets/pet/christmas/adult-calm.webp'),
    hungry: require('../../../assets/pet/christmas/adult-hungry.webp'),
    lonely: require('../../../assets/pet/christmas/adult-lonely.webp'),
    sleepy: require('../../../assets/pet/christmas/adult-sleepy.webp'),
  },
};

export const CHRISTMAS_HOUSE: ImageRequireSource = require('../../../assets/pet/christmas/house-outside.webp');

export const CHRISTMAS_HOUSE_ASPECT = 407 / 368;

export function petArt(stage: PetStage, mood: PetMood, now = new Date()) {
  const art = isChristmasSeason(now) ? CHRISTMAS_PET_ART : PET_ART;
  return art[stage][mood];
}

export const PET_SCALE: Record<PetStage, number> = {
  baby: 0.82,
  puppy: 0.92,
  adult: 1,
};
