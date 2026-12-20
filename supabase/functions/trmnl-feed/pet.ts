import { addDays, type LocalMoment, toLocal } from './clock.ts';
import type { ImportantDateRow } from './dates.ts';

export type PetMood = 'happy' | 'calm' | 'hungry' | 'lonely' | 'sleepy';

export type PetStage = 'baby' | 'puppy' | 'adult';

export type PetAction = 'feed' | 'pet' | 'play';

export type PetRow = {
  name: string;
  fullness: number;
  happiness: number;
  xp: number;
  streak: number;
  last_care_on: string | null;
  created_at: string;
  updated_at: string;
  last_actor: string | null;
  last_action: string | null;
};

export const PET_STAGES: PetStage[] = ['baby', 'puppy', 'adult'];

export const PET_MOODS: PetMood[] = ['happy', 'calm', 'hungry', 'lonely', 'sleepy'];

const FULLNESS_PER_HOUR = 4;
const HAPPINESS_PER_HOUR = 3;
const XP_PER_LEVEL = 100;

const STAGES: { stage: PetStage; fromLevel: number; label: string }[] = [
  { stage: 'baby', fromLevel: 1, label: 'Perrita recién nacida' },
  { stage: 'puppy', fromLevel: 4, label: 'Cachorrita' },
  { stage: 'adult', fromLevel: 8, label: 'Perrita adulta' },
];

export const MOOD_LABELS: Record<PetMood, string> = {
  happy: 'Feliz',
  calm: 'Tranquila',
  hungry: 'Con hambre',
  lonely: 'Los extraña',
  sleepy: 'Durmiendo',
};

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function stageFor(level: number) {
  return STAGES.reduce((current, item) => (level >= item.fromLevel ? item : current), STAGES[0]);
}

function moodFor(fullness: number, happiness: number, hour: number): PetMood {
  if (fullness < 25) return 'hungry';
  if (happiness < 25) return 'lonely';
  if (hour >= 23 || hour < 7) return 'sleepy';
  if (fullness >= 70 && happiness >= 70) return 'happy';
  return 'calm';
}

export function petBirthdays(pet: PetRow | null): ImportantDateRow[] {
  if (!pet) return [];
  return [
    {
      title: `Cumpleaños de ${pet.name}`,
      date: toLocal(new Date(pet.created_at)).day,
      repeats_yearly: true,
    },
  ];
}

export function isPetAction(value: string | null): value is PetAction {
  return value === 'feed' || value === 'pet' || value === 'play';
}

export function getPetStats(pet: PetRow, now: Date, local: LocalMoment) {
  const hours = Math.max(0, (now.getTime() - new Date(pet.updated_at).getTime()) / 3_600_000);
  const fullness = clamp(pet.fullness - hours * FULLNESS_PER_HOUR);
  const happiness = clamp(pet.happiness - hours * HAPPINESS_PER_HOUR);
  const level = Math.floor(pet.xp / XP_PER_LEVEL) + 1;
  const stage = stageFor(level);
  const caredToday = pet.last_care_on === local.day;
  const streakAlive = caredToday || pet.last_care_on === addDays(local.day, -1);

  return {
    fullness: Math.round(fullness),
    happiness: Math.round(happiness),
    level,
    stage: stage.stage,
    stageLabel: stage.label,
    mood: moodFor(fullness, happiness, local.hour),
    streak: streakAlive ? pet.streak : 0,
    caredToday,
  };
}
