import type { Ref } from 'react';
import { Pressable } from 'react-native';

import type { PetStats } from '@/shared/utils/pet';

import type { Pet } from '../types';
import { useCare } from '../use-care';
import { OutingProposal } from './outing-proposal';
import type { PetAvatarHandle } from './pet-avatar';
import { PetBadges } from './pet-badges';
import { PetScene } from './pet-scene';

type PetHeroProps = {
  pet: Pet;
  stats: PetStats;
  now: Date;
  size: number;
  avatar: Ref<PetAvatarHandle>;
  onCare: () => void;
};

export function PetHero({ pet, stats, now, size, avatar, onCare }: PetHeroProps) {
  const { act } = useCare(pet.name, onCare);

  return (
    <>
      <PetBadges stats={stats} />
      <OutingProposal coupleId={pet.couple_id} petName={pet.name} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hacerle mimos a ${pet.name}`}
        onPress={() => act('pet')}
      >
        <PetScene ref={avatar} mood={stats.mood} stage={stats.stage} size={size} now={now} />
      </Pressable>
    </>
  );
}
