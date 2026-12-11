import { createContext, useContext } from 'react';
import { useLoad } from '../../../hooks/useLoad';
import { getFeatured } from '../../../api/featuredApi';
import { getTrending, getNewThisMonth } from '../../../api/rawgApi';
import { fromRawg } from '../../../components/GameCard';

const HomeContext = createContext(null);

// Each row loads on its own, so one failing source never blanks the page.
export function HomeProvider({ children }) {
  const featured = useLoad(() => getFeatured(), []);
  const trending = useLoad(() => getTrending().then((r) => r.results.map(fromRawg)), []);
  const fresh = useLoad(() => getNewThisMonth().then((r) => r.results.map(fromRawg)), []);
  const spotlight = featured.data?.find((f) => f.spotlight) || null;
  const featuredRest = featured.data?.filter((f) => !f.spotlight) || [];
  return (
    <HomeContext.Provider value={{ featured, featuredRest, spotlight, trending, fresh }}>
      {children}
    </HomeContext.Provider>
  );
}
export const useHome = () => useContext(HomeContext);
