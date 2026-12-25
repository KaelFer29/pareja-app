import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { BrandMark } from '@/shared/ui/brand-mark';
import { Screen } from '@/shared/ui/screen';

type AuthScreenProps = PropsWithChildren<{
  title: string;
  subtitle: string;
}>;

export function AuthScreen({ title, subtitle, children }: AuthScreenProps) {
  return (
    <Screen avoidKeyboard>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <BrandMark title={title} subtitle={subtitle} />
        {children}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.xl,
    paddingVertical: spacing.xl,
  },
});
