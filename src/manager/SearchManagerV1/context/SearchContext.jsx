import { createContext, useCallback, useContext, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLoad } from '../../../hooks/useLoad';
import { searchGames, getGenres, getPlatforms, pageCount } from '../../../api/rawgApi';
import { fromRawg } from '../../../components/GameCard';

const SearchContext = createContext(null);

// Filters, sort and page live in the URL; results, loading and error live here
// and are thrown away when the page closes.
export function SearchProvider({ view, children }) {
  const [params, setSearchParams] = useSearchParams();
  const p = useMemo(() => Object.fromEntries(params.entries()), [params]);
  const page = Math.max(1, Number(p.page) || 1);

  const genres = useLoad(() => getGenres().then((r) => r.results), []);
  const platforms = useLoad(() => getPlatforms().then((r) => r.results), []);

  // Build the RAWG query from the URL.
  const query = useMemo(() => {
    // Step 1: advanced search maps every URL filter to a RAWG parameter
    if (view === 'advanced') {
      const hasAny = ['genres', 'platforms', 'mcMin', 'mcMax', 'from', 'to', 'maxHours', 'q'].some((k) => p[k]);
      if (!hasAny) return null;
      const mc = p.mcMin || p.mcMax ? `${p.mcMin || 1},${p.mcMax || 100}` : undefined;
      const dates = p.from || p.to ? `${p.from || '1970-01-01'},${p.to || '2035-12-31'}` : undefined;
      return { search: p.q, genres: p.genres, parent_platforms: p.platforms, metacritic: mc, dates, ordering: p.ordering, page };
    }
    // Step 2: simple search needs 3+ characters or at least one filter
    if (view === 'search') {
      const hasQ = (p.q || '').trim().length >= 3;
      if (!hasQ && !p.genres && !p.platforms && !p.year) return null;
      const dates = p.year ? `${p.year}-01-01,${p.year}-12-31` : undefined;
      return { search: hasQ ? p.q.trim() : undefined, genres: p.genres, parent_platforms: p.platforms, dates, ordering: p.ordering, page };
    }
    return null;
  }, [view, p, page]);

  const maxHours = view === 'advanced' && p.maxHours ? Number(p.maxHours) : null;
  const results = useLoad(
    () => searchGames(query).then((r) => ({ count: r.count, raw: r.results })),
    [JSON.stringify(query)],
    { skip: !query },
  );

  const games = useMemo(() => {
    const raw = results.data?.raw || [];
    // RAWG cannot filter by playtime, so the browser does it (0 means unknown, so it is excluded).
    const filtered = maxHours ? raw.filter((g) => g.playtime > 0 && g.playtime <= maxHours) : raw;
    return filtered.map((g) => ({ ...fromRawg(g), playtime: g.playtime }));
  }, [results.data, maxHours]);

  const setParams = useCallback(
    (update, { keepPage = false } = {}) => {
      const next = { ...p, ...update };
      if (!keepPage) delete next.page;
      Object.keys(next).forEach((k) => (next[k] === '' || next[k] == null) && delete next[k]);
      setSearchParams(next);
    },
    [p, setSearchParams],
  );

  const value = {
    view, params: p, page, query, setParams,
    genres, platforms,
    results, games,
    rawCount: results.data?.raw?.length || 0,
    pages: pageCount(results.data?.count),
    count: results.data?.count || 0,
  };
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}
export const useSearch = () => useContext(SearchContext);
