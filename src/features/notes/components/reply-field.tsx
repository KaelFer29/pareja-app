import { TextArea } from '@/shared/ui/text-area';

type ReplyFieldProps = {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (text: string) => void;
};

export function ReplyField({ label, placeholder, value, onChange }: ReplyFieldProps) {
  return (
    <TextArea
      label={label}
      placeholder={placeholder}
      value={value}
      onChangeText={onChange}
      maxLength={2000}
      minHeight={72}
    />
  );
}
