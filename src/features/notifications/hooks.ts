import { router, type Href } from 'expo-router';
import type { NotificationResponse } from 'expo-notifications';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { registerPushToken, unregisterPushToken } from './api';
import { getDevicePushToken } from './device';
import { dismissNotificationById, dismissNotificationsForPath } from './dismiss';
import { notificationsModule } from './native';

let registeredToken: string | null = null;

export function usePushRegistration(userId: string) {
  useEffect(() => {
    if (!userId) return;

    getDevicePushToken()
      .then(async (token) => {
        if (!token) return;
        await registerPushToken(token, Platform.OS === 'ios' ? 'ios' : 'android');
        registeredToken = token;
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn('[push] No se pudo registrar el token', error);
      });
  }, [userId]);
}

export async function unregisterThisDevice() {
  if (!registeredToken) return;
  const token = registeredToken;
  registeredToken = null;
  await unregisterPushToken(token).catch(() => undefined);
}

export function useNotificationsAllowed() {
  const [isAllowed, setIsAllowed] = useState(true);

  useEffect(() => {
    let active = true;
    notificationsModule?.getPermissionsAsync().then(({ granted }) => {
      if (active) setIsAllowed(granted);
    });
    return () => {
      active = false;
    };
  }, []);

  return isAllowed;
}

function openNotification(response: NotificationResponse | null) {
  const request = response?.notification.request;
  const url = request?.content.data?.url;
  if (typeof url !== 'string' || !url.startsWith('/')) return;
  if (request?.identifier) {
    dismissNotificationById(request.identifier);
  }
  notificationsModule?.clearLastNotificationResponse();
  router.push(url as Href);
}

export function useNotificationNavigation() {
  useEffect(() => {
    const Notifications = notificationsModule;
    if (!Notifications) return;

    openNotification(Notifications.getLastNotificationResponse());

    const subscription = Notifications.addNotificationResponseReceivedListener(openNotification);
    return () => subscription.remove();
  }, []);
}

export function useDismissNotificationsForPath(path: string | undefined) {
  useEffect(() => {
    if (!path) return;
    dismissNotificationsForPath(path);
  }, [path]);
}
