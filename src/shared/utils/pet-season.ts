import { toChileDay } from './date';

export type PetSeason = 'christmas' | 'new-year';

const SEASONS: { season: PetSeason; from: string; to: string }[] = [
  { season: 'christmas', from: '12-01', to: '12-24' },
  { season: 'new-year', from: '12-25', to: '12-31' },
];

export function petSeason(now = new Date()): PetSeason | null {
  const monthDay = toChileDay(now.toISOString()).slice('YYYY-'.length);
  return SEASONS.find(({ from, to }) => from <= monthDay && monthDay <= to)?.season ?? null;
}
