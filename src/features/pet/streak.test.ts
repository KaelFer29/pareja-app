import { reachesOuting, streakHint, streakState } from './streak';

test.each([
  [0, false, 'none', 'Cuídenla hoy para empezar una racha.'],
  [1, false, 'risk', 'Cuídenla hoy para no perder la racha de 1 día.'],
  [5, true, 'active', 'En 2 días propone una salida.'],
  [6, true, 'active', 'Mañana propone una salida si siguen la racha.'],
  [7, true, 'active', '¡Cumplieron 7 días de racha!'],
  [8, true, 'active', 'En 6 días propone una salida.'],
])('a streak of %s cared today %s is %s', (streak, caredToday, state, hint) => {
  expect(streakState({ streak, caredToday })).toBe(state);
  expect(streakHint({ streak, caredToday })).toBe(hint);
});

test('every seventh day in a row reaches an outing', () => {
  expect([0, 1, 7, 8, 14].map(reachesOuting)).toEqual([false, false, true, false, true]);
});
