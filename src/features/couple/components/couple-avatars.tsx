import { Heart } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows } from '@/shared/theme';
import { Avatar } from '@/shared/ui/avatar';
import { ViewableAvatar } from '@/shared/ui/avatar-viewer';
import { Icon } from '@/shared/ui/icon';

const AVATAR_SIZE = 56;
const HEART_SIZE = Math.round(AVATAR_SIZE * 0.42);
const HEART_OVERLAP = AVATAR_SIZE * 0.22;
const CORNER_OVERLAP = 4;

type Person = {
  name: string;
  avatarPath: string | null | undefined;
  badge: ReactNode;
};

type CoupleAvatarsProps = {
  me: Person;
  partner: Person;
  onPressMe: () => void;
  pressMeLabel: string;
};

export function CoupleAvatars({ me, partner, onPressMe, pressMeLabel }: CoupleAvatarsProps) {
  return (
    <View style={styles.container}>
      <View style={shadows.card}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={pressMeLabel}
          onPress={onPressMe}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Avatar
            path={me.avatarPath}
            name={me.name}
            size={AVATAR_SIZE}
            ringColor={colors.surface}
          />
        </Pressable>
        <View style={styles.corner}>{me.badge}</View>
      </View>
      <View style={styles.heart}>
        <Icon icon={Heart} size={HEART_SIZE * 0.5} color={colors.primary} fill={colors.primary} />
      </View>
      <View style={shadows.card}>
        <ViewableAvatar
          path={partner.avatarPath}
          name={partner.name}
          size={AVATAR_SIZE}
          ringColor={colors.surface}
        />
        <View style={styles.corner}>{partner.badge}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heart: {
    width: HEART_SIZE,
    height: HEART_SIZE,
    marginHorizontal: -HEART_OVERLAP,
    zIndex: 1,
    elevation: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    right: -CORNER_OVERLAP,
    bottom: -CORNER_OVERLAP,
    zIndex: 2,
    elevation: 4,
  },
  pressed: {
    opacity: 0.85,
  },
});
