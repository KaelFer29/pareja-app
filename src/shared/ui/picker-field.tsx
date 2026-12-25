import DateTimePicker from '@react-native-community/datetimepicker';
import type { LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';

import { Button } from './button';
import { Icon } from './icon';
import { Text } from './text';

const IS_IOS = Platform.OS === 'ios';
const IOS_DISPLAY = { date: 'inline', time: 'spinner' } as const;

type Picker = {
  mode: 'date' | 'time';
  value: Date;
  is24Hour?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
};

type PickerFieldProps = {
  icon: LucideIcon;
  text: string | null;
  placeholder: string;
  label?: string;
  picker: Picker;
  onPick: (date: Date) => void;
  accessory?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function PickerField({
  icon,
  text,
  placeholder,
  label,
  picker,
  onPick,
  accessory,
  style,
}: PickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text variant="caption" tone="muted" style={styles.label}>
          {label}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [styles.input, (pressed || isOpen) && styles.active]}
      >
        <Icon icon={icon} size={20} color={colors.accent} />
        <Text tone={text ? 'default' : 'muted'} style={styles.text}>
          {text ?? placeholder}
        </Text>
        {accessory}
      </Pressable>
      {isOpen && (
        <>
          <DateTimePicker
            {...picker}
            display={IS_IOS ? IOS_DISPLAY[picker.mode] : 'default'}
            accentColor={colors.primary}
            onValueChange={(_event, date) => {
              if (!IS_IOS) close();
              onPick(date);
            }}
            onDismiss={close}
          />
          {IS_IOS && <Button title="Listo" variant="secondary" onPress={close} />}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs + spacing.xxs,
  },
  label: {
    marginLeft: spacing.xs,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + spacing.xxs,
    minHeight: 52,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  active: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  text: {
    flex: 1,
  },
});
