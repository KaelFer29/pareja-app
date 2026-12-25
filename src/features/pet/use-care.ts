import { alertFailure } from '@/shared/ui/alert-failure';

import { useCareForPet } from './hooks';
import type { PetAction } from './types';

export function useCare(petName: string, onCare: () => void) {
  const care = useCareForPet();

  function act(action: PetAction) {
    onCare();
    care.mutate(action, {
      onError: () => alertFailure(`No se pudo cuidar a ${petName}`),
    });
  }

  return { act, pending: care.isPending ? care.variables : null };
}
