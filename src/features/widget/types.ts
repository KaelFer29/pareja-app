import type { Swatch } from '@/shared/theme';
import type { AgendaItem } from '@/shared/utils/agenda';
import type { PetMood, PetStage } from '@/shared/utils/pet';

export type WidgetPhoto = {
  id: string;
  url: string;
  caption: string | null;
  authorName: string | null;
  createdAt: string;
};

export type WidgetCouple = {
  startedOn: string | null;
  myName: string;
  partnerName: string;
};

export type WidgetAgendaItem = AgendaItem & {
  date: Date;
  daysLeft: number;
};

export type WidgetPet = {
  name: string;
  mood: PetMood;
  stage: PetStage;
  level: number;
  streak: number;
  caredToday: boolean;
};

export type WidgetNextDate = {
  id: string;
  title: string;
  date: Date;
  daysLeft: number;
  years: number | null;
};

export type WidgetTodo = {
  id: string;
  content: string;
  swatch: Swatch;
  due: { label: string; tone: Swatch } | null;
};

export type WidgetTodos = {
  stage: PetStage;
  total: number;
  todos: WidgetTodo[];
  doneThisMonth: number;
};
