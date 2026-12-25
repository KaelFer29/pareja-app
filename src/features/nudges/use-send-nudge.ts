import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { sendNudge } from './api';
import type { NudgeKind } from './types';

const SENT_FEEDBACK_MS = 2500;

export function useSendNudge(coupleId: string) {
  const { mutate, isPending, isError } = useMutation({ mutationFn: sendNudge });
  const [sentKind, setSentKind] = useState<NudgeKind | null>(null);

  useEffect(() => {
    if (!sentKind) return;
    const timeout = setTimeout(() => setSentKind(null), SENT_FEEDBACK_MS);
    return () => clearTimeout(timeout);
  }, [sentKind]);

  function send(kind: NudgeKind) {
    mutate({ coupleId, kind }, { onSuccess: () => setSentKind(kind) });
  }

  return { send, sentKind, isPending, isError };
}
