import {
  createItemKeys,
  useCoupleQuery,
  useItem,
  useRemoveItem,
  useSaveItem,
} from '@/shared/hooks/use-couple-items';

import { createEvent, deleteEvent, getEvent, listEvents, updateEvent } from './api';
import type { CalendarEvent } from './types';

export const eventKeys = createItemKeys('events');

const listOf = (event: CalendarEvent) => eventKeys.list(event.couple_id);

export function useEvents(coupleId: string | undefined) {
  return useCoupleQuery(coupleId, eventKeys.list, listEvents);
}

export function useEvent(id: string) {
  return useItem(id, eventKeys, getEvent);
}

export function useCreateEvent() {
  return useSaveItem(createEvent, eventKeys, listOf);
}

export function useUpdateEvent() {
  return useSaveItem(updateEvent, eventKeys, listOf);
}

export function useDeleteEvent() {
  return useRemoveItem(deleteEvent, eventKeys);
}
