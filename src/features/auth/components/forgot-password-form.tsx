import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Notice } from '@/shared/ui/notice';
import { Text } from '@/shared/ui/text';

import { useRequestPasswordReset } from '../hooks';
import { AuthForm } from './auth-form';
import { EmailField } from './email-field';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const reset = useRequestPasswordReset();

  if (reset.isSuccess) {
    return (
      <View style={styles.sent}>
        <Notice
          tone="info"
          message="Te enviamos un correo para restablecer tu contraseña. Abre el enlace desde este teléfono."
        />
      </View>
    );
  }

  return (
    <AuthForm
      submitTitle="Enviar enlace"
      canSubmit={!!email.trim()}
      isSubmitting={reset.isPending}
      error={reset.error}
      onSubmit={() => reset.mutate({ email: email.trim() })}
    >
      <Text tone="muted">
        Escribe el correo de tu cuenta. Te enviaremos un enlace para elegir una contraseña nueva.
      </Text>
      <EmailField value={email} onChange={setEmail} />
    </AuthForm>
  );
}

const styles = StyleSheet.create({
  sent: {
    gap: spacing.md,
  },
});
