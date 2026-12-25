import { Check, Pencil } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { alertFailure } from '@/shared/ui/alert-failure';
import { Icon } from '@/shared/ui/icon';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';
import { TextField } from '@/shared/ui/text-field';

import { useRenamePet } from '../hooks';
import type { Pet } from '../types';

export function PetName({ pet }: { pet: Pet }) {
  const rename = useRenamePet();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(pet.name);

  function save() {
    if (name.trim() === '' || name.trim() === pet.name) {
      setEditing(false);
      setName(pet.name);
      return;
    }
    rename.mutate(
      { coupleId: pet.couple_id, name },
      {
        onSuccess: () => setEditing(false),
        onError: () => alertFailure('No se pudo cambiar el nombre'),
      },
    );
  }

  if (!editing) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cambiar nombre"
        onPress={() => setEditing(true)}
        style={styles.name}
        hitSlop={8}
      >
        <Text variant="title">{pet.name}</Text>
        <Icon icon={Pencil} size={16} color={colors.textMuted} />
      </Pressable>
    );
  }

  return (
    <View style={styles.editor}>
      <View style={styles.field}>
        <TextField
          value={name}
          onChangeText={setName}
          maxLength={24}
          autoFocus
          autoCapitalize="words"
          onSubmitEditing={save}
          returnKeyType="done"
        />
      </View>
      <IconButton
        icon={Check}
        tone="primary"
        accessibilityLabel="Guardar nombre"
        onPress={save}
        disabled={rename.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  name: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  editor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'stretch',
  },
  field: {
    flex: 1,
  },
});
