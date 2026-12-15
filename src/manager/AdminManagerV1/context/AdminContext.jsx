import { createContext, useContext, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getUsers, updateRole, deleteUserCascade } from '../../../api/usersApi';
import { getOpenReports, setReportStatus } from '../../../api/reportsApi';
import { getAllReviews, deleteReviewCascade } from '../../../api/reviewsApi';
import { getFeatured, addFeatured, removeFeatured, reorderFeatured, setSpotlight } from '../../../api/featuredApi';
import { getAnnouncements, createAnnouncement, toggleAnnouncement, deleteAnnouncement, getActive } from '../../../api/announcementsApi';
import { getAllItems } from '../../../api/shelfItemsApi';
import { getAllShelves } from '../../../api/shelvesApi';
import { getAllSessions } from '../../../api/sessionsApi';
import { getAllWishlist } from '../../../api/wishlistApi';
import { getAllFavorites } from '../../../api/favoritesApi';
import { getAllActivities } from '../../../api/activitiesApi';
import { getGame, toListGame } from '../../../api/rawgApi';
import { setAnnouncement } from '../../../store/siteSlice';
import { toHours, todayISO } from '../../../utils/format';

const AdminContext = createContext(null);
export const ADMIN_TABS = ['users', 'reviews', 'reports', 'featured', 'announcements', 'analytics'];

