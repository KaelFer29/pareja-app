import { useState } from 'react';

import { useSignIn } from '../hooks';
import { AuthForm } from './auth-form';
import { EmailField } from './email-field';
import { PasswordField } from './password-field';

export function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const signIn = useSignIn();

  return (
    <AuthForm
      submitTitle="Entrar"
      canSubmit={!!email.trim() && !!password}
      isSubmitting={signIn.isPending}
      error={signIn.error}
      onSubmit={() => signIn.mutate({ email: email.trim(), password })}
    >
      <EmailField value={email} onChange={setEmail} />
      <PasswordField
        label="Contraseña"
        placeholder="Tu contraseña"
        isNew={false}
        value={password}
        onChange={setPassword}
      />
    </AuthForm>
  );
}
