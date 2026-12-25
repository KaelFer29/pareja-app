import { notificationsModule } from './native';

function opensPath(url: unknown, path: string) {
  if (typeof url !== 'string') return false;
  return url === path || url.startsWith(`${path}?`);
}

export async function dismissNotificationById(identifier: string) {
  await notificationsModule?.dismissNotificationAsync(identifier).catch(() => undefined);
}

export async function dismissNotificationsForPath(path: string) {
  const presented = await notificationsModule?.getPresentedNotificationsAsync().catch(() => []);
  const ofPath = presented?.filter(({ request }) => opensPath(request.content.data?.url, path));
  await Promise.all(
    ofPath?.map(({ request }) => dismissNotificationById(request.identifier)) ?? [],
  );
}
