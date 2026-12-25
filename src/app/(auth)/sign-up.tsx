import { AuthFooterLink } from '@/features/auth/components/auth-footer-link';
import { AuthScreen } from '@/features/auth/components/auth-screen';
import { SignUpForm } from '@/features/auth/components/sign-up-form';

export default function SignUpScreen() {
  return (
    <AuthScreen title="Crea tu cuenta" subtitle="Después podrás vincularte con tu pareja.">
      <SignUpForm />
      <AuthFooterLink question="¿Ya tienes cuenta?" action="Inicia sesión" href="/sign-in" />
    </AuthScreen>
  );
}
