import { useEffect } from 'react';
import { AppState } from 'react-native';

import { widgetRuntime } from './native';

function refreshWidgets() {
  widgetRuntime?.refreshWidgets().catch(() => undefined);
}

export function useWidgetsSync(versions: unknown[]) {
  const signature = versions.join('|');

  useEffect(() => {
    refreshWidgets();
  }, [signature]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') refreshWidgets();
    });
    return () => subscription.remove();
  }, []);
}
