import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addFavoriteLocal, removeFavoriteLocal } from '../store/favoritesSlice';
import { addFavorite, removeFavorite } from '../api/favoritesApi';

export function useFavorites() {
  const items = useSelector((s) => s.favorites.items);
  const session = useSelector((s) => s.user.session);
  const dispatch = useDispatch();

  const find = useCallback((gameId) => items.find((g) => Number(g.gameId) === Number(gameId)), [items]);

  // Returns { added, guest } so the caller can show the sign-up prompt.
  const toggle = useCallback(
    async (game) => {
      const existing = find(game.gameId);
      // Guests: only the store changes; store/index.js saves it to localStorage.
      if (!session) {
        if (existing) dispatch(removeFavoriteLocal(game.gameId));
        else dispatch(addFavoriteLocal({ gameId: game.gameId, title: game.title, cover: game.cover ?? null, released: game.released ?? null }));
        return { added: !existing, guest: true };
      }
      // Users: save to json-server first, then update the store with the saved row.
      if (existing) {
        await removeFavorite(existing.id);
        dispatch(removeFavoriteLocal(game.gameId));
        return { added: false };
      }
      const row = await addFavorite(session.id, game);
      dispatch(addFavoriteLocal(row));
      return { added: true };
    },
    [find, session, dispatch],
  );

  return { items, count: items.length, isFavorite: (id) => !!find(id), toggle };
}
