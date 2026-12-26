import { alertFailure } from '@/shared/ui/alert-failure';
import { QueryState } from '@/shared/ui/query-state';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { personTape } from '@/shared/utils/person-tape';

import { useNotes, useReorderNotes } from '../hooks';
import { DottedPage } from './dotted-page';
import { EmptyNotes } from './empty-notes';
import { NoteBoard } from './note-board';

type NoteListProps = {
  coupleId: string;
  userId: string;
  people: CouplePeople;
  authorName: (authorId: string | null) => string;
};

export function NoteList({ coupleId, userId, people, authorName }: NoteListProps) {
  const notes = useNotes(coupleId);
  const reorder = useReorderNotes(coupleId);

  function saveOrder(ids: string[]) {
    reorder.mutate(ids, { onError: () => alertFailure('No se pudo guardar el orden') });
  }

  return (
    <QueryState query={notes} errorTitle="No se pudieron cargar las notas">
      {(items) => (
        <DottedPage>
          {items.length === 0 ? (
            <EmptyNotes tape={personTape(people, userId)} />
          ) : (
            <NoteBoard
              notes={items}
              people={people}
              authorName={authorName}
              onReorder={saveOrder}
              refreshing={notes.isRefetching}
              onRefresh={() => notes.refetch()}
            />
          )}
        </DottedPage>
      )}
    </QueryState>
  );
}
