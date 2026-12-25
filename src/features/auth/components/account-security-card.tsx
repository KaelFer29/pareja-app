import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Notice } from '@/shared/ui/notice';
import { SectionHeader } from '@/shared/ui/section-header';
import { Text } from '@/shared/ui/text';

import { getAuthErrorMessage } from '../errors';
import { useUpdateEmail, useUpdatePassword } from '../hooks';
import { useNewPassword } from '../use-new-password';
import { EmailField } from './email-field';
import { NewPasswordFields } from './new-password-fields';

type AccountSecurityCardProps = {
  currentEmail: string;
};

export function AccountSecurityCard({ currentEmail }: AccountSecurityCardProps) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Cuenta y seguridad" />
      <Card style={styles.card}>
        <EmailChange currentEmail={currentEmail} />
        <View style={styles.divider} />
        <PasswordChange />
      </Card>
    </View>
  );
}

function EmailChange({ currentEmail }: AccountSecurityCardProps) {
  const [email, setEmail] = useState(currentEmail);
  const updateEmail = useUpdateEmail();
  const trimmed = email.trim();
  const hasChanged = trimmed.toLowerCase() !== currentEmail.toLowerCase();

  return (
    <>
      <Text variant="bodyStrong">Cambiar correo</Text>
      <Text variant="caption" tone="muted">
        Te enviaremos un enlace al correo nuevo para confirmarlo.
      </Text>
      <EmailField value={email} onChange={setEmail} />
      {updateEmail.isError && <Notice message={getAuthErrorMessage(updateEmail.error)} />}
      {updateEmail.isSuccess && (
        <Notice
          tone="info"
          message="Revisa el correo nuevo y confirma el cambio. Hasta entonces sigue valiendo el actual."
        />
      )}
      <Button
        title="Actualizar correo"
        onPress={() => updateEmail.mutate({ email: trimmed })}
        loading={updateEmail.isPending}
        disabled={!hasChanged || !trimmed}
      />
    </>
  );
}

function PasswordChange() {
  const newPassword = useNewPassword();
  const updatePassword = useUpdatePassword();

  return (
    <>
      <Text variant="bodyStrong">Cambiar contraseña</Text>
      <NewPasswordFields newPassword={newPassword} />
      {updatePassword.isError && <Notice message={getAuthErrorMessage(updatePassword.error)} />}
      {updatePassword.isSuccess && (
        <Notice tone="info" message="Tu contraseña quedó actualizada." />
      )}
      <Button
        title="Actualizar contraseña"
        onPress={() =>
          updatePassword.mutate(
            { password: newPassword.password },
            { onSuccess: () => newPassword.clear() },
          )
        }
        loading={updatePassword.isPending}
        disabled={!newPassword.isValid}
      />
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md - spacing.xs,
  },
  card: {
    gap: spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
});
