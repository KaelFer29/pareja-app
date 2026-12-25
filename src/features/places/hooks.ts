import {
  createItemKeys,
  useCoupleQuery,
  useItem,
  useRemoveItem,
  useSaveItem,
} from '@/shared/hooks/use-couple-items';

import { createPlace, deletePlace, getPlace, listPlaces, updatePlace } from './api';
import type { Place } from './types';

export const placeKeys = createItemKeys('places');

const listOf = (place: Place) => placeKeys.list(place.couple_id);

export function usePlaces(coupleId: string | undefined) {
  return useCoupleQuery(coupleId, placeKeys.list, listPlaces);
}

export function usePlace(id: string) {
  return useItem(id, placeKeys, getPlace);
}

export function useCreatePlace() {
  return useSaveItem(createPlace, placeKeys, listOf);
}

export function useUpdatePlace() {
  return useSaveItem(updatePlace, placeKeys, listOf);
}

export function useDeletePlace() {
  return useRemoveItem(deletePlace, placeKeys);
}
