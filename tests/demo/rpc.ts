import { MY_ID, photoRow, type FakeDatabase, type Row } from '../support/database';

type Rpc = (database: FakeDatabase, args: Row) => unknown;

const RPCS: Record<string, Rpc> = {
  storage_usage: (database) => database.storage_usage[0].bytes,
  reorder_notes: (database, { ordered_ids }) => {
    const ids = ordered_ids as string[];
    for (const note of database.notes) note.position = ids.indexOf(String(note.id)) + 1;
  },
  share_photos: (database, args) => {
    const paths = (args.photo_ids as string[]).map((id) => ({
      id,
      storage_path: `${args.target_couple_id}/${id}.jpg`,
    }));
    const [cover, ...extras] = paths;
    const now = new Date().toISOString();
    database.photos.push(
      photoRow({
        ...cover,
        caption: String(args.photo_caption) || null,
        width: Number(args.cover_width),
        height: Number(args.cover_height),
        uploaded_by: MY_ID,
        created_at: now,
        updated_at: now,
        collage: extras.map((extra, index) => ({ ...extra, position: index + 1 })),
      }),
    );
  },
  care_for_pet: (database, { action, local_day }) =>
    Object.assign(database.pets[0], {
      last_action: action,
      last_actor: MY_ID,
      last_care_on: local_day,
      updated_at: new Date().toISOString(),
    }),
};

export function runRpc(database: FakeDatabase, name: string, args: Row) {
  return RPCS[name]?.(database, args) ?? null;
}
