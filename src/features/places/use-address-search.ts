import { useState } from 'react';

import { getKnownLocation } from './location';
import { searchAddress, type AddressResult } from './search';

const MIN_LETTERS = 3;

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; results: AddressResult[] }
  | { status: 'error' };

export function useAddressSearch(onSelect: (result: AddressResult) => void) {
  const [query, setQuery] = useState('');
  const [state, setState] = useState<SearchState>({ status: 'idle' });

  async function search() {
    if (query.trim().length < MIN_LETTERS) return;
    setState({ status: 'loading' });
    try {
      const near = await getKnownLocation().catch(() => null);
      setState({ status: 'done', results: await searchAddress(query, near) });
    } catch {
      setState({ status: 'error' });
    }
  }

  function close(text: string) {
    setQuery(text);
    setState({ status: 'idle' });
  }

  function select(result: AddressResult) {
    close(result.name);
    onSelect(result);
  }

  return { query, setQuery, state, search, clear: () => close(''), select };
}
