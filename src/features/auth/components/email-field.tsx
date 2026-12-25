import { TextField } from '@/shared/ui/text-field';

type EmailFieldProps = {
  value: string;
  onChange: (email: string) => void;
};

export function EmailField({ value, onChange }: EmailFieldProps) {
  return (
    <TextField
      label="Correo"
      placeholder="tu@correo.com"
      autoCapitalize="none"
      autoComplete="email"
      keyboardType="email-address"
      value={value}
      onChangeText={onChange}
    />
  );
}
