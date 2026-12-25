import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';
import { getPetStats } from '@/shared/utils/pet';

import { whenSignedIn } from './session-api';
import type { WidgetPet } from './types';

export function getWidgetPetRow() {
  return unwrap(supabase.from('pets').select('*').maybeSingle());
}

export function getPetForWidget() {
  return whenSignedIn(async (): Promise<WidgetPet | null> => {
    const pet = await getWidgetPetRow();
    if (!pet) return null;

    const { mood, stage, level, streak, caredToday } = getPetStats(pet);
    return { name: pet.name, mood, stage, level, streak, caredToday };
  });
}
