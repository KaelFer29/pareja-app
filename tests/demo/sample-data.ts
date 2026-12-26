import { addDays, daysBetween, parseDay, toDay } from '@/shared/utils/date';

import {
  createDatabase,
  MY_ID,
  noteRow,
  NOW,
  PARTNER_ID,
  photoRow,
  type FakeDatabase,
} from '../support/database';

const STARTS_WITH_DAY = /^\d{4}-\d{2}-\d{2}/;
const ANNIVERSARY_COLUMNS = ['date', 'started_on'];

function notes() {
  const samples = [
    ['Lista para el viaje', 'Bloqueador, cargador, polerones y la cámara.', 'yellow', PARTNER_ID],
    ['Películas pendientes', 'La del faro y la que dejamos a medias.', 'sky', MY_ID],
    ['Idea de regalo', 'Esa lámpara chica que vimos en la feria.', 'pink', MY_ID],
    ['Receta de la tía', 'Dos tazas de harina, una de azúcar y paciencia.', 'mint', PARTNER_ID],
    ['', 'Me encantó caminar sin apuro y volver con pan caliente.', 'peach', PARTNER_ID],
    ['Para el depto', 'Medir la ventana antes de comprar la cortina.', 'lilac', MY_ID],
  ];
  return samples.map(([title, content, color, author_id], index) => {
    const created_at = `2026-12-${22 - index * 2}T15:00:00Z`;
    return noteRow({
      id: `note-${index}`,
      title,
      content,
      color,
      author_id,
      pinned: index === 0,
      position: index + 1,
      created_at,
      updated_at: created_at,
    });
  });
}

type SamplePhoto = {
  file: string;
  caption: string | null;
  size: [number, number];
  by: string;
  day: string;
  extras?: string[];
};

function photos() {
  const samples: SamplePhoto[] = [
    { file: 'beach', caption: 'En la playa', size: [1600, 1000], by: MY_ID, day: '12-20' },
    { file: 'coffee', caption: 'Café de domingo', size: [1200, 1600], by: MY_ID, day: '12-13' },
    {
      file: 'mountain',
      caption: 'Fin de semana largo',
      size: [1600, 1200],
      by: PARTNER_ID,
      day: '12-06',
      extras: ['flowers', 'lake', 'night'],
    },
    { file: 'flowers', caption: null, size: [1000, 1000], by: PARTNER_ID, day: '12-05' },
    {
      file: 'lake',
      caption: 'Una tarde larga en el lago',
      size: [900, 1600],
      by: MY_ID,
      day: '12-03',
    },
    {
      file: 'night',
      caption: 'El centro de noche',
      size: [1600, 900],
      by: PARTNER_ID,
      day: '11-22',
    },
  ];
  return samples.map(({ file, caption, size: [width, height], by, day, extras = [] }) =>
    photoRow({
      id: `photo-${file}`,
      storage_path: `couple-1/${file}.jpg`,
      caption,
      width,
      height,
      uploaded_by: by,
      created_at: `2026-${day}T20:00:00Z`,
      updated_at: `2026-${day}T20:00:00Z`,
      collage: extras.map((extra, index) => ({
        id: `photo-${file}-${extra}`,
        storage_path: `couple-1/${extra}.jpg`,
        position: index + 1,
      })),
    }),
  );
}

function dateMover(days: number) {
  const copies = new Map<object, unknown>();

  function moveObject(source: object) {
    const copy: Record<string, unknown> = {};
    copies.set(source, copy);
    for (const [column, value] of Object.entries(source)) {
      copy[column] = ANNIVERSARY_COLUMNS.includes(column) ? value : move(value);
    }
    return copy;
  }

  function move(value: unknown): unknown {
    if (typeof value === 'string' && STARTS_WITH_DAY.test(value)) {
      const day = parseDay(value.slice(0, 10));
      return toDay(addDays(day, days)) + value.slice(10);
    }
    if (Array.isArray(value)) return value.map(move);
    if (typeof value !== 'object' || value === null) return value;
    return copies.get(value) ?? moveObject(value);
  }

  return move;
}

export function createDemoDatabase(today = new Date()) {
  const database = { ...createDatabase(), notes: notes(), photos: photos() };
  const moveDates = dateMover(daysBetween(NOW, today));
  return moveDates(database) as FakeDatabase;
}
