import { render } from '@testing-library/react-native';
import * as ExpoLinking from 'expo-linking';
import { ExpoRoot } from 'expo-router/build/ExpoRoot';
import { store } from 'expo-router/build/global-state/router-store';
import { getMockContext } from 'expo-router/build/testing-library/mock-config';
import { Linking } from 'react-native';

import { queryClient } from '@/shared/lib/query-client';

import { settle } from './render-screen';

process.env.EXPO_ROUTER_IMPORT_MODE = 'sync';

const ROUTES = getMockContext('src/app');
const TURNS_TO_OPEN = 4;

type Links = {
  firstOpenedWith?: string;
  arrivedWhileRestoring?: string;
};

export function startApp({ firstOpenedWith, arrivedWhileRestoring }: Links = {}) {
  queryClient.clear();
  queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 30_000 } });
  jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(firstOpenedWith ?? null);
  jest
    .spyOn(ExpoLinking, 'getLinkingURL')
    .mockReturnValue(arrivedWhileRestoring ?? firstOpenedWith ?? null);
  return render(<ExpoRoot context={ROUTES} />);
}

export async function openApp(links?: Links) {
  startApp(links);
  for (let turn = 0; turn < TURNS_TO_OPEN; turn++) await settle();
}

export function currentPath() {
  return store.getRouteInfo().pathname;
}
