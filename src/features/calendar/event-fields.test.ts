import { checkFields, draftOf, fieldsOf, type EventFields } from './event-fields';

function fields(changes: Partial<EventFields> = {}): EventFields {
  return { ...fieldsOf(undefined, '2026-12-24'), title: 'Cena', ...changes };
}

test('a new plan starts empty on the chosen day', () => {
  expect(fieldsOf(undefined, '2026-12-31')).toEqual({
    title: '',
    details: '',
    startsOn: '2026-12-31',
    isMultiDay: false,
    endsOn: null,
    startTime: null,
    endTime: null,
    ownerId: null,
  });
  expect(fieldsOf(undefined).startsOn).toBeNull();
});

test.each([
  ['a title and a day', {}, true],
  ['no title', { title: '  ' }, false],
  ['no day', { startsOn: null }, false],
  ['several days without the last one', { isMultiDay: true }, false],
  ['a last day after the first', { isMultiDay: true, endsOn: '2026-12-25' }, true],
  ['a last day before the first', { isMultiDay: true, endsOn: '2026-12-23' }, false],
  ['a hidden last day before the first', { isMultiDay: false, endsOn: '2026-12-23' }, true],
  ['an end time before the start', { startTime: '21:00', endTime: '20:59' }, false],
  ['an end time equal to the start', { startTime: '21:00', endTime: '21:00' }, true],
  ['an end time without start', { startTime: null, endTime: '08:00' }, true],
  [
    'an early end time on another day',
    { startTime: '21:00', endTime: '08:00', isMultiDay: true, endsOn: '2026-12-25' },
    true,
  ],
])('with %s', (_name, changes, canSave) => {
  expect(checkFields(fields(changes)).canSave).toBe(canSave);
});

test('says which order is wrong', () => {
  expect(checkFields(fields({ isMultiDay: true, endsOn: '2026-12-01' }))).toMatchObject({
    endsBeforeFirstDay: true,
    endsBeforeStartTime: false,
  });
  expect(checkFields(fields({ startTime: '10:00', endTime: '09:00' }))).toMatchObject({
    endsBeforeFirstDay: false,
    endsBeforeStartTime: true,
  });
});

test('a last day that was turned off is not saved', () => {
  expect(draftOf(fields({ endsOn: '2026-12-26' }))?.endsOn).toBeNull();
  expect(draftOf(fields({ endsOn: '2026-12-26', isMultiDay: true }))?.endsOn).toBe('2026-12-26');
  expect(draftOf(fields({ startsOn: null }))).toBeNull();
});
