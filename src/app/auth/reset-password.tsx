import { AuthScreen } from '@/features/auth/components/auth-screen';
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export default function ResetPasswordScreen() {
  return (
    <AuthScreen title="Nueva contraseña" subtitle="Elige una contraseña que solo tú conozcas.">
      <ResetPasswordForm />
    </AuthScreen>
  );
}
