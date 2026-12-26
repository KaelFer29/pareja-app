import { ownerPerson, ownerSwatch, type CouplePeople } from './couple-people';
import type { TapePattern } from './tape-pattern';

export type Tape = { color: string; pattern: TapePattern };

export function personTape(people: CouplePeople, ownerId: string | null): Tape {
  const owner = ownerPerson(people, ownerId);
  const color = ownerSwatch(people, ownerId).strong;
  if (!owner) return { color, pattern: 'plain' };
  return { color, pattern: owner === people.me ? 'stripes' : 'dots' };
}