export function AdminProvider({ children }) {
  const session = useSelector((s) => s.user.session);
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const tab = ADMIN_TABS.includes(params.get('tab')) ? params.get('tab') : 'users';
  const setTab = (t) => setParams({ tab: t }, { replace: true });

  const users = useLoad(() => getUsers(), [], { skip: !['users', 'reviews', 'reports'].includes(tab) });
  const allReviews = useLoad(
    async () => {
      const [reviews, activities, items] = await Promise.all([getAllReviews(), getAllActivities(), getAllItems()]);
      // reviews store only gameId, so titles come from activities and shelf items
      const titles = {};
      [...activities, ...items].forEach((x) => { titles[x.gameId] = x.title; });
      return reviews
        .map((r) => ({ ...r, title: titles[r.gameId] || `Game #${r.gameId}` }))
        .sort((a, b) => b.date.localeCompare(a.date));
    },
    [], { skip: tab !== 'reviews' },
  );
  const reports = useLoad(() => getOpenReports(), [], { skip: tab !== 'reports' });
  const featured = useLoad(() => getFeatured(), [], { skip: tab !== 'featured' });
  const announcements = useLoad(() => getAnnouncements(), [], { skip: tab !== 'announcements' });
  const analyticsRaw = useLoad(
    async () => {
      const [u, reviews, shelves, items, sessions, wishlist, favorites, activities] = await Promise.all([
        getUsers(), getAllReviews(), getAllShelves(), getAllItems(), getAllSessions(), getAllWishlist(), getAllFavorites(), getAllActivities(),
      ]);
      return { users: u, reviews, shelves, items, sessions, wishlist, favorites, activities };
    },
    [], { skip: tab !== 'analytics' },
  );

  // ---- users
  const changeRole = async (user, role) => {
    const updated = await updateRole(user.id, role);
    users.setData((list) => list.map((u) => (u.id === user.id ? updated : u)));
  };
  const removeUser = async (user) => {
    try {
      await deleteUserCascade(user.id);
    } finally {
      users.reload(); // partial failure: reload so the list matches the database
    }
  };

  // ---- reviews (any review can be deleted, with its votes and reports)
  const deleteAnyReview = async (review) => {
    await deleteReviewCascade(review.id);
    allReviews.setData((list) => list.filter((r) => r.id !== review.id));
  };

  // ---- reports
  const dismissReport = async (report) => {
    await setReportStatus(report.id, 'dismissed');
    reports.setData((list) => list.filter((r) => r.id !== report.id));
  };
  const removeReportedReview = async (report) => {
    await deleteReviewCascade(report.reviewId); // also deletes every report on that review
    reports.setData((list) => list.filter((r) => Number(r.reviewId) !== Number(report.reviewId)));
  };

  // ---- featured
  const addFeaturedById = async (rawgId) => {
    let game;
    try {
      game = await getGame(rawgId);
    } catch (err) {
      throw new Error(err.status === 404 ? `No RAWG game with id ${rawgId}.` : err.message);
    }
    await addFeatured(toListGame(game));
    featured.reload();
    return game.name;
  };
  const moveFeatured = async (index, delta) => {
    const list = [...featured.data];
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    featured.setData(list.map((f, i) => ({ ...f, order: i + 1 })));
    try { await reorderFeatured(list); } finally { featured.reload(); }
  };
  const spotlight = async (item) => { await setSpotlight(item.id); featured.reload(); };
  const unfeature = async (item) => { await removeFeatured(item.id); featured.reload(); };

  // ---- announcements (one active at a time; the banner updates immediately)
  const refreshBanner = async () => dispatch(setAnnouncement(await getActive()));
  const postAnnouncement = async (data) => {
    for (const a of announcements.data.filter((x) => x.active)) await toggleAnnouncement(a.id, false);
    await createAnnouncement(data);
    announcements.reload();
    await refreshBanner();
  };
  const setActive = async (a, active) => {
    if (active) for (const x of announcements.data.filter((y) => y.active && y.id !== a.id)) await toggleAnnouncement(x.id, false);
    await toggleAnnouncement(a.id, active);
    announcements.reload();
    await refreshBanner();
  };
  const removeAnnouncement = async (a) => {
    await deleteAnnouncement(a.id);
    announcements.reload();
    await refreshBanner();
  };

  // ---- analytics (derived)
  const analytics = useMemo(() => {
    const d = analyticsRaw.data;
    if (!d) return null;
    // Step 1: game titles from every collection that stores one (reviews store only gameId)
    const titles = {};
    [...d.activities, ...d.items, ...d.wishlist, ...d.favorites].forEach((x) => { if (x.title) titles[x.gameId] = x.title; });
    const nameOf = (id) => titles[id] || `Game #${id}`;

    // Step 2: top genres on shelves
    const genreCounts = {};
    d.items.forEach((i) => (i.genres || []).forEach((g) => { genreCounts[g] = (genreCounts[g] || 0) + 1; }));
    const topGenres = Object.entries(genreCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8);

    // Step 3: most-wishlisted games that are not out yet
    const today = todayISO();
    const wish = {};
    d.wishlist.filter((w) => !w.released || w.released >= today).forEach((w) => { wish[w.gameId] = (wish[w.gameId] || 0) + 1; });
    const mostWishlisted = Object.entries(wish).map(([id, count]) => ({ gameId: id, title: nameOf(id), count })).sort((a, b) => b.count - a.count).slice(0, 5);

    // Step 4: review count and average per game
    const byGame = {};
    d.reviews.forEach((r) => {
      byGame[r.gameId] = byGame[r.gameId] || { gameId: r.gameId, title: nameOf(r.gameId), count: 0, sum: 0 };
      byGame[r.gameId].count += 1;
      byGame[r.gameId].sum += r.rating;
    });
    const reviewed = Object.values(byGame).map((g) => ({ ...g, avg: Math.round((g.sum / g.count) * 10) / 10 }));
    const mostReviewed = [...reviewed].sort((a, b) => b.count - a.count).slice(0, 5);
    const highestRated = [...reviewed].filter((g) => g.count >= 1).sort((a, b) => b.avg - a.avg || b.count - a.count).slice(0, 5);

    const months = Array(12).fill(0);
    const year = String(new Date().getFullYear());
    d.sessions.filter((s) => s.date.startsWith(year)).forEach((s) => { months[Number(s.date.slice(5, 7)) - 1] += s.minutes; });

    return {
      counts: {
        users: d.users.filter((u) => u.role === 'user').length,
        admins: d.users.filter((u) => u.role === 'admin').length,
        shelves: d.shelves.length,
        items: d.items.length,
        reviews: d.reviews.length,
        favorites: d.favorites.length,
        hours: toHours(d.sessions.reduce((s, x) => s + x.minutes, 0)),
      },
      topGenres, mostWishlisted, mostReviewed, highestRated,
      hoursPerMonth: months.map(toHours),
    };
  }, [analyticsRaw.data]);

  const value = {
    session, tab, setTab,
    users, changeRole, removeUser,
    allReviews, deleteAnyReview,
    reports, dismissReport, removeReportedReview,
    featured, addFeaturedById, moveFeatured, spotlight, unfeature,
    announcements, postAnnouncement, setActive, removeAnnouncement,
    analyticsRaw, analytics,
  };
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
export const useAdmin = () => useContext(AdminContext);
