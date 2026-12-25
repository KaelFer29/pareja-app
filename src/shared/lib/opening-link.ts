import * as Linking from 'expo-linking';
import { AppState } from 'react-native';

export function getNewestLink() {
  return Linking.getLinkingURL();
}

export async function getOpeningLink() {
  return getNewestLink() ?? (await Linking.getInitialURL());
}

AppState.addEventListener('change', (state) => {
  if (state === 'background') Linking.clearInitialURL();
});
