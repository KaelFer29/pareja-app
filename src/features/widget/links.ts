export const OPEN_APP = { clickAction: 'OPEN_APP' };

function openUri(path: string) {
  return { clickAction: 'OPEN_URI', clickActionData: { uri: `pareja://${path}` } };
}

export const OPEN_PET = openUri('pet');
export const OPEN_CALENDAR = openUri('calendar');
export const OPEN_TODOS = openUri('todos');
export const OPEN_NEW_TODO = openUri('todos/new');

export function openPhoto(id: string) {
  return openUri(`photos/${id}`);
}

export function openDate(id: string) {
  return openUri(`dates/${id}`);
}

export function openPlan(id: string) {
  return openUri(`calendar/${id}`);
}
