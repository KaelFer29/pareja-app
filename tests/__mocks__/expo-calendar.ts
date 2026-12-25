export const addEventWithForm = jest.fn(async (_event: object) => undefined);

export const requestCalendarPermissions = jest.fn(async () => ({ granted: true }));

export const getCalendars = jest.fn(async () => [
  { allowsModifications: true, isPrimary: true, addEventWithForm },
]);
