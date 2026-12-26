export type PetSeason = 'christmas' | 'new-year';

const SEASONS: { season: PetSeason; from: string; to: string }[] = [
  { season: 'christmas', from: '12-01', to: '12-24' },
  { season: 'new-year', from: '12-25', to: '12-31' },
];

export const PET_SEASONS = SEASONS.map(({ season }) => season);

export function petSeason(day: string): PetSeason | null {
  const monthDay = day.slice('YYYY-'.length);
  return SEASONS.find(({ from, to }) => from <= monthDay && monthDay <= to)?.season ?? null;
}
