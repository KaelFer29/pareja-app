import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { DateField } from '@/shared/ui/date-field';
import { Notice } from '@/shared/ui/notice';
import { startOfToday } from '@/shared/utils/date';
import { failureMessage } from '@/shared/utils/failure-message';

import { useUpdateStartedOn } from '../hooks';

type StartedOnFieldProps = {
  coupleId: string;
  startedOn: string | null;
  label?: string;
};

export function StartedOnField({ coupleId, startedOn, label }: StartedOnFieldProps) {
  const updateStartedOn = useUpdateStartedOn();

  return (
    <View style={styles.container}>
      <DateField
        label={label}
        value={startedOn}
        placeholder="Elige la fecha"
        maximumDate={startOfToday()}
        onChange={(day) => updateStartedOn.mutate({ coupleId, startedOn: day })}
      />
      {updateStartedOn.isError && (
        <Notice message={failureMessage('No se pudo guardar la fecha')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
});
