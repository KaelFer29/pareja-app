import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getProfile,
  updateAvatar,
  updateColor,
  updateMood,
  updateNotificationPrefs,
  updateProfile,
} from './api';
import type { Profile } from './types';

export const profileKeys = {
  all: ['profile'] as const,
  detail: (userId: string) => [...profileKeys.all, userId] as const,
};

export function useProfile(userId: string) {
  return useQuery({
    queryKey: profileKeys.detail(userId),
    queryFn: () => getProfile(userId),
  });
}

function useRefreshProfile() {
  const queryClient = useQueryClient();
  return ({ userId }: { userId: string }) =>
    queryClient.invalidateQueries({ queryKey: profileKeys.detail(userId) });
}

function usePreviewProfile() {
  const queryClient = useQueryClient();
  return (userId: string, changes: Partial<Profile>) => {
    queryClient.setQueryData<Profile>(
      profileKeys.detail(userId),
      (profile) => profile && { ...profile, ...changes },
    );
  };
}

export function useUpdateProfile() {
  const refresh = useRefreshProfile();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (_data, input) => refresh(input),
  });
}

export function useUpdateMood() {
  const refresh = useRefreshProfile();
  const preview = usePreviewProfile();

  return useMutation({
    mutationFn: updateMood,
    onMutate: ({ userId, emoji, text }) =>
      preview(userId, { mood_emoji: emoji, mood_text: text?.trim() || null }),
    onSettled: (_data, _error, input) => refresh(input),
  });
}

export function useUpdateAvatar() {
  const refresh = useRefreshProfile();

  return useMutation({
    mutationFn: updateAvatar,
    onSuccess: (_data, input) => refresh(input),
  });
}

export function useUpdateNotificationPrefs() {
  const refresh = useRefreshProfile();
  const preview = usePreviewProfile();

  return useMutation({
    mutationFn: updateNotificationPrefs,
    onMutate: ({ userId, prefs }) => preview(userId, { notification_prefs: prefs }),
    onSettled: (_data, _error, input) => refresh(input),
  });
}

export function useUpdateColor() {
  const refresh = useRefreshProfile();

  return useMutation({
    mutationFn: updateColor,
    onSettled: (_data, _error, input) => refresh(input),
  });
}
