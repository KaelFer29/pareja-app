import { MailCheck } from 'lucide-react-native';
import { useState } from 'react';

import { EmptyState } from '@/shared/ui/empty-state';
import { TextField } from '@/shared/ui/text-field';

import { useSignUp } from '../hooks';
import { AuthForm } from './auth-form';
import { EmailField } from './email-field';
import { PasswordField } from './password-field';

export function SignUpForm() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const signUp = useSignUp();
  const account = { displayName: displayName.trim(), email: email.trim(), password };

  if (signUp.data?.needsEmailConfirmation) {
    return (
      <EmptyState
        icon={MailCheck}
        title="Revisa tu correo"
        description={`Te enviamos un enlace a ${account.email}. Ábrelo para confirmar tu cuenta y luego inicia sesión.`}
      />
    );
  }

  return (
    <AuthForm
      submitTitle="Crear cuenta"
      canSubmit={Object.values(account).every(Boolean)}
      isSubmitting={signUp.isPending}
      error={signUp.error}
      onSubmit={() => signUp.mutate(account)}
    >
      <TextField
        label="Tu nombre"
        placeholder="Como te llama tu pareja"
        autoComplete="name"
        maxLength={40}
        value={displayName}
        onChangeText={setDisplayName}
      />
      <EmailField value={email} onChange={setEmail} />
      <PasswordField
        label="Contraseña"
        placeholder="Mínimo 6 caracteres"
        value={password}
        onChange={setPassword}
      />
    </AuthForm>
  );
}
