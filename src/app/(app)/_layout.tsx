import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/auth-provider';
import { useEvents } from '@/features/calendar/hooks';
import { useEventsRealtime } from '@/features/calendar/realtime';
import { useCouple } from '@/features/couple/couple-provider';
import type { Couple } from '@/features/couple/types';
import { useImportantDates } from '@/features/dates/hooks';
import { useImportantDatesRealtime } from '@/features/dates/realtime';
import { useNotesRealtime } from '@/features/notes/realtime';
import { useNotificationNavigation, usePushRegistration } from '@/features/notifications/hooks';
import { NudgeToast } from '@/features/nudges/components/nudge-toast';
import { usePet } from '@/features/pet/hooks';
import { usePetRealtime } from '@/features/pet/realtime';
import { useLatestPhoto } from '@/features/photos/hooks';
import { usePhotosRealtime } from '@/features/photos/realtime';
import { usePlacesRealtime } from '@/features/places/realtime';
import { useReactionsRealtime } from '@/features/reactions/realtime';
import { usePendingTodos } from '@/features/todos/hooks';
import { useTodosRealtime } from '@/features/todos/realtime';
import { useWidgetsSync } from '@/features/widget/hooks';
import { colors, typography } from '@/shared/theme';

export const unstable_settings = {
  anchor: '(tabs)',
};

const CONTENT_WITHOUT_BOTTOM_INSET = { backgroundColor: colors.background };

const ALBUM_PAGE = { backgroundColor: colors.albumPage };

function useLiveChanges(coupleId: string | undefined) {
  usePhotosRealtime(coupleId);
  useNotesRealtime(coupleId);
  useImportantDatesRealtime(coupleId);
  useEventsRealtime(coupleId);
  useReactionsRealtime(coupleId);
  usePlacesRealtime(coupleId);
  usePetRealtime(coupleId);
  useTodosRealtime(coupleId);
}

function useFreshWidgets(couple: Couple | null, partnerName: string) {
  const { data: photo } = useLatestPhoto(couple?.id);
  const { data: pet } = usePet(couple?.id);
  const dates = useImportantDates(couple?.id);
  const events = useEvents(couple?.id);
  const todos = usePendingTodos(couple?.id);

  useWidgetsSync([
    photo?.id,
    couple?.started_on,
    partnerName,
    dates.dataUpdatedAt,
    events.dataUpdatedAt,
    pet?.updated_at,
    pet?.name,
    todos.dataUpdatedAt,
  ]);
}

export default function AppLayout() {
  const insets = useSafeAreaInsets();
  const { userId } = useAuth();
  const { couple, partnerName } = useCouple();
  useLiveChanges(couple?.id);
  useFreshWidgets(couple, partnerName);
  usePushRegistration(userId);
  useNotificationNavigation();

  return (
    <>
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.text, ...typography.headerTitle },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background, paddingBottom: insets.bottom },
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, contentStyle: CONTENT_WITHOUT_BOTTOM_INSET }}
        />
        <Stack.Screen name="photos/new" options={{ title: 'Nueva foto', presentation: 'modal' }} />
        <Stack.Screen
          name="photos/[id]"
          options={{ title: '', headerStyle: ALBUM_PAGE, contentStyle: ALBUM_PAGE }}
        />
        <Stack.Screen name="notes/new" options={{ title: 'Nueva nota' }} />
        <Stack.Screen name="notes/[id]" options={{ title: 'Nota' }} />
        <Stack.Screen name="dates/index" options={{ title: 'Fechas importantes' }} />
        <Stack.Screen name="dates/new" options={{ title: 'Nueva fecha' }} />
        <Stack.Screen name="dates/[id]" options={{ title: 'Fecha' }} />
        <Stack.Screen name="calendar/new" options={{ title: 'Nuevo plan' }} />
        <Stack.Screen name="calendar/[id]" options={{ title: 'Plan' }} />
        <Stack.Screen name="places/new" options={{ title: 'Nuevo lugar' }} />
        <Stack.Screen name="places/[id]" options={{ title: 'Lugar' }} />
        <Stack.Screen name="pet" options={{ title: 'Mascota' }} />
        <Stack.Screen name="settings" options={{ title: 'Ajustes' }} />
        <Stack.Screen name="todos/new" options={{ title: 'Nuevo pendiente' }} />
        <Stack.Screen name="todos/[id]" options={{ title: 'Pendiente' }} />
      </Stack>
      <NudgeToast coupleId={couple?.id} userId={userId} senderName={partnerName} />
    </>
  );
}
