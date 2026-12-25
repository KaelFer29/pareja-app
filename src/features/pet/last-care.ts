import { ownerPerson, UNKNOWN_PERSON, type CouplePeople } from '@/shared/utils/couple-people';
import { formatRelative } from '@/shared/utils/date';

import type { Pet, PetAction } from './types';

const ACTION_PAST: Record<PetAction, { mine: string; theirs: string }> = {
  feed: { mine: 'Le diste de comer a', theirs: 'le dio de comer a' },
  pet: { mine: 'Le hiciste mimos a', theirs: 'le hizo mimos a' },
  play: { mine: 'Jugaste con', theirs: 'jugó con' },
};

function isPetAction(value: string | null): value is PetAction {
  return value !== null && Object.hasOwn(ACTION_PAST, value);
}

export function describeLastCare(pet: Pet, people: CouplePeople, now: Date) {
  if (!pet.last_actor || !isPetAction(pet.last_action)) return null;
  const { mine, theirs } = ACTION_PAST[pet.last_action];
  const who =
    pet.last_actor === people.me?.id
      ? mine
      : `${ownerPerson(people, pet.last_actor)?.name ?? UNKNOWN_PERSON} ${theirs}`;
  return `${who} ${pet.name} ${formatRelative(pet.updated_at, now)}.`;
}
