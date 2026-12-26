import type { ImageRequireSource } from 'react-native';

import type { PetMood, PetStage } from '@/shared/utils/pet';
import { petSeason, type PetSeason } from '@/shared/utils/pet-season';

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

const NEW_YEAR_PET_ART: PetArt = {
  baby: {
    happy: require('../../../assets/pet/new-year/baby-happy.webp'),
    calm: require('../../../assets/pet/new-year/baby-calm.webp'),
    hungry: require('../../../assets/pet/new-year/baby-hungry.webp'),
    lonely: require('../../../assets/pet/new-year/baby-lonely.webp'),
    sleepy: require('../../../assets/pet/new-year/baby-sleepy.webp'),
  },
  puppy: {
    happy: require('../../../assets/pet/new-year/puppy-happy.webp'),
    calm: require('../../../assets/pet/new-year/puppy-calm.webp'),
    hungry: require('../../../assets/pet/new-year/puppy-hungry.webp'),
    lonely: require('../../../assets/pet/new-year/puppy-lonely.webp'),
    sleepy: require('../../../assets/pet/new-year/puppy-sleepy.webp'),
  },
  adult: {
    happy: require('../../../assets/pet/new-year/adult-happy.webp'),
    calm: require('../../../assets/pet/new-year/adult-calm.webp'),
    hungry: require('../../../assets/pet/new-year/adult-hungry.webp'),
    lonely: require('../../../assets/pet/new-year/adult-lonely.webp'),
    sleepy: require('../../../assets/pet/new-year/adult-sleepy.webp'),
  },
};

const SEASONAL_PET_ART: Record<PetSeason, PetArt> = {
  christmas: CHRISTMAS_PET_ART,
  'new-year': NEW_YEAR_PET_ART,
};

export const CHRISTMAS_AWAKE_SET: ImageRequireSource = require('../../../assets/pet/christmas/scene-awake.webp');

export const CHRISTMAS_AWAKE_SET_ASPECT = 1024 / 613;

export const CHRISTMAS_ASLEEP_SCENE: Record<PetStage, ImageRequireSource> = {
  baby: require('../../../assets/pet/christmas/scene-asleep-baby.webp'),
  puppy: require('../../../assets/pet/christmas/scene-asleep-puppy.webp'),
  adult: require('../../../assets/pet/christmas/scene-asleep-adult.webp'),
};

export const CHRISTMAS_ASLEEP_SCENE_ASPECT = 1024 / 742;

const TODO_ART: Record<PetStage, Record<'pending' | 'done', ImageRequireSource>> = {
  baby: {
    pending: require('../../../assets/pet/baby-todo.webp'),
    done: require('../../../assets/pet/baby-todo-done.webp'),
  },
  puppy: {
    pending: require('../../../assets/pet/puppy-todo.webp'),
    done: require('../../../assets/pet/puppy-todo-done.webp'),
  },
  adult: {
    pending: require('../../../assets/pet/adult-todo.webp'),
    done: require('../../../assets/pet/adult-todo-done.webp'),
  },
};

export function petTodoArt(stage: PetStage, hasPending: boolean) {
  return TODO_ART[stage][hasPending ? 'pending' : 'done'];
}

export function petArt(stage: PetStage, mood: PetMood, now = new Date()) {
  const season = petSeason(now);
  const art = season ? SEASONAL_PET_ART[season] : PET_ART;
  return art[stage][mood];
}

export const PET_SCALE: Record<PetStage, number> = {
  baby: 0.82,
  puppy: 0.92,
  adult: 1,
};
