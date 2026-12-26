import { petSeason } from './pet-season';

test.each([
  ['2026-12-01T02:59:00Z', null],
  ['2026-12-01T03:00:00Z', 'christmas'],
  ['2026-12-25T02:59:00Z', 'christmas'],
  ['2026-12-25T03:00:00Z', 'new-year'],
  ['2027-01-01T02:59:00Z', 'new-year'],
  ['2027-01-01T03:00:00Z', null],
  ['2027-12-24T15:00:00Z', 'christmas'],
  ['2027-12-31T15:00:00Z', 'new-year'],
])('at %s the season in Chile is %s', (moment, season) => {
  expect(petSeason(new Date(moment))).toBe(season);
});
