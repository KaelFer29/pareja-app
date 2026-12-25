import { router } from 'expo-router';

import { useSubmitOnce } from './use-submit-once';

type Save<Input> = {
  mutate: (input: Input, callbacks?: { onSuccess?: () => void; onError?: () => void }) => void;
  isPending: boolean;
  isError: boolean;
};

export type SaveDraftOptions<Draft> = {
  coupleId: string;
  id: string | undefined;
  create: Save<Draft & { coupleId: string }>;
  update: Save<Draft & { id: string }>;
};

export function useSaveDraft<Draft>({ coupleId, id, create, update }: SaveDraftOptions<Draft>) {
  const submitOnce = useSubmitOnce();

  function save(draft: Draft) {
    submitOnce((allowAgain) => {
      const callbacks = { onSuccess: () => router.back(), onError: allowAgain };
      if (id) {
        update.mutate({ ...draft, id }, callbacks);
      } else {
        create.mutate({ ...draft, coupleId }, callbacks);
      }
    });
  }

  return {
    save,
    isSaving: create.isPending || update.isPending,
    saveFailed: create.isError || update.isError,
  };
}
