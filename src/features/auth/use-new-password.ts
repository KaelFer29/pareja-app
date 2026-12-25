import { useState } from 'react';

const MIN_LENGTH = 6;

export function useNewPassword() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  return {
    password,
    confirmation,
    setPassword,
    setConfirmation,
    hasMismatch: confirmation.length > 0 && password !== confirmation,
    isValid: password.length >= MIN_LENGTH && password === confirmation,
    clear() {
      setPassword('');
      setConfirmation('');
    },
  };
}

export type NewPassword = ReturnType<typeof useNewPassword>;
