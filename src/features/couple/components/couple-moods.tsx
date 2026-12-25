import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { MY_FALLBACK_NAME } from '@/shared/utils/couple-people';

import type { MemberProfile } from '../types';
import { CoupleAvatars } from './couple-avatars';
import { MoodBadge } from './mood-badge';
import { MoodEmoji } from './mood-emoji';

type MoodyProfile = Pick<
  MemberProfile,
  'display_name' | 'avatar_path' | 'mood_emoji' | 'mood_text'
>;

type CoupleMoodsProps = {
  me: MoodyProfile | null | undefined;
  partner: MoodyProfile | null | undefined;
  partnerName: string;
  onPressMe: () => void;
};

export function CoupleMoods({ me, partner, partnerName, onPressMe }: CoupleMoodsProps) {
  return (
    <View style={styles.container}>
      <CoupleAvatars
        me={{
          name: me?.display_name || MY_FALLBACK_NAME,
          avatarPath: me?.avatar_path,
          badge: <MoodEmoji mood={me} editable />,
        }}
        partner={{
          name: partnerName,
          avatarPath: partner?.avatar_path,
          badge: <MoodEmoji mood={partner} />,
        }}
        onPressMe={onPressMe}
        pressMeLabel="Elegir cómo te sientes"
      />
      <MoodBadge mood={partner} name={partnerName} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
  },
});
