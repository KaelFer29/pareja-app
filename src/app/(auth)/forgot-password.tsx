import { AuthFooterLink } from '@/features/auth/components/auth-footer-link';
import { AuthScreen } from '@/features/auth/components/auth-screen';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';

export default function ForgotPasswordScreen() {
  return (
    <AuthScreen title="Recuperar acceso" subtitle="Te ayudamos a elegir una contraseña nueva.">
      <ForgotPasswordForm />
      <AuthFooterLink question="¿Ya la recordaste?" action="Volver a entrar" href="/sign-in" />
    </AuthScreen>
  );
}
