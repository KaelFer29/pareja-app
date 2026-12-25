import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { router, type Href } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';

import { getOpeningLink } from '@/shared/lib/opening-link';
import { waitForConnection } from '@/shared/lib/patient-fetch';

import { getSession, subscribeToSession } from './api';
import { isConnectionFailure } from './errors';
import { createSessionFromUrl, isAuthCallbackUrl, isResetPasswordUrl } from './session-from-url';

const RESET_PASSWORD_HREF = '/auth/reset-password' as Href;

type AuthContextValue = {
  session: Session | null;
  userId: string;
  isLoading: boolean;
  isPasswordRecovery: boolean;
  loadSession: () => void;
  clearPasswordRecovery: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  userId: '',
  isLoading: true,
  isPasswordRecovery: false,
  loadSession: () => undefined,
  clearPasswordRecovery: () => undefined,
});

function openRecovery(setIsPasswordRecovery: (isRecovering: boolean) => void) {
  setIsPasswordRecovery(true);
  router.replace(RESET_PASSWORD_HREF);
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const loadSession = useCallback(() => {
    function start(answer: Session | null) {
      setSession(answer);
      setIsLoading(false);
    }

    getSession().then(start, (error: unknown) => {
      if (!isConnectionFailure(error)) start(null);
    });
  }, []);

  useEffect(() => {
    waitForConnection(isLoading);
    return () => waitForConnection(false);
  }, [isLoading]);

  useEffect(() => {
    loadSession();

    return subscribeToSession((event, nextSession) => {
      setSession(nextSession);
      if (nextSession || event === 'SIGNED_OUT') setIsLoading(false);
      if (event === 'PASSWORD_RECOVERY') openRecovery(setIsPasswordRecovery);
      if (event === 'SIGNED_OUT') setIsPasswordRecovery(false);
    });
  }, [loadSession]);

  useEffect(() => {
    async function handleUrl(url: string | null) {
      if (!url) return;
      if (isAuthCallbackUrl(url)) await createSessionFromUrl(url).catch(() => undefined);
      if (isResetPasswordUrl(url)) openRecovery(setIsPasswordRecovery);
    }

    void getOpeningLink().then(handleUrl);
    const subscription = Linking.addEventListener('url', ({ url }) => {
      void handleUrl(url);
    });
    return () => subscription.remove();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        userId: session?.user.id ?? '',
        isLoading,
        isPasswordRecovery,
        loadSession,
        clearPasswordRecovery: () => setIsPasswordRecovery(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
