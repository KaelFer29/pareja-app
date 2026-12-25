import { router } from 'expo-router';

type Save<Input> = {
  mutate: (input: Input, callbacks?: { onSuccess?: () => void }) => void;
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
  function save(draft: Draft) {
    const onSuccess = () => router.back();
    if (id) {
      update.mutate({ ...draft, id }, { onSuccess });
    } else {
      create.mutate({ ...draft, coupleId }, { onSuccess });
    }
  }

  return {
    save,
    isSaving: create.isPending || update.isPending,
    saveFailed: create.isError || update.isError,
  };
}
