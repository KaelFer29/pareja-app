import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { getCurrentLocation, suggestPlaceName } from './location';
import type { AddressResult } from './search';
import type { Coordinates, Place } from './types';

type PlaceLocationOptions = {
  place?: Place;
  initialCoordinates?: Coordinates;
  initialName?: string;
};

export function usePlaceLocation({ place, initialCoordinates, initialName }: PlaceLocationOptions) {
  const [name, setName] = useState(place?.name ?? initialName ?? '');
  const [coordinates, setCoordinates] = useState<Coordinates | null>(
    place ? { latitude: place.latitude, longitude: place.longitude } : (initialCoordinates ?? null),
  );
  const [isLocating, setIsLocating] = useState(false);

  const needsName = !place && !initialName;

  function fillEmptyName(suggestion: string | null) {
    if (suggestion) setName((current) => current || suggestion);
  }

  useEffect(() => {
    if (!needsName || !initialCoordinates) return;
    suggestPlaceName(initialCoordinates).then(fillEmptyName);
  }, [needsName, initialCoordinates]);

  async function locateMe() {
    setIsLocating(true);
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
      fillEmptyName(await suggestPlaceName(result.coordinates));
    } catch {
      Alert.alert(
        'No se pudo obtener tu ubicación',
        'Revisa que el GPS esté activo e inténtalo de nuevo.',
      );
    } finally {
      setIsLocating(false);
    }
  }

  function selectAddress({ latitude, longitude, name: addressName }: AddressResult) {
    setCoordinates({ latitude, longitude });
    setName((current) => (place && current ? current : addressName));
  }

  return { name, setName, coordinates, isLocating, locateMe, selectAddress };
}
