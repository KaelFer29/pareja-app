import { Search, X } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Notice } from '@/shared/ui/notice';
import { failureMessage } from '@/shared/utils/failure-message';

import type { AddressResult } from '../search';
import { useAddressSearch } from '../use-address-search';
import { AddressResults } from './address-results';

type PlaceSearchProps = {
  onSelect: (result: AddressResult) => void;
};

export function PlaceSearch({ onSelect }: PlaceSearchProps) {
  const { query, setQuery, state, search, clear, select } = useAddressSearch(onSelect);

  return (
    <View style={styles.container}>
      <View style={styles.field}>
        <Icon icon={Search} size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={search}
          placeholder="Busca una dirección o un lugar"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          returnKeyType="search"
          autoCorrect={false}
          style={styles.input}
        />
        {state.status === 'loading' && <ActivityIndicator color={colors.primary} />}
        {state.status !== 'loading' && query.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Borrar búsqueda"
            onPress={clear}
            hitSlop={8}
          >
            <Icon icon={X} size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
      {state.status === 'error' && <Notice message={failureMessage('No se pudo buscar')} />}
      {state.status === 'done' && <AddressResults results={state.results} onSelect={select} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md - spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  input: {
    ...typography.body,
    flex: 1,
    color: colors.text,
    paddingVertical: spacing.sm + spacing.xxs,
  },
});
