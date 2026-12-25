import { TextField } from '@/shared/ui/text-field';

type PasswordFieldProps = {
  label: string;
  placeholder: string;
  isNew?: boolean;
  value: string;
  onChange: (password: string) => void;
};

export function PasswordField({
  label,
  placeholder,
  isNew = true,
  value,
  onChange,
}: PasswordFieldProps) {
  return (
    <TextField
      label={label}
      placeholder={placeholder}
      secureTextEntry
      autoComplete={isNew ? 'new-password' : 'current-password'}
      value={value}
      onChangeText={onChange}
    />
  );
}
