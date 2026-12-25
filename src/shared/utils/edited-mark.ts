const SAME_WRITE_MS = 1000;

type Dated = { created_at: string; updated_at: string };

function wasEdited({ created_at, updated_at }: Dated) {
  return new Date(updated_at).getTime() - new Date(created_at).getTime() > SAME_WRITE_MS;
}

export function withEditedMark(text: string, row: Dated) {
  return wasEdited(row) ? `${text} · editada` : text;
}
