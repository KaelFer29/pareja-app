import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, personColors, radius, spacing, type PersonColor } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Icon } from '@/shared/ui/icon';
import { Notice } from '@/shared/ui/notice';
import { SectionHeader } from '@/shared/ui/section-header';
import { Text } from '@/shared/ui/text';
import { failureMessage } from '@/shared/utils/failure-message';
import { PERSON_COLORS } from '@/shared/utils/person-color';

import { useUpdateColor } from '../hooks';

const COLOR_NAMES: Record<PersonColor, string> = {
  brown: 'Café',
  pink: 'Rosado',
  sage: 'Salvia',
  sky: 'Celeste',
  lilac: 'Lila',
  mustard: 'Mostaza',
};

const SWATCH_SIZE = 36;
const SELECTED_BORDER_WIDTH = 3;
const TAKEN_OPACITY = 0.35;

type PersonColorCardProps = {
  userId: string;
  value: PersonColor;
  partnerColor: PersonColor | null;
  partnerName: string;
  onSaved: () => void;
};

export function PersonColorCard({
  userId,
  value,
  partnerColor,
  partnerName,
  onSaved,
}: PersonColorCardProps) {
  const updateColor = useUpdateColor();
  const [chosen, setChosen] = useState<PersonColor | null>(null);
  const [savedValue, setSavedValue] = useState(value);
  if (value !== savedValue) {
    setSavedValue(value);
    setChosen(null);
  }
  const selected = chosen ?? value;

  function choose(color: PersonColor) {
    setChosen(color);
    updateColor.mutate({ userId, color }, { onSuccess: onSaved, onError: () => setChosen(null) });
  }

  return (
    <View style={styles.section}>
      <SectionHeader title="Tu color" />
      <Card style={styles.card}>
        <Text variant="caption" tone="muted">
          Así se ven tus planes en el calendario. Los de los dos mezclan tu color con el de{' '}
          {partnerName}.
        </Text>
        <View style={styles.swatches}>
          {PERSON_COLORS.map((color) => {
            const isSelected = color === selected;
            const isTaken = color === partnerColor;
            return (
              <Pressable
                key={color}
                accessibilityRole="radio"
                accessibilityLabel={
                  isTaken ? `${COLOR_NAMES[color]}, de ${partnerName}` : COLOR_NAMES[color]
                }
                accessibilityState={{ selected: isSelected, disabled: isTaken }}
                disabled={isTaken || isSelected}
                onPress={() => choose(color)}
                style={styles.option}
              >
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: personColors[color].strong },
                    isSelected && styles.selectedSwatch,
                    isTaken && styles.takenSwatch,
                  ]}
                >
                  {isSelected && <Icon icon={Check} size={18} color={colors.surface} />}
                </View>
                <Text variant="micro" tone={isSelected ? 'default' : 'muted'}>
                  {isTaken ? partnerName : COLOR_NAMES[color]}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {updateColor.isError && <Notice message={failureMessage('No se pudo guardar tu color')} />}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md - spacing.xs,
  },
  card: {
    gap: spacing.md,
  },
  swatches: {
    flexDirection: 'row',
  },
  option: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  swatch: {
    width: SWATCH_SIZE,
    height: SWATCH_SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: SELECTED_BORDER_WIDTH,
    borderColor: colors.surface,
  },
  selectedSwatch: {
    borderColor: colors.text,
  },
  takenSwatch: {
    opacity: TAKEN_OPACITY,
  },
});
