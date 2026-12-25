import { formatTime } from '@/shared/utils/date';

import type { CalendarEvent, EventDraft } from './types';

export type EventFields = Omit<EventDraft, 'startsOn'> & {
  startsOn: string | null;
  isMultiDay: boolean;
};

const EMPTY: EventFields = {
  title: '',
  details: '',
  startsOn: null,
  isMultiDay: false,
  endsOn: null,
  startTime: null,
  endTime: null,
  ownerId: null,
};

export function fieldsOf(event?: CalendarEvent, initialDay: string | null = null): EventFields {
  if (!event) return { ...EMPTY, startsOn: initialDay };
  return {
    title: event.title,
    details: event.details,
    startsOn: event.starts_on,
    isMultiDay: event.ends_on !== null,
    endsOn: event.ends_on,
    startTime: event.start_time && formatTime(event.start_time),
    endTime: event.end_time && formatTime(event.end_time),
    ownerId: event.owner_id,
  };
}

export function checkFields(fields: EventFields) {
  const { title, startsOn, isMultiDay, startTime, endTime } = fields;
  const endsOn = isMultiDay ? fields.endsOn : null;
  const isSameDay = !endsOn || endsOn === startsOn;
  const endsBeforeFirstDay = !!startsOn && !!endsOn && endsOn < startsOn;
  const endsBeforeStartTime = isSameDay && !!startTime && !!endTime && endTime < startTime;
  const isComplete = title.trim() !== '' && !!startsOn && (!isMultiDay || !!endsOn);

  return {
    endsBeforeFirstDay,
    endsBeforeStartTime,
    canSave: isComplete && !endsBeforeFirstDay && !endsBeforeStartTime,
  };
}

export function draftOf({ isMultiDay, startsOn, ...fields }: EventFields): EventDraft | null {
  if (!startsOn) return null;
  return { ...fields, startsOn, endsOn: isMultiDay ? fields.endsOn : null };
}
