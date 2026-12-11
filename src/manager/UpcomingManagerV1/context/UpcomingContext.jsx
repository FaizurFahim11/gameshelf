import { createContext, useContext, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { useLoad } from '../../../hooks/useLoad';
import { getUpcoming } from '../../../api/rawgApi';
import { getWishlist } from '../../../api/wishlistApi';
import { fromRawg } from '../../../components/GameCard';
import { todayISO, addDaysISO } from '../../../utils/format';

const UpcomingContext = createContext(null);

export function UpcomingProvider({ children }) {
  const session = useSelector((s) => s.user.session);
  const [params, setParams] = useSearchParams();
  const month = params.get('month') || '';
  const from = todayISO();
  const to = addDaysISO(from, 90);

  const releases = useLoad(() => getUpcoming(from, to).then((r) => r.results.map(fromRawg)), [from, to]);
  const wishlist = useLoad(() => getWishlist(session.id), [session?.id], { skip: session?.role !== 'user' });

  // Group by month; TBA dates go last.
  const groups = useMemo(() => {
    const map = new Map();
    for (const g of releases.data || []) {
      const key = g.tba || !g.released ? 'TBA' : g.released.slice(0, 7);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(g);
    }
    const keys = [...map.keys()].sort((a, b) => (a === 'TBA' ? 1 : b === 'TBA' ? -1 : a.localeCompare(b)));
    return keys.map((k) => ({ key: k, games: map.get(k) }));
  }, [releases.data]);

  const visible = month ? groups.filter((g) => g.key === month) : groups;
  const setMonth = (m) => setParams(m ? { month: m } : {});

  return (
    <UpcomingContext.Provider value={{ releases, wishlist, groups, visible, month, setMonth, session }}>
      {children}
    </UpcomingContext.Provider>
  );
}
export const useUpcoming = () => useContext(UpcomingContext);
