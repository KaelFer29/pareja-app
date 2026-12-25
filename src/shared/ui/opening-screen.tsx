import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useOpeningPatience } from '@/shared/hooks/use-opening-patience';
import { spacing } from '@/shared/theme';

import { Screen } from './screen';
import { ErrorState, LoadingState } from './states';

type OpeningScreenProps = {
  hasFailed?: boolean;
  onRetry: () => void;
  footer?: ReactNode;
};

export function OpeningScreen({ hasFailed = false, onRetry, footer }: OpeningScreenProps) {
  const { isTakingLong, waitAgain } = useOpeningPatience();
  const hasProblem = hasFailed || isTakingLong;

  function retry() {
    waitAgain();
    onRetry();
  }

  return (
    <Screen>
      <View style={styles.center}>
        {hasProblem ? (
          <ErrorState title="No se pudo cargar tu información" onRetry={retry} prominent />
        ) : (
          <LoadingState />
        )}
      </View>
      {hasProblem && <View style={styles.footer}>{footer}</View>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  footer: {
    paddingBottom: spacing.md,
  },
});
