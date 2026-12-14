import { createContext, useContext, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getSessionsByUser } from '../../../api/sessionsApi';
import { getItemsByUser } from '../../../api/shelfItemsApi';
import { getReviewsByUser } from '../../../api/reviewsApi';
import { getUser } from '../../../api/usersApi';
import { computeBadges } from '../../../utils/badges';
import { toHours } from '../../../utils/format';

const StatsContext = createContext(null);
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Stats are computed with useMemo from sessions and items — never stored, so never out of date.
export function StatsProvider({ children }) {
  const session = useSelector((s) => s.user.session);
  const [params, setParams] = useSearchParams();
  const thisYear = new Date().getFullYear();
  const year = Number(params.get('year')) || thisYear;

  const raw = useLoad(
    async () => {
      const [sessions, items, reviews, user] = await Promise.all([
        getSessionsByUser(session.id, year), getItemsByUser(session.id), getReviewsByUser(session.id), getUser(session.id),
      ]);
      return { sessions, items, reviews, user };
    },
    [session.id, year],
  );

  const stats = useMemo(() => {
    if (!raw.data) return null;
    const { sessions, items, reviews, user } = raw.data;
    const itemById = Object.fromEntries(items.map((i) => [i.id, i]));

    // Step 1: add each session's minutes to its month and to its game's genres
    const perMonth = Array(12).fill(0);
    const perGenre = {};
    sessions.forEach((s) => {
      const m = Number(s.date.slice(5, 7)) - 1;
      perMonth[m] += s.minutes;
      const genres = itemById[s.shelfItemId]?.genres || [];
      // split a session's time evenly across the game's genres
      genres.forEach((g) => { perGenre[g] = (perGenre[g] || 0) + s.minutes / genres.length; });
    });
    const genreList = Object.entries(perGenre)
      .map(([name, minutes]) => ({ name, hours: toHours(minutes) }))
      .sort((a, b) => b.hours - a.hours);

    // Step 2: totals, completions this year and the goal
    const totalMinutes = sessions.reduce((s, x) => s + x.minutes, 0);
    const completed = items.filter((i) => i.status === 'Completed');
    const completedThisYear = new Set(completed.filter((i) => i.finishedAt?.startsWith(String(year))).map((i) => i.gameId)).size;
    const gamesPlayed = new Set(sessions.map((s) => s.gameId)).size;
    const goal = user.yearlyGoal || 0;

    // Step 3: badges are derived from the same numbers
    const badges = computeBadges({
      completed: completed.length,
      completedThisYear,
      hours: toHours(totalMinutes),
      genres: new Set(items.filter((i) => i.status !== 'Not started').flatMap((i) => i.genres || [])).size,
      reviews: reviews.length,
      goal,
    });

    return {
      hoursPerMonth: perMonth.map(toHours),
      genreList,
      topGenre: genreList[0]?.name || null,
      totalHours: toHours(totalMinutes),
      sessionCount: sessions.length,
      gamesPlayed,
      completedThisYear,
      goal,
      badges,
    };
  }, [raw.data, year]);

  const setYear = (y) => setParams({ year: String(y) });
  const years = Array.from({ length: 5 }, (_, i) => thisYear - i);

  return (
    <StatsContext.Provider value={{ raw, stats, year, years, setYear }}>
      {children}
    </StatsContext.Provider>
  );
}
export const useStats = () => useContext(StatsContext);
