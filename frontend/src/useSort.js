import { useState } from 'react';

// Click a column: first asc, click again: desc
export function useSort(initialKey) {
  const [sort, setSort] = useState({ sortBy: initialKey, order: 'asc' });
  const toggle = (key) =>
    setSort((s) => ({ sortBy: key, order: s.sortBy === key && s.order === 'asc' ? 'desc' : 'asc' }));
  return [sort, toggle];
}
