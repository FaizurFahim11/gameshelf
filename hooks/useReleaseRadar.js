import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { getWishlist } from '../api/wishlistApi';
import { getNotifications, createNotification } from '../api/notificationsApi';
import { setUnread } from '../store/notificationsSlice';
import { todayISO, addDaysISO, formatDate } from '../utils/format';

// At login: one `release` notification per wishlisted game that releases within
// 7 days or is already out — once per game, never duplicated.
export function useReleaseRadar() {
  const dispatch = useDispatch();
  return useCallback(
    async (userId) => {
      // Step 1: load the wishlist and existing notifications together
      const [wishlist, existing] = await Promise.all([getWishlist(userId), getNotifications(userId)]);
      // Step 2: games already announced are skipped (once per game)
      const notified = new Set(existing.filter((n) => n.type === 'release').map((n) => Number(n.gameId)));
      const limit = addDaysISO(todayISO(), 7);
      const today = todayISO();
      // Step 3: notify for each game releasing within 7 days or already out
      let created = 0;
      for (const w of wishlist) {
        if (!w.released || w.released > limit || notified.has(Number(w.gameId))) continue;
        const out = w.released <= today;
        await createNotification({
          userId, type: 'release', gameId: w.gameId,
          message: out ? `${w.title} is out now (released ${formatDate(w.released)})` : `${w.title} releases on ${formatDate(w.released)}`,
        });
        notified.add(Number(w.gameId));
        created++;
      }
      // Step 4: update the bell count in the store
      const unread = existing.filter((n) => !n.read).length + created;
      dispatch(setUnread(unread));
      return unread;
    },
    [dispatch],
  );
}
