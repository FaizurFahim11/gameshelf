import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getGame, getScreenshots, getTrailers, getAdditions, getSeries, getAchievements } from '../../../api/rawgApi';
import { getReviews, createReview, updateReview, deleteReviewCascade } from '../../../api/reviewsApi';
import { vote, unvote } from '../../../api/votesApi';
import { reportReview, getMyReports } from '../../../api/reportsApi';
import { getWishlist } from '../../../api/wishlistApi';
import { getShelves } from '../../../api/shelvesApi';
import { getItemsByUser, addItem } from '../../../api/shelfItemsApi';
import { getSessionsByUser } from '../../../api/sessionsApi';
import { addActivity } from '../../../api/activitiesApi';

const GameDetailsContext = createContext(null);
export const TABS = ['overview', 'media', 'dlc', 'achievements'];

export function GameDetailsProvider({ children }) {
  const { id } = useParams();
  const gameId = Number(id);
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'overview';
  const setTab = (t) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true });
  const session = useSelector((s) => s.user.session);
  const isUser = session?.role === 'user';

  // RAWG and json-server load separately: if RAWG fails, reviews and the journal still show.
  const game = useLoad(() => getGame(gameId), [gameId]);
  const reviews = useLoad(() => getReviews(gameId), [gameId]);
  const mine = useLoad(
    async () => {
      const [wishlist, shelves, items, sessions, reports] = await Promise.all([
        getWishlist(session.id), getShelves(session.id), getItemsByUser(session.id), getSessionsByUser(session.id), getMyReports(session.id),
      ]);
      return {
        wishlistRow: wishlist.find((w) => Number(w.gameId) === gameId) || null,
        shelves,
        items: items.filter((i) => Number(i.gameId) === gameId),
        minutes: sessions.filter((s) => Number(s.gameId) === gameId).reduce((sum, s) => sum + s.minutes, 0),
        reportedIds: reports.map((r) => Number(r.reviewId)),
      };
    },
    [gameId, session?.id],
    { skip: !isUser },
  );

  // Tab data loads only when its tab is opened.
  const media = useLoad(
    () => Promise.all([getScreenshots(gameId), getTrailers(gameId)]).then(([s, t]) => ({ screenshots: s.results, trailers: t.results })),
    [gameId], { skip: tab !== 'media' },
  );
  const dlc = useLoad(
    () => Promise.all([getAdditions(gameId), getSeries(gameId)]).then(([a, s]) => ({ additions: a.results, series: s.results })),
    [gameId], { skip: tab !== 'dlc' },
  );
  const [achPage, setAchPage] = useState(1);
  const [achList, setAchList] = useState({ key: null, items: [], next: false, count: 0 });
  const achievements = useLoad(
    () => getAchievements(gameId, achPage).then((r) => {
      setAchList((prev) => {
        const base = prev.key === gameId && achPage > 1 ? prev.items : [];
        const seen = new Set(base.map((a) => a.id));
        return { key: gameId, items: [...base, ...r.results.filter((a) => !seen.has(a.id))], next: !!r.next, count: r.count };
      });
      return r;
    }),
    [gameId, achPage], { skip: tab !== 'achievements' },
  );

  // Community stats derived from reviews.
  const community = useMemo(() => {
    const list = reviews.data || [];
    const dist = [1, 2, 3, 4, 5].map((star) => list.filter((r) => r.rating === star).length);
    const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
    return { count: list.length, avg: Math.round(avg * 10) / 10, dist };
  }, [reviews.data]);

  const myReview = isUser ? (reviews.data || []).find((r) => Number(r.userId) === Number(session.id)) : null;

  const saveReview = useCallback(async (form) => {
    if (myReview) {
      await updateReview(myReview.id, form);
    } else {
      await createReview({ ...form, userId: session.id, gameId });
      await addActivity({ userId: session.id, type: 'reviewed', gameId, title: game.data?.name || form.title || `Game ${gameId}` });
    }
    reviews.reload();
  }, [myReview, session, gameId, game.data, reviews]);

  const removeReview = useCallback(async (reviewId) => {
    await deleteReviewCascade(reviewId);
    reviews.reload();
  }, [reviews]);

  const toggleVote = useCallback(async (review) => {
    const existing = (review.reviewVotes || []).find((v) => Number(v.userId) === Number(session.id));
    if (existing) await unvote(existing.id);
    else await vote(review.id, session.id);
    reviews.reload();
  }, [session, reviews]);

  const report = useCallback(async (reviewId, reason) => {
    await reportReview({ reviewId, reporterId: session.id, reason });
    mine.setData((m) => ({ ...m, reportedIds: [...m.reportedIds, Number(reviewId)] }));
  }, [session, mine]);

  const addToShelf = useCallback(async (shelf) => {
    const g = game.data;
    const item = await addItem({
      shelfId: shelf.id, userId: session.id, gameId,
      title: g.name, cover: g.background_image || null,
      genres: (g.genres || []).map((x) => x.name), avgPlaytime: g.playtime || 0,
    });
    await addActivity({ userId: session.id, type: 'shelved', gameId, title: g.name });
    mine.setData((m) => ({ ...m, items: [...m.items, item] }));
    return item;
  }, [game.data, session, gameId, mine]);

  const value = {
    gameId, tab, setTab, session, isUser,
    game, reviews, mine, media, dlc,
    achievements, achList, loadMoreAchievements: () => setAchPage((p) => p + 1),
    community, myReview, saveReview, removeReview, toggleVote, report, addToShelf,
  };
  return <GameDetailsContext.Provider value={value}>{children}</GameDetailsContext.Provider>;
}
export const useGameDetails = () => useContext(GameDetailsContext);
