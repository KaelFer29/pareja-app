import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { addMonths, formatMonthYear } from '@/shared/utils/date';

import { IconButton } from './icon-button';
import { Text } from './text';

const BUTTON_SIZE = 36;

type MonthStepperProps = {
  month: Date;
  onChange: (month: Date) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
};

export function MonthStepper({
  month,
  onChange,
  canGoBack = true,
  canGoForward = true,
}: MonthStepperProps) {
  return (
    <View style={styles.header}>
      <IconButton
        icon={ChevronLeft}
        size={BUTTON_SIZE}
        accessibilityLabel="Mes anterior"
        disabled={!canGoBack}
        onPress={() => onChange(addMonths(month, -1))}
      />
      <Text variant="heading" align="center" style={styles.month}>
        {formatMonthYear(month)}
      </Text>
      <IconButton
        icon={ChevronRight}
        size={BUTTON_SIZE}
        accessibilityLabel="Mes siguiente"
        disabled={!canGoForward}
        onPress={() => onChange(addMonths(month, 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  month: {
    flex: 1,
  },
});
