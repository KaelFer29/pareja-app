import { Link, router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { colors, fonts, spacing, typography } from '@/shared/theme';
import { Notice } from '@/shared/ui/notice';

import { useAuth } from '../auth-provider';
import { useUpdatePassword } from '../hooks';
import { useNewPassword } from '../use-new-password';
import { AuthForm } from './auth-form';
import { NewPasswordFields } from './new-password-fields';

export function ResetPasswordForm() {
  const { session, clearPasswordRecovery } = useAuth();
  const newPassword = useNewPassword();
  const updatePassword = useUpdatePassword();

  function save() {
    updatePassword.mutate(
      { password: newPassword.password },
      {
        onSuccess: () => {
          clearPasswordRecovery();
          router.replace('/');
        },
      },
    );
  }

  if (!session) {
    return <ExpiredLink />;
  }

  return (
    <AuthForm
      submitTitle="Guardar contraseña"
      canSubmit={newPassword.isValid}
      isSubmitting={updatePassword.isPending}
      error={updatePassword.error}
      onSubmit={save}
    >
      <NewPasswordFields newPassword={newPassword} />
      {updatePassword.isSuccess && (
        <Notice tone="info" message="Tu contraseña quedó actualizada." />
      )}
    </AuthForm>
  );
}

function ExpiredLink() {
  return (
    <View style={styles.expired}>
      <Notice message="Este enlace no es válido o ya se usó. Pide uno nuevo desde la pantalla de recuperación." />
      <Link href={'/forgot-password' as Href} replace style={styles.link}>
        Pedir un enlace nuevo
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  expired: {
    gap: spacing.md,
  },
  link: {
    ...typography.body,
    fontFamily: fonts.bold,
    color: colors.primary,
    textAlign: 'center',
  },
});
