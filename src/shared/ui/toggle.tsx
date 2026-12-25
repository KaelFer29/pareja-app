import { Switch } from 'react-native';

import { colors } from '@/shared/theme';

type ToggleProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
};

export function Toggle({ value, onChange, disabled }: ToggleProps) {
  return (
    <Switch
      value={value}
      onValueChange={onChange}
      disabled={disabled}
      trackColor={{ true: colors.primary, false: colors.border }}
      thumbColor={colors.surface}
    />
  );
}
