import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getItemsByUser, addItem } from '../../../api/shelfItemsApi';
import { getSessionsByUser } from '../../../api/sessionsApi';
import { getReviewsByUser } from '../../../api/reviewsApi';
import { createShelf } from '../../../api/shelvesApi';
import { searchGames, getGenres, getPlatforms } from '../../../api/rawgApi';
import { toHours } from '../../../utils/format';

const PlannerContext = createContext(null);
const PICKS = 5;

/*
 * Play Next planner — the generated feature.
 * Step 1: read the user's Not started / Playing shelf items; keep those whose remaining
 *         hours (avgPlaytime minus logged hours) fit the budget.
 * Step 2: find the user's top 2 genres from games they rated 4+ (or from all shelf items
 *         if they have no reviews). Genres picked in the form override this.
 * Step 3: call RAWG in parallel (Promise.allSettled): one search per genre, sorted by rating,
 *         Metacritic 75+, platform filter applied. A failed call is skipped, the rest still count.
 * Step 4: remove games already on any shelf and games whose playtime is unknown or over budget.
 * Step 5: rank own unfinished games first (closest to done first), then RAWG picks by rating;
 *         keep the top 5, each with a reason.
 * Step 6: "Save as shelf" creates one shelf, then its items in sequence.
 */
export async function generatePlan({ userId, hours, genreSlugs, platform, allGenres }) {
  // Step 1
  const [items, sessions, reviews] = await Promise.all([getItemsByUser(userId), getSessionsByUser(userId), getReviewsByUser(userId)]);
  const logged = sessions.reduce((m, s) => ({ ...m, [s.shelfItemId]: (m[s.shelfItemId] || 0) + s.minutes }), {});
  const platformName = platform ? (allGenres.platforms.find((p) => String(p.id) === String(platform))?.name || '') : '';
  const own = items
    .filter((i) => ['Not started', 'Playing'].includes(i.status) && i.avgPlaytime > 0)
    .filter((i) => !platformName || !i.platform || platformName.toLowerCase().includes(i.platform.toLowerCase().split(' ')[0]))
    .map((i) => ({ ...i, left: Math.max(0.5, Math.round((i.avgPlaytime - toHours(logged[i.id] || 0)) * 10) / 10) }))
    .filter((i) => i.left <= hours);

  // Step 2
  let slugs = genreSlugs;
  let derived = false;
  if (!slugs.length) {
    derived = true;
    const liked = new Set(reviews.filter((r) => r.rating >= 4).map((r) => Number(r.gameId)));
    const source = items.filter((i) => liked.has(Number(i.gameId)));
    const counts = {};
    (source.length ? source : items).forEach((i) => (i.genres || []).forEach((g) => { counts[g] = (counts[g] || 0) + 1; }));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([name]) => name);
    slugs = top.map((name) => allGenres.genres.find((g) => g.name.toLowerCase() === name.toLowerCase())?.slug).filter(Boolean);
    if (!slugs.length) slugs = ['action'];
  }
  const genreName = (slug) => allGenres.genres.find((g) => g.slug === slug)?.name || slug;

  // Step 3
  const settled = await Promise.allSettled(
    slugs.map((slug) => searchGames({ genres: slug, ordering: '-rating', metacritic: '75,100', parent_platforms: platform || undefined, page_size: 20 })
      .then((r) => r.results.map((g) => ({ ...g, _genre: genreName(slug) })))),
  );
  const failed = settled.filter((s) => s.status === 'rejected').length;
  const rawg = settled.filter((s) => s.status === 'fulfilled').flatMap((s) => s.value);

  // Step 4
  const shelved = new Set(items.map((i) => Number(i.gameId)));
  const seen = new Set();
  const fresh = rawg.filter((g) => {
    if (shelved.has(g.id) || seen.has(g.id)) return false;
    seen.add(g.id);
    return g.playtime > 0 && g.playtime <= hours;
  });

  // Step 5
  const ownPicks = own.sort((a, b) => a.left - b.left).map((i) => ({
    gameId: i.gameId, title: i.title, cover: i.cover, genres: i.genres || [], avgPlaytime: i.avgPlaytime,
    source: 'shelf', reason: `${i.left} h left`, hours: i.left,
  }));
  const rawgPicks = fresh.sort((a, b) => b.rating - a.rating).map((g) => ({
    gameId: g.id, title: g.name, cover: g.background_image || null, genres: (g.genres || []).map((x) => x.name), avgPlaytime: g.playtime,
    source: 'rawg', reason: `Top-rated ${g._genre} · ~${g.playtime} h`, hours: g.playtime, rating: g.rating, metacritic: g.metacritic,
  }));
  const picks = [...ownPicks, ...rawgPicks].slice(0, PICKS);
  return { picks, genres: slugs.map(genreName), derived, failed, total: slugs.length };
}

export function PlannerProvider({ children }) {
  const session = useSelector((s) => s.user.session);
  const [params, setParams] = useSearchParams();
  const inputs = {
    hours: params.get('hours') || '',
    genres: params.get('genres') ? params.get('genres').split(',') : [],
    platform: params.get('platform') || '',
  };
  const options = useLoad(() => Promise.all([getGenres(), getPlatforms()]).then(([g, p]) => ({ genres: g.results, platforms: p.results })), []);
  const [plan, setPlan] = useState({ loading: false, error: '', data: null });
  const [attempt, setAttempt] = useState(0);
  const key = params.toString();

  // The plan is generated from the URL, so it can be shared and re-run.
  useEffect(() => {
    const hours = Number(inputs.hours);
    if (!hours || hours <= 0 || !options.data) return undefined;
    let alive = true;
    setPlan({ loading: true, error: '', data: null });
    generatePlan({ userId: session.id, hours, genreSlugs: inputs.genres, platform: inputs.platform, allGenres: options.data })
      .then((data) => alive && setPlan({ loading: false, error: '', data }))
      .catch((err) => alive && setPlan({ loading: false, error: err.message, data: null }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, options.data, attempt]);

  const run = (next) => {
    const p = { hours: String(next.hours) };
    if (next.genres.length) p.genres = next.genres.join(',');
    if (next.platform) p.platform = next.platform;
    if (new URLSearchParams(p).toString() === key) setAttempt((a) => a + 1);
    else setParams(p);
  };

  const saveAsShelf = useCallback(async (name, isPublic) => {
    const shelf = await createShelf(session.id, { name, isPublic });
    for (const pick of plan.data.picks) {
      await addItem({
        shelfId: shelf.id, userId: session.id, gameId: pick.gameId, title: pick.title, cover: pick.cover,
        genres: pick.genres, avgPlaytime: pick.avgPlaytime,
      });
    }
    return shelf;
  }, [session, plan.data]);

  return (
    <PlannerContext.Provider value={{ inputs, options, plan, run, retry: () => setAttempt((a) => a + 1), saveAsShelf }}>
      {children}
    </PlannerContext.Provider>
  );
}
export const usePlanner = () => useContext(PlannerContext);
