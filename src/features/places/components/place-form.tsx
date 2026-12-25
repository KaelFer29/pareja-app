import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { useSaveDraft } from '@/shared/hooks/use-save-draft';
import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { EditForm } from '@/shared/ui/edit-form';
import { TextArea } from '@/shared/ui/text-area';
import { TextField } from '@/shared/ui/text-field';
import { startOfToday } from '@/shared/utils/date';

import { useCreatePlace, useDeletePlace, useUpdatePlace } from '../hooks';
import type { Coordinates, Place } from '../types';
import { usePlaceLocation } from '../use-place-location';
import { LocationCard } from './location-card';

type PlaceFormProps = {
  coupleId: string;
  place?: Place;
  initialCoordinates?: Coordinates;
  initialName?: string;
};

export function PlaceForm({ coupleId, place, initialCoordinates, initialName }: PlaceFormProps) {
  const [note, setNote] = useState(place?.note ?? '');
  const [visitedOn, setVisitedOn] = useState<string | null>(place?.visited_on ?? null);
  const { name, setName, coordinates, isLocating, locateMe, selectAddress } = usePlaceLocation({
    place,
    initialCoordinates,
    initialName,
  });
  const deletePlace = useDeletePlace();
  const { save, isSaving, saveFailed } = useSaveDraft({
    coupleId,
    id: place?.id,
    create: useCreatePlace(),
    update: useUpdatePlace(),
  });

  return (
    <EditForm
      item={{ article: 'el', noun: 'lugar' }}
      canSave={name.trim() !== '' && coordinates !== null}
      isSaving={isSaving}
      saveFailed={saveFailed}
      onSave={() => coordinates && save({ name, note, visitedOn, ...coordinates })}
      onRemove={place && ((callbacks) => deletePlace.mutate(place.id, callbacks))}
      isRemoving={deletePlace.isPending}
    >
      <LocationCard
        name={name}
        coordinates={coordinates}
        isLocating={isLocating}
        onLocate={locateMe}
        onSelectAddress={selectAddress}
      />
      <Card style={styles.card}>
        <TextField
          label="Nombre"
          placeholder="Por ejemplo, El café de la primera cita"
          maxLength={80}
          value={name}
          onChangeText={setName}
        />
        <DateField
          label="Cuándo fueron"
          value={visitedOn}
          onChange={setVisitedOn}
          placeholder="Elige la fecha (opcional)"
          maximumDate={startOfToday()}
        />
        <TextArea
          label="Recuerdo"
          placeholder="Qué hicieron, qué comieron, por qué es especial"
          maxLength={1000}
          value={note}
          onChangeText={setNote}
        />
      </Card>
    </EditForm>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
