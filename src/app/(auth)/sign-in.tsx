import type { Href } from 'expo-router';

import { AuthFooterLink } from '@/features/auth/components/auth-footer-link';
import { AuthScreen } from '@/features/auth/components/auth-screen';
import { SignInForm } from '@/features/auth/components/sign-in-form';

export default function SignInScreen() {
  return (
    <AuthScreen title="Pareja" subtitle="Su espacio para compartir lo de todos los días.">
      <SignInForm />
      <AuthFooterLink
        question="¿Olvidaste tu contraseña?"
        action="Recupérala aquí"
        href={'/forgot-password' as Href}
      />
      <AuthFooterLink question="¿No tienes cuenta?" action="Créala aquí" href="/sign-up" />
    </AuthScreen>
  );
}
