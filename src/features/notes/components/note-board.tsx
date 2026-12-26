import * as Haptics from 'expo-haptics';
import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedRef, type AnimatedRef } from 'react-native-reanimated';
import Sortable from 'react-native-sortables';

import { spacing } from '@/shared/theme';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { personTape } from '@/shared/utils/person-tape';

import type { Note } from '../types';
import { PinnedNote } from './pinned-note';
import { StickyNote } from './sticky-note';

const LOOSE_COLUMNS = 2;

type NoteBoardProps = {
  notes: Note[];
  people: CouplePeople;
  authorName: (authorId: string | null) => string;
  onReorder: (ids: string[]) => void;
  refreshing: boolean;
  onRefresh: () => void;
};

export function NoteBoard({
  notes,
  people,
  authorName,
  onReorder,
  refreshing,
  onRefresh,
}: NoteBoardProps) {
  const scrollableRef = useAnimatedRef<Animated.ScrollView>();
  const pinned = notes.filter((note) => note.pinned);
  const loose = notes.filter((note) => !note.pinned);

  function save(ordered: Note[]) {
    const ids = ordered.map((note) => note.id);
    if (ids.join() !== [...pinned, ...loose].map((note) => note.id).join()) onReorder(ids);
  }

  return (
    <GestureHandlerRootView style={styles.wrap}>
      <Animated.ScrollView
        ref={scrollableRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(refreshing, onRefresh)}
      >
        <NoteGroup
          notes={pinned}
          columns={1}
          scrollableRef={scrollableRef}
          onDrop={(ordered) => save([...ordered, ...loose])}
          renderNote={(note) => <PinnedNote note={note} authorName={authorName(note.author_id)} />}
        />
        <NoteGroup
          notes={loose}
          columns={LOOSE_COLUMNS}
          scrollableRef={scrollableRef}
          onDrop={(ordered) => save([...pinned, ...ordered])}
          renderNote={(note) => (
            <StickyNote
              note={note}
              authorName={authorName(note.author_id)}
              tape={personTape(people, note.author_id)}
            />
          )}
        />
      </Animated.ScrollView>
    </GestureHandlerRootView>
  );
}

type NoteGroupProps = {
  notes: Note[];
  columns: number;
  scrollableRef: AnimatedRef<Animated.ScrollView>;
  onDrop: (ordered: Note[]) => void;
  renderNote: (note: Note) => ReactElement;
};

function NoteGroup({ notes, columns, scrollableRef, onDrop, renderNote }: NoteGroupProps) {
  if (notes.length === 0) return null;

  return (
    <Sortable.Grid
      data={notes}
      keyExtractor={(note) => note.id}
      renderItem={({ item }) => renderNote(item)}
      columns={columns}
      rowGap={spacing.lg}
      columnGap={spacing.md}
      scrollableRef={scrollableRef}
      activeItemScale={1.05}
      inactiveItemOpacity={1}
      onDragStart={() => Haptics.selectionAsync()}
      onDragEnd={({ data }) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onDrop(data);
      }}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  content: {
    gap: spacing.lg + spacing.xs,
    paddingTop: spacing.lg,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: spacing.xl * 3,
  },
});
