import { useState } from 'react';

import { alertFailure } from '@/shared/ui/alert-failure';

import { useUpdatePhotoCaption } from './hooks';
import type { Photo } from './types';

export function useCaptionEditor(photo: Photo) {
  const [draft, setDraft] = useState<string | null>(null);
  const updateCaption = useUpdatePhotoCaption();
  const close = () => setDraft(null);

  return {
    isEditing: draft !== null,
    draft: draft ?? '',
    change: setDraft,
    open: () => setDraft(photo.caption ?? ''),
    close,
    save: () =>
      updateCaption.mutate(
        { id: photo.id, caption: draft ?? '' },
        {
          onSuccess: close,
          onError: () => alertFailure('No se pudo guardar la descripción'),
        },
      ),
    isSaving: updateCaption.isPending,
    saveFailed: updateCaption.isError,
  };
}

export type CaptionEditor = ReturnType<typeof useCaptionEditor>;
