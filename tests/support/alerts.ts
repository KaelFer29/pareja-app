import { act } from '@testing-library/react-native';
import { Alert, type AlertButton } from 'react-native';

type ShownAlert = { title: string; message?: string; buttons: AlertButton[] };

export function shownAlerts(): ShownAlert[] {
  return jest
    .mocked(Alert.alert)
    .mock.calls.map(([title, message, buttons]) => ({ title, message, buttons: buttons ?? [] }));
}

export function lastAlertText() {
  const last = shownAlerts().at(-1);
  return last ? [last.title, last.message].filter(Boolean).join(' | ') : null;
}

export async function pressAlertButton(text: string) {
  const button = shownAlerts()
    .at(-1)
    ?.buttons.find((item) => item.text === text);
  if (!button) throw new Error(`The last alert has no "${text}" button`);
  await act(async () => {
    button.onPress?.();
  });
}
