import type { MemberProfile } from './types';

export type Mood = Pick<MemberProfile, 'mood_emoji' | 'mood_text'>;

export function moodLabel(mood: Mood | null | undefined) {
  const words = [mood?.mood_emoji, mood?.mood_text?.trim()];
  return words.filter(Boolean).join(' ') || null;
}
