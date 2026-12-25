import { Alert } from 'react-native';

import { addToDeviceCalendar } from './device-calendar';
import type { CalendarEvent } from './types';

export async function copyToPhone(event: CalendarEvent) {
  try {
    const result = await addToDeviceCalendar(event);
    if (result === 'denied') {
      Alert.alert(
        'Sin acceso al calendario',
        'Permite el acceso al calendario en los ajustes del teléfono para copiar el plan.',
      );
    }
    if (result === 'no-calendar') {
      Alert.alert(
        'No encontramos un calendario',
        'Agrega una cuenta de calendario en tu teléfono e inténtalo de nuevo.',
      );
    }
  } catch {
    Alert.alert('No se pudo abrir el calendario', 'Inténtalo de nuevo en un momento.');
  }
}
