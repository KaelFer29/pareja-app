import { LocateFixed } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { useSaveDraft } from '@/shared/hooks/use-save-draft';
import { colors, radius, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { EditForm } from '@/shared/ui/edit-form';
import { Text } from '@/shared/ui/text';
import { TextArea } from '@/shared/ui/text-area';
import { TextField } from '@/shared/ui/text-field';
import { startOfToday } from '@/shared/utils/date';

import { useCreatePlace, useDeletePlace, useUpdatePlace } from '../hooks';
import { getCurrentLocation, suggestPlaceName } from '../location';
import type { Coordinates, Place } from '../types';
import { PlaceMap } from './place-map';
import { PlaceSearch } from './place-search';

type PlaceFormProps = {
  coupleId: string;
  place?: Place;
  initialCoordinates?: Coordinates;
  initialName?: string;
};

export function PlaceForm({ coupleId, place, initialCoordinates, initialName }: PlaceFormProps) {
  const [name, setName] = useState(place?.name ?? initialName ?? '');
  const [note, setNote] = useState(place?.note ?? '');
  const [visitedOn, setVisitedOn] = useState<string | null>(place?.visited_on ?? null);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(
    place ? { latitude: place.latitude, longitude: place.longitude } : (initialCoordinates ?? null),
  );
  const [locating, setLocating] = useState(false);
  const deletePlace = useDeletePlace();
  const { save, isSaving, saveFailed } = useSaveDraft({
    coupleId,
    id: place?.id,
    create: useCreatePlace(),
    update: useUpdatePlace(),
  });

  useEffect(() => {
    if (place || !initialCoordinates || initialName) return;
    suggestPlaceName(initialCoordinates).then((suggestion) => {
      if (suggestion) setName((current) => current || suggestion);
    });
  }, [place, initialCoordinates, initialName]);

  async function locateMe() {
    setLocating(true);
    try {
      const result = await getCurrentLocation();
      if (result.status === 'denied') {
        Alert.alert(
          'Sin acceso a tu ubicación',
          'Permite el acceso a la ubicación en los ajustes del teléfono o marca el lugar en el mapa.',
        );
        return;
      }
      setCoordinates(result.coordinates);
      const suggestion = await suggestPlaceName(result.coordinates);
      if (suggestion) setName((current) => current || suggestion);
    } catch {
      Alert.alert(
        'No se pudo obtener tu ubicación',
        'Revisa que el GPS esté activo e inténtalo de nuevo.',
      );
    } finally {
      setLocating(false);
    }
  }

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
      <Card style={styles.card}>
        <PlaceSearch
          onSelect={(result) => {
            setCoordinates({ latitude: result.latitude, longitude: result.longitude });
            setName((current) => (place ? current || result.name : result.name));
          }}
        />
        {coordinates ? (
          <PlaceMap
            key={`${coordinates.latitude},${coordinates.longitude}`}
            points={[{ id: 'draft', name: name || 'Nuevo lugar', ...coordinates }]}
            interactive={false}
            style={styles.preview}
          />
        ) : (
          <View style={[styles.preview, styles.noLocation]}>
            {locating ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Text tone="muted" align="center">
                Busca una dirección o usa tu ubicación actual.
              </Text>
            )}
          </View>
        )}
        <Button
          title={coordinates ? 'Usar mi ubicación actual' : 'Usar mi ubicación'}
          variant="secondary"
          size="sm"
          icon={LocateFixed}
          onPress={locateMe}
          loading={locating}
        />
      </Card>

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
  preview: {
    height: 180,
  },
  noLocation: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
});
