import { Notice } from '@/shared/ui/notice';

import type { NewPassword } from '../use-new-password';
import { PasswordField } from './password-field';

export function NewPasswordFields({ newPassword }: { newPassword: NewPassword }) {
  return (
    <>
      <PasswordField
        label="Nueva contraseña"
        placeholder="Al menos 6 caracteres"
        value={newPassword.password}
        onChange={newPassword.setPassword}
      />
      <PasswordField
        label="Confirmar contraseña"
        placeholder="Repite la contraseña"
        value={newPassword.confirmation}
        onChange={newPassword.setConfirmation}
      />
      {newPassword.hasMismatch && <Notice message="Las contraseñas no coinciden." />}
    </>
  );
}
