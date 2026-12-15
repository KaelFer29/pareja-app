import { daysBetween, toLocal, type LocalMoment } from './clock.ts';
import { UNKNOWN_ACTOR, type Member } from './feed.ts';
import { layoutNote, type NoteLayout } from './note-layout.ts';

export const PHOTO_LIMIT = 3;
const REPLY_MAX_CHARACTERS = 180;

export type NoteRow = {
  title: string;
  content: string;
  author_id: string | null;
  created_at: string;
};

export type ReplyRow = Omit<NoteRow, 'title'>;

export type PhotoInput = {
  url: string;
  caption: string | null;
  created_at: string;
};

export type NotesPhotosInput = {
  now: Date;
  members: Member[];
  note: NoteRow | null;
  replyCount: number;
  lastReply: ReplyRow | null;
  photos: PhotoInput[];
};

type Authored = {
  author: string;
  at: string;
  days_ago: number;
};

export type FeedNote = Authored &
  NoteLayout & {
    title: string;
    reply_count: number;
    last_reply: (Authored & { content: string }) | null;
  };

export type NotesPhotosFeed = {
  generated_at: string;
  names: string | null;
  note: FeedNote | null;
  photos: { url: string; caption: string | null; date: string }[];
};

function authored(
  row: Pick<NoteRow, 'author_id' | 'created_at'>,
  members: Member[],
  today: LocalMoment,
): Authored {
  const created = toLocal(new Date(row.created_at));
  return {
    author: members.find((member) => member.userId === row.author_id)?.name || UNKNOWN_ACTOR,
    at: created.iso,
    days_ago: daysBetween(created.day, today.day),
  };
}

function replyText(content: string) {
  const characters = Array.from(content.trim().replace(/\s+/g, ' '));
  if (characters.length <= REPLY_MAX_CHARACTERS) return characters.join('');
  return `${characters.slice(0, REPLY_MAX_CHARACTERS).join('').trimEnd()}…`;
}

function feedNote(input: NotesPhotosInput, note: NoteRow, today: LocalMoment): FeedNote {
  const { lastReply, members } = input;
  const title = note.title.trim();
  return {
    title,
    ...authored(note, members, today),
    ...layoutNote({ title, content: note.content.trim(), hasReply: lastReply !== null }),
    reply_count: input.replyCount,
    last_reply: lastReply && {
      ...authored(lastReply, members, today),
      content: replyText(lastReply.content),
    },
  };
}

export function buildNotesPhotos(input: NotesPhotosInput): NotesPhotosFeed {
  const today = toLocal(input.now);
  const names = input.members.map((member) => member.name).filter(Boolean);
  return {
    generated_at: today.iso,
    names: names.length > 0 ? names.join(' y ') : null,
    note: input.note && feedNote(input, input.note, today),
    photos: input.photos.map(({ url, caption, created_at }) => ({
      url,
      caption: caption?.trim() || null,
      date: toLocal(new Date(created_at)).day,
    })),
  };
}
