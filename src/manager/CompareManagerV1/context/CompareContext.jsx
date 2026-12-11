import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getGame } from '../../../api/rawgApi';
import { useCompare } from '../../../hooks/useCompare';

const CompareContext = createContext(null);

// The URL (?ids=) is the source of truth, so a comparison can be shared.
// Each column loads on its own; one failing id shows an error only in its column.
export function CompareProvider({ children }) {
  const [params, setParams] = useSearchParams();
  const { items } = useCompare();
  // Step 1: read up to 3 numeric ids from ?ids=
  const urlIds = (params.get('ids') || '').split(',').map((s) => s.trim()).filter((s) => /^\d+$/.test(s)).slice(0, 3);
  const key = urlIds.join(',');
  const [columns, setColumns] = useState({});

  // No ids in the URL: fall back to the tray.
  useEffect(() => {
    if (!key && items.length) setParams({ ids: items.map((g) => g.gameId).join(',') }, { replace: true });
  }, [key, items, setParams]);

  const load = useCallback((id) => {
    setColumns((c) => ({ ...c, [id]: { loading: true } }));
    getGame(id)
      .then((game) => setColumns((c) => ({ ...c, [id]: { game } })))
      .catch((err) => setColumns((c) => ({ ...c, [id]: { error: err.status === 404 ? 'Game not found.' : err.message } })));
  }, []);

  useEffect(() => {
    urlIds.forEach((id) => load(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const removeId = (id) => setParams({ ids: urlIds.filter((x) => x !== String(id)).join(',') });

  return (
    <CompareContext.Provider value={{ ids: urlIds, columns, retry: load, removeId }}>
      {children}
    </CompareContext.Provider>
  );
}
export const useCompareView = () => useContext(CompareContext);
