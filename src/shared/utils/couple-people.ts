import { colors, personColors, type PersonColor, type Swatch } from '@/shared/theme';
import { mixSwatches } from '@/shared/utils/color-mix';
import { resolvePersonColors } from '@/shared/utils/person-color';

export type OwnerFilter = 'all' | 'mine' | 'partner' | 'shared';

type CouplePerson = {
  id: string;
  name: string;
  color: PersonColor;
  swatch: Swatch;
};

export type CouplePeople = {
  me: CouplePerson | null;
  partner: CouplePerson | null;
  shared: Swatch;
};

export type PeopleMember = {
  user_id: string;
  joined_at: string;
  profile: { display_name: string | null; color: string | null } | null;
};

export const MY_FALLBACK_NAME = 'Tú';
export const PARTNER_FALLBACK_NAME = 'Tu pareja';
export const UNKNOWN_PERSON = 'Alguien';

const SOLO_SHARED: Swatch = { strong: colors.primary, soft: colors.primarySoft };

export function buildCouplePeople(
  members: PeopleMember[],
  partnerId: string | null | undefined,
): CouplePeople {
  const colored = resolvePersonColors(
    members.map((member) => ({
      userId: member.user_id,
      joinedAt: member.joined_at,
      color: member.profile?.color,
      displayName: member.profile?.display_name,
    })),
  );
  const people = colored.map(({ userId, displayName, resolvedColor }) => {
    const fallback = userId === partnerId ? PARTNER_FALLBACK_NAME : MY_FALLBACK_NAME;
    return {
      id: userId,
      name: displayName?.trim() || fallback,
      color: resolvedColor,
      swatch: personColors[resolvedColor],
    };
  });
  const me = people.find((person) => person.id !== partnerId) ?? null;
  const partner = people.find((person) => person.id === partnerId) ?? null;

  return {
    me,
    partner,
    shared: me && partner ? mixSwatches(me.swatch, partner.swatch) : SOLO_SHARED,
  };
}

export function ownerPerson(people: CouplePeople, ownerId: string | null): CouplePerson | null {
  if (!ownerId) return null;
  if (ownerId === people.me?.id) return people.me;
  if (ownerId === people.partner?.id) return people.partner;
  return null;
}

export function ownerSwatch(people: CouplePeople, ownerId: string | null): Swatch {
  return ownerPerson(people, ownerId)?.swatch ?? people.shared;
}

export function matchesOwnerFilter(
  filter: OwnerFilter,
  people: CouplePeople,
  ownerId: string | null | undefined,
) {
  if (filter === 'all') return true;
  if (filter === 'shared') return !ownerId;
  if (filter === 'mine') return !!ownerId && ownerId === people.me?.id;
  return !!ownerId && ownerId === people.partner?.id;
}
