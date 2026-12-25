import {
  createItemKeys,
  useCoupleQuery,
  useItem,
  useRemoveItem,
  useSaveItem,
} from '@/shared/hooks/use-couple-items';

import {
  createImportantDate,
  deleteImportantDate,
  getImportantDate,
  listImportantDates,
  updateImportantDate,
} from './api';
import type { ImportantDate } from './types';

export const dateKeys = createItemKeys('important-dates');

const listOf = (item: ImportantDate) => dateKeys.list(item.couple_id);

export function useImportantDates(coupleId: string | undefined) {
  return useCoupleQuery(coupleId, dateKeys.list, listImportantDates);
}

export function useImportantDate(id: string) {
  return useItem(id, dateKeys, getImportantDate);
}

export function useCreateImportantDate() {
  return useSaveItem(createImportantDate, dateKeys, listOf);
}

export function useUpdateImportantDate() {
  return useSaveItem(updateImportantDate, dateKeys, listOf);
}

export function useDeleteImportantDate() {
  return useRemoveItem(deleteImportantDate, dateKeys);
}
