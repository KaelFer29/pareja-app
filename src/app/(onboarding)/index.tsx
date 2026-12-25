import { ScrollView, StyleSheet, View } from 'react-native';

import { SignOutButton } from '@/features/auth/components/sign-out-button';
import { CoupleChoice } from '@/features/couple/components/couple-choice';
import { InviteCodeCard } from '@/features/couple/components/invite-code-card';
import { useCouple } from '@/features/couple/couple-provider';
import { spacing } from '@/shared/theme';
import { Screen } from '@/shared/ui/screen';

export default function OnboardingScreen() {
  const { couple } = useCouple();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {couple ? <InviteCodeCard code={couple.invite_code} /> : <CoupleChoice />}
      </ScrollView>
      <View style={styles.footer}>
        <SignOutButton />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.lg,
  },
  footer: {
    paddingBottom: spacing.md,
  },
});
