import PetScreen from '@/app/(app)/pet';

import { petRow } from '../support/database';
import { arrangeDatabase } from '../support/fake-supabase';
import { press } from '../support/interactions';
import { recordMotion } from '../support/motion';
import { renderScreen } from '../support/render-screen';

const SCENE = 'Hacerle mimos a Mili';

let motion: ReturnType<typeof recordMotion>;

beforeEach(() => {
  motion = recordMotion();
});

afterEach(() => motion.stopRecording());

async function openPetAt(moment: string, changes: Parameters<typeof petRow>[0] = {}) {
  jest.setSystemTime(new Date(moment));
  arrangeDatabase((database) => {
    database.pets = [petRow({ updated_at: new Date(moment).toISOString(), ...changes })];
  });
  return renderScreen(PetScreen);
}

describe('while nobody touches the pet', () => {
  test.each([
    ['happy', '2026-08-20T15:00:00-04:00', {}],
    ['calm', '2026-08-20T15:00:00-04:00', { fullness: 60 }],
    ['hungry', '2026-08-20T15:00:00-04:00', { fullness: 20 }],
    ['lonely', '2026-08-20T15:00:00-04:00', { happiness: 20 }],
    ['asleep', '2026-07-10T05:00:00-04:00', {}],
    ['awake at Christmas', '2026-12-24T18:30:00-03:00', {}],
    ['asleep at Christmas', '2026-12-24T23:40:00-03:00', {}],
  ])('moves when it is %s', async (_mood, moment, changes) => {
    const view = await openPetAt(moment, changes);
    expect(motion.takeStarted()).toMatchSnapshot('motion');
    expect(view.outline(SCENE)).toMatchSnapshot('farthest point');
  });
});

describe('when someone cuddles the pet', () => {
  test.each([
    ['awake', '2026-08-20T15:00:00-04:00'],
    ['asleep', '2026-07-10T05:00:00-04:00'],
    ['asleep at Christmas', '2026-12-24T23:40:00-03:00'],
  ])('cheers while %s', async (_mood, moment) => {
    const view = await openPetAt(moment);
    motion.takeStarted();
    await press(SCENE);
    expect(motion.takeStarted()).toMatchSnapshot('motion');
    expect(view.outline(SCENE)).toMatchSnapshot('farthest point');
  });

  test.each(['Alimentar', 'Mimar', 'Jugar'])('%s cheers it too', async (action) => {
    await openPetAt('2026-08-20T15:00:00-04:00');
    motion.takeStarted();
    await press(action);
    expect(motion.takeStarted()).toHaveLength(2);
  });
});
