import { personColors, type PersonColor } from '@/shared/theme';

export type ColoredMember = {
  userId: string;
  joinedAt: string;
  color: string | null | undefined;
};

export const PERSON_COLORS = Object.keys(personColors) as PersonColor[];

const DEFAULT_ORDER: PersonColor[] = ['brown', 'pink'];

export function isPersonColor(value: unknown): value is PersonColor {
  return typeof value === 'string' && value in personColors;
}

function fallbackColor(index: number, taken: Set<PersonColor>) {
  const preferred = DEFAULT_ORDER[index];
  if (preferred && !taken.has(preferred)) return preferred;
  return PERSON_COLORS.find((color) => !taken.has(color)) ?? PERSON_COLORS[0];
}

export function resolvePersonColors<T extends ColoredMember>(members: T[]) {
  const sorted = [...members].sort((a, b) => a.joinedAt.localeCompare(b.joinedAt));
  const taken = new Set(sorted.map((member) => member.color).filter(isPersonColor));

  return sorted.map((member, index) => {
    if (isPersonColor(member.color)) return { ...member, resolvedColor: member.color };
    const color = fallbackColor(index, taken);
    taken.add(color);
    return { ...member, resolvedColor: color };
  });
}
