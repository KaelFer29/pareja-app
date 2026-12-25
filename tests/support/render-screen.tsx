import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render } from '@testing-library/react-native';
import type { ComponentType, ReactElement } from 'react';
import { SafeAreaProvider, type Metrics } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/features/auth/auth-provider';
import { CoupleProvider } from '@/features/couple/couple-provider';

import { clearRecordedCalls, recordedCalls } from './fake-supabase';
import { setRouteParams } from './route-params';
import { visualOutline, type RenderedNode } from './visual-outline';

const PHONE: Metrics = {
  frame: { x: 0, y: 0, width: 411, height: 891 },
  insets: { top: 24, left: 0, right: 0, bottom: 24 },
};

const SETTLE_TURNS = 8;

let openClients: QueryClient[] = [];

export function closeScreens() {
  cleanup();
  openClients.forEach((client) => client.clear());
  openClients = [];
}

export async function settle() {
  for (let turn = 0; turn < SETTLE_TURNS; turn++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
}

function SessionCouple({ children }: { children: ReactElement }) {
  const { session } = useAuth();
  return <CoupleProvider userId={session?.user.id ?? null}>{children}</CoupleProvider>;
}

export async function renderElement(element: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
  });
  openClients.push(client);
  const view = render(
    <SafeAreaProvider initialMetrics={PHONE}>
      <QueryClientProvider client={client}>
        <AuthProvider>
          <SessionCouple>{element}</SessionCouple>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await settle();
  const openingCalls = recordedCalls();
  clearRecordedCalls();
  return {
    ...view,
    client,
    openingCalls: (target = '') => openingCalls.filter((call) => call.startsWith(target)),
    outline: (label?: string) =>
      visualOutline(view.toJSON() as RenderedNode | RenderedNode[] | null, label),
  };
}

export async function renderScreen(Screen: ComponentType, params: Record<string, string> = {}) {
  setRouteParams(params);
  return renderElement(<Screen />);
}
