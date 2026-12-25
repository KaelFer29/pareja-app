import type { RemovalCallbacks } from '@/shared/ui/confirm-delete';

import { useSaveDraft, type SaveDraftOptions } from './use-save-draft';

type ItemFormOptions<Draft> = SaveDraftOptions<Draft> & {
  remove: {
    mutate: (id: string, callbacks: RemovalCallbacks) => void;
    isPending: boolean;
  };
};

export function useItemForm<Draft>({ remove, ...draft }: ItemFormOptions<Draft>) {
  const { save, isSaving, saveFailed } = useSaveDraft(draft);
  const { id } = draft;

  return {
    save,
    form: {
      isSaving,
      saveFailed,
      isRemoving: remove.isPending,
      onRemove: id ? (callbacks: RemovalCallbacks) => remove.mutate(id, callbacks) : undefined,
    },
  };
}
