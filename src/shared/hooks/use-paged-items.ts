import { useState } from 'react';

export function usePagedItems<T>(items: T[], pageSize: number) {
  const [limit, setLimit] = useState(pageSize);

  return {
    visible: items.slice(0, limit),
    remaining: Math.max(0, items.length - limit),
    expanded: limit > pageSize,
    showMore: () => setLimit(limit + pageSize),
    showLess: () => setLimit(pageSize),
  };
}
