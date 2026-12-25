import * as Haptics from 'expo-haptics';
import { NotebookPen } from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import { spacing } from '@/shared/theme';
import { alertFailure } from '@/shared/ui/alert-failure';
import { EmptyState } from '@/shared/ui/empty-state';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { QueryState } from '@/shared/ui/query-state';

import { useNotes, useReorderNotes } from '../hooks';
import type { Note } from '../types';
import { StickyNote } from './sticky-note';

const COLUMNS = 2;

type NoteListProps = {
  coupleId: string;
  authorNames: Record<string, string>;
};

export function NoteList({ coupleId, authorNames }: NoteListProps) {
  const notes = useNotes(coupleId);

  return (
    <QueryState query={notes} errorTitle="No se pudieron cargar las notas">
      {(items) =>
        items.length === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="Aún no hay notas"
            description="Pega la primera con el botón + para compartirla con tu pareja."
          />
        ) : (
          <NoteBoard
            coupleId={coupleId}
            notes={items}
            authorNames={authorNames}
            refreshing={notes.isRefetching}
            onRefresh={() => notes.refetch()}
          />
        )
      }
    </QueryState>
  );
}

function pinnedFirst(notes: Note[]) {
  return [...notes.filter((note) => note.pinned), ...notes.filter((note) => !note.pinned)];
}

type NoteBoardProps = NoteListProps & {
  notes: Note[];
  refreshing: boolean;
  onRefresh: () => void;
};

function NoteBoard({ coupleId, notes, authorNames, refreshing, onRefresh }: NoteBoardProps) {
  const reorder = useReorderNotes(coupleId);
  const scrollableRef = useAnimatedRef<Animated.ScrollView>();

  function saveOrder(ordered: Note[]) {
    const ids = pinnedFirst(ordered).map((note) => note.id);
    if (ids.join() === notes.map((note) => note.id).join()) return;
    reorder.mutate(ids, { onError: () => alertFailure('No se pudo guardar el orden') });
  }

  return (
    <GestureHandlerRootView style={styles.wrap}>
      <Animated.ScrollView
        ref={scrollableRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(refreshing, onRefresh)}
      >
        <Sortable.Grid
          data={notes}
          keyExtractor={(note) => note.id}
          renderItem={({ item }) => (
            <StickyNote note={item} authorName={authorNames[item.author_id ?? ''] ?? 'Alguien'} />
          )}
          columns={COLUMNS}
          rowGap={spacing.md}
          columnGap={spacing.md}
          scrollableRef={scrollableRef}
          activeItemScale={1.05}
          inactiveItemOpacity={0.85}
          onDragStart={() => Haptics.selectionAsync()}
          onDragEnd={({ data }) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            saveOrder(data);
          }}
        />
      </Animated.ScrollView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 3,
  },
});
