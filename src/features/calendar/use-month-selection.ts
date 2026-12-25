import { useState } from 'react';

import { parseDay, startOfMonth, startOfToday, toDay } from '@/shared/utils/date';

function isSameMonth(a: Date, b: Date) {
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
}

export function useMonthSelection() {
  const today = startOfToday();
  const [month, setMonth] = useState(() => startOfMonth(today));
  const [selectedDay, setSelectedDay] = useState(() => toDay(today));

  function selectDay(day: string) {
    setSelectedDay(day);
    const date = parseDay(day);
    if (!isSameMonth(date, month)) setMonth(startOfMonth(date));
  }

  function changeMonth(next: Date) {
    setMonth(next);
    setSelectedDay(toDay(isSameMonth(next, today) ? today : next));
  }

  return { month, selectedDay, selectDay, changeMonth };
}
