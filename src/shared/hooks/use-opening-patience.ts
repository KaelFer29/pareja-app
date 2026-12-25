import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

const PATIENCE_MS = 5_000;

export function useOpeningPatience() {
  const [isTakingLong, setIsTakingLong] = useState(false);

  useEffect(() => {
    if (isTakingLong) return;
    const timeout = setTimeout(() => {
      setIsTakingLong(true);
      SplashScreen.hideAsync();
    }, PATIENCE_MS);
    return () => clearTimeout(timeout);
  }, [isTakingLong]);

  return { isTakingLong, waitAgain: () => setIsTakingLong(false) };
}
