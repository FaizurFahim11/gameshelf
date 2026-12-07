import { useCallback } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { setSession, clearSession } from '../store/userSlice';
import { setFavorites } from '../store/favoritesSlice';
import { setFollowing } from '../store/socialSlice';
import { setUnread } from '../store/notificationsSlice';
import { mergeFavorites } from '../api/favoritesApi';
import { getFollowing } from '../api/followsApi';
import { getRole } from '../utils/roles';
import { writeJSON, readJSON, isGameList, KEYS } from '../utils/storage';
import { useReleaseRadar } from './useReleaseRadar';

export function useSession() {
  const session = useSelector((s) => s.user.session);
  const dispatch = useDispatch();
  const store = useStore();
  const runRadar = useReleaseRadar();
  const role = getRole(session);

  // Called after login or register. Loads the database-backed state first and sets the
  // session last, so guest-only routes do not redirect before we navigate.
  // Returns warnings that should not block login.
  const startSession = useCallback(
    async (user) => {
      const warnings = [];
      // Step 1: merge the guest's browser favourites into the database
      const guestFavorites = store.getState().favorites.items;
      let favorites = [];
      let mergedOk = true;
      try {
        favorites = await mergeFavorites(user.id, guestFavorites);
      } catch {
        mergedOk = false;
        warnings.push('Your browser favourites could not be merged. Log out to keep them in this browser.');
      }
      // Step 2: users also load who they follow and run the release radar
      let following = [];
      if (user.role === 'user') {
        try {
          following = (await getFollowing(user.id)).map(({ id, followingId }) => ({ id, followingId }));
        } catch { /* the feed shows its own error */ }
        try {
          await runRadar(user.id);
        } catch {
          warnings.push('Release alerts could not be checked right now.');
        }
      }
      // Step 3: publish everything to the store, session last
      dispatch(setFollowing(following));
      dispatch(setSession(user));
      dispatch(setFavorites(favorites));
      // Step 4: the browser copy is no longer needed once merged
      if (mergedOk) writeJSON(KEYS.favorites, null);
      return warnings;
    },
    [dispatch, store, runRadar],
  );

  const logout = useCallback(() => {
    dispatch(clearSession());
    // Back to the guest list (empty after a successful merge).
    dispatch(setFavorites(readJSON(KEYS.favorites, [], isGameList)));
    dispatch(setFollowing([]));
    dispatch(setUnread(0));
  }, [dispatch]);

  return { session, role, isGuest: role === 'guest', startSession, logout };
}
