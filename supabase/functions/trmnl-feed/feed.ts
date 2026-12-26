import { daysBetween, toLocal, type LocalMoment } from './clock.ts';
import { type EventRow, type ImportantDateRow, type UpcomingDate, upcomingDates } from './dates.ts';
import {
  getPetStats,
  isPetAction,
  MOOD_LABELS,
  PET_MOODS,
  PET_STAGES,
  petBirthdays,
  type PetAction,
  type PetMood,
  type PetRow,
  type PetStage,
} from './pet.ts';
import { PET_SEASONS, petSeason, type PetSeason } from './season.ts';

const NEXT_DATES_LIMIT = 3;
export const UNKNOWN_ACTOR = 'Alguien';

export type Member = {
  userId: string;
  name: string;
};

export type FeedInput = {
  now: Date;
  artBaseUrl: string;
  startedOn: string | null;
  members: Member[];
  pet: PetRow | null;
  dates: ImportantDateRow[];
  events: EventRow[];
};

export type LastCare = {
  actor: string;
  action: PetAction;
  at: string;
  days_ago: number;
};

export type FeedPet = {
  name: string;
  stage: PetStage;
  stage_label: string;
  level: number;
  mood: PetMood;
  mood_label: string;
  fullness: number;
  happiness: number;
  streak: number;
  cared_today: boolean;
  image_url: string;
  last_care: LastCare | null;
};

export type Feed = {
  generated_at: string;
  couple: {
    names: string | null;
    started_on: string | null;
    days_together: number | null;
  };
  pet: FeedPet | null;
  next_dates: UpcomingDate[];
};

function artName(stage: PetStage, mood: PetMood, season: PetSeason | null) {
  return `${season ? `${season}-` : ''}${stage}-${mood}.png`;
}

export const ART_FILES = new Set(
  [null, ...PET_SEASONS].flatMap((season) =>
    PET_STAGES.flatMap((stage) => PET_MOODS.map((mood) => artName(stage, mood, season))),
  ),
);

function lastCareOf(pet: PetRow, members: Member[], local: LocalMoment): LastCare | null {
  if (!pet.last_actor || !isPetAction(pet.last_action)) return null;
  const caredAt = toLocal(new Date(pet.updated_at));
  const actor = members.find((member) => member.userId === pet.last_actor)?.name;
  return {
    actor: actor || UNKNOWN_ACTOR,
    action: pet.last_action,
    at: caredAt.iso,
    days_ago: daysBetween(caredAt.day, local.day),
  };
}

function feedPet(input: FeedInput, pet: PetRow, local: LocalMoment): FeedPet {
  const stats = getPetStats(pet, input.now, local);
  return {
    name: pet.name,
    stage: stats.stage,
    stage_label: stats.stageLabel,
    level: stats.level,
    mood: stats.mood,
    mood_label: MOOD_LABELS[stats.mood],
    fullness: stats.fullness,
    happiness: stats.happiness,
    streak: stats.streak,
    cared_today: stats.caredToday,
    image_url: `${input.artBaseUrl}/${artName(stats.stage, stats.mood, petSeason(local.day))}`,
    last_care: lastCareOf(pet, input.members, local),
  };
}

export function buildFeed(input: FeedInput): Feed {
  const local = toLocal(input.now);
  const names = input.members.map((member) => member.name).filter(Boolean);

  return {
    generated_at: local.iso,
    couple: {
      names: names.length > 0 ? names.join(' y ') : null,
      started_on: input.startedOn,
      days_together: input.startedOn ? daysBetween(input.startedOn, local.day) : null,
    },
    pet: input.pet ? feedPet(input, input.pet, local) : null,
    next_dates: upcomingDates(
      input.events,
      [...input.dates, ...petBirthdays(input.pet)],
      local,
      NEXT_DATES_LIMIT,
    ),
  };
}
