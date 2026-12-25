import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Text } from '@/shared/ui/text';

import type { Profile } from '../types';
import { AvatarPicker } from './avatar-picker';
import { ProfileForm } from './profile-form';

type ProfileCardProps = {
  profile: Profile | undefined;
  email: string | undefined;
};

export function ProfileCard({ profile, email }: ProfileCardProps) {
  return (
    <Card style={styles.card}>
      {profile && (
        <>
          <AvatarPicker profile={profile} />
          <Text variant="caption" tone="muted" align="center">
            {email}
          </Text>
          <View style={styles.form}>
            <ProfileForm key={profile.updated_at} profile={profile} />
          </View>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.lg,
  },
  form: {
    alignSelf: 'stretch',
  },
});
