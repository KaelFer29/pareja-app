import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Notice } from '@/shared/ui/notice';

import { getAuthErrorMessage } from '../errors';

type AuthFormProps = PropsWithChildren<{
  submitTitle: string;
  canSubmit: boolean;
  isSubmitting: boolean;
  error: Error | null;
  onSubmit: () => void;
}>;

export function AuthForm({
  submitTitle,
  canSubmit,
  isSubmitting,
  error,
  onSubmit,
  children,
}: AuthFormProps) {
  return (
    <View style={styles.form}>
      {children}
      {error && <Notice message={getAuthErrorMessage(error)} />}
      <View style={styles.action}>
        <Button
          title={submitTitle}
          onPress={onSubmit}
          loading={isSubmitting}
          disabled={!canSubmit}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  action: {
    marginTop: spacing.sm,
  },
});
