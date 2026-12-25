import { LocateFixed } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Text } from '@/shared/ui/text';

import type { AddressResult } from '../search';
import type { Coordinates } from '../types';
import { PlaceMap } from './place-map';
import { PlaceSearch } from './place-search';

type LocationCardProps = {
  name: string;
  coordinates: Coordinates | null;
  isLocating: boolean;
  onLocate: () => void;
  onSelectAddress: (result: AddressResult) => void;
};

export function LocationCard({
  name,
  coordinates,
  isLocating,
  onLocate,
  onSelectAddress,
}: LocationCardProps) {
  return (
    <Card style={styles.card}>
      <PlaceSearch onSelect={onSelectAddress} />
      {coordinates ? (
        <PlaceMap
          key={`${coordinates.latitude},${coordinates.longitude}`}
          points={[{ id: 'draft', name: name || 'Nuevo lugar', ...coordinates }]}
          interactive={false}
          style={styles.preview}
        />
      ) : (
        <View style={[styles.preview, styles.noLocation]}>
          {isLocating ? (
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
        onPress={onLocate}
        loading={isLocating}
      />
    </Card>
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
