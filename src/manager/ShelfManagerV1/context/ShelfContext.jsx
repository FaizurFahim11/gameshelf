import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getShelves, getShelf, createShelf, updateShelf, deleteShelfCascade } from '../../../api/shelvesApi';
import { getItems, getItemsByUser, getItemByGame, updateItem, removeItemCascade } from '../../../api/shelfItemsApi';
import { getSessions, getSessionsByUser, addSession, deleteSession } from '../../../api/sessionsApi';
import { getEarned, markEarned, unmarkEarned } from '../../../api/achievementsApi';
import { getAchievements } from '../../../api/rawgApi';
import { addActivity } from '../../../api/activitiesApi';
import { todayISO } from '../../../utils/format';

const ShelfContext = createContext(null);

const minutesByItem = (sessions) =>
  sessions.reduce((m, s) => ({ ...m, [s.shelfItemId]: (m[s.shelfItemId] || 0) + s.minutes }), {});

export function ShelfProvider({ view, children }) {
  const session = useSelector((s) => s.user.session);
  const { id, gameId } = useParams();

  // /shelves — every shelf with its items and logged minutes
  const overview = useLoad(
    async () => {
      const [shelves, items, sessions] = await Promise.all([getShelves(session.id), getItemsByUser(session.id), getSessionsByUser(session.id)]);
      return { shelves, items, minutes: minutesByItem(sessions) };
    },
    [session?.id], { skip: view !== 'list' },
  );

  // /shelves/:id — one shelf (public shelves are read-only for others)
  const detail = useLoad(
    async () => {
      const shelf = await getShelf(id);
      const [items, sessions] = await Promise.all([getItems(id), getSessionsByUser(shelf.userId)]);
      return { shelf, items, minutes: minutesByItem(sessions) };
    },
    [id], { skip: view !== 'detail' },
  );

  // /shelves/:id/games/:gameId — the play journal
  const journal = useLoad(
    async () => {
      const [shelf, item] = await Promise.all([getShelf(id), getItemByGame(id, gameId)]);
      if (!item) { const e = new Error('This game is not on this shelf.'); e.status = 404; throw e; }
      const [sessions, earned] = await Promise.all([getSessions(item.id), getEarned(session.id, Number(gameId))]);
      return { shelf, item, sessions, earned };
    },
    [id, gameId, session?.id], { skip: view !== 'game' },
  );

  // RAWG achievement list for the checklist (paged, load more on demand)
  const [achPage, setAchPage] = useState(1);
  const [achState, setAchState] = useState({ items: [], count: 0, next: false });
  const achievements = useLoad(
    () => getAchievements(Number(gameId), achPage).then((r) => {
      setAchState((prev) => {
        const base = achPage > 1 ? prev.items : [];
        const seen = new Set(base.map((a) => a.id));
        return { items: [...base, ...r.results.filter((a) => !seen.has(a.id))], count: r.count, next: !!r.next };
      });
      return r;
    }),
    [gameId, achPage], { skip: view !== 'game' },
  );

  const isOwner = (shelf) => session && shelf && Number(shelf.userId) === Number(session.id);

  // ---- shelves
  const addShelf = useCallback(async (form) => {
    const shelf = await createShelf(session.id, form);
    overview.setData((d) => ({ ...d, shelves: [...d.shelves, shelf] }));
    return shelf;
  }, [session, overview]);

  const editShelf = useCallback(async (shelfId, patch) => {
    const updated = await updateShelf(shelfId, patch);
    overview.setData((d) => d && ({ ...d, shelves: d.shelves.map((s) => (s.id === shelfId ? updated : s)) }));
    detail.setData((d) => d && ({ ...d, shelf: updated }));
    return updated;
  }, [overview, detail]);

  const removeShelf = useCallback(async (shelfId) => {
    await deleteShelfCascade(shelfId);
    overview.setData((d) => d && ({ ...d, shelves: d.shelves.filter((s) => s.id !== shelfId), items: d.items.filter((i) => i.shelfId !== shelfId) }));
  }, [overview]);

  // ---- items
  const changeItem = useCallback(async (item, patch) => {
    // Step 1: status changes also set the start and finish dates
    const extra = {};
    if (patch.status === 'Playing' && !item.startedAt) extra.startedAt = todayISO();
    if (patch.status === 'Completed') { extra.finishedAt = todayISO(); if (!item.startedAt) extra.startedAt = todayISO(); }
    if (patch.status && patch.status !== 'Completed') extra.finishedAt = null;
    // Step 2: save, and post a 'finished' activity the first time a game is completed
    const updated = await updateItem(item.id, { ...patch, ...extra });
    if (patch.status === 'Completed' && item.status !== 'Completed') {
      await addActivity({ userId: session.id, type: 'finished', gameId: item.gameId, title: item.title });
    }
    // Step 3: update every view that shows this item
    const swap = (d) => d && ({ ...d, items: d.items.map((i) => (i.id === item.id ? updated : i)) });
    overview.setData(swap);
    detail.setData(swap);
    journal.setData((d) => d && ({ ...d, item: updated }));
    return updated;
  }, [session, overview, detail, journal]);

  const removeItem = useCallback(async (item) => {
    await removeItemCascade(item.id);
    detail.setData((d) => d && ({ ...d, items: d.items.filter((i) => i.id !== item.id) }));
  }, [detail]);

  // ---- sessions
  const logSession = useCallback(async ({ date, minutes, note }) => {
    const { item } = journal.data;
    const created = await addSession({ shelfItemId: item.id, userId: session.id, gameId: item.gameId, date, minutes, note });
    journal.setData((d) => ({ ...d, sessions: [created, ...d.sessions].sort((a, b) => b.date.localeCompare(a.date)) }));
    if (item.status === 'Not started') await changeItem(item, { status: 'Playing' });
  }, [journal, session, changeItem]);

  const removeSession = useCallback(async (s) => {
    await deleteSession(s.id);
    journal.setData((d) => ({ ...d, sessions: d.sessions.filter((x) => x.id !== s.id) }));
  }, [journal]);

  // ---- achievements (optimistic; reverts if the save fails)
  const toggleAchievement = useCallback(async (achievementId) => {
    // Step 1: change the checkbox at once; Step 2: save; Step 3: undo the change if the save fails
    const earned = journal.data.earned;
    const row = earned.find((e) => Number(e.achievementId) === Number(achievementId));
    if (row) {
      journal.setData((d) => ({ ...d, earned: d.earned.filter((e) => e.id !== row.id) }));
      try { await unmarkEarned(row.id); } catch (err) { journal.setData((d) => ({ ...d, earned: [...d.earned, row] })); throw err; }
    } else {
      const temp = { id: `tmp-${achievementId}`, achievementId };
      journal.setData((d) => ({ ...d, earned: [...d.earned, temp] }));
      try {
        const saved = await markEarned(session.id, Number(gameId), achievementId);
        journal.setData((d) => ({ ...d, earned: d.earned.map((e) => (e.id === temp.id ? saved : e)) }));
      } catch (err) {
        journal.setData((d) => ({ ...d, earned: d.earned.filter((e) => e.id !== temp.id) }));
        throw err;
      }
    }
  }, [journal, session, gameId]);

  const journalMinutes = useMemo(() => (journal.data?.sessions || []).reduce((s, x) => s + x.minutes, 0), [journal.data]);

  const value = {
    view, session, isOwner,
    overview, detail, journal, journalMinutes,
    achievements, achState, loadMoreAchievements: () => setAchPage((p) => p + 1),
    addShelf, editShelf, removeShelf, changeItem, removeItem, logSession, removeSession, toggleAchievement,
  };
  return <ShelfContext.Provider value={value}>{children}</ShelfContext.Provider>;
}
export const useShelf = () => useContext(ShelfContext);
