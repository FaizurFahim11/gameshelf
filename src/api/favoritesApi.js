import { db } from './client';

export const getFavorites = (userId) => db.get(`/favorites?userId=${userId}`);
export const getAllFavorites = () => db.get('/favorites');
export const addFavorite = (userId, game) =>
  db.post('/favorites', { userId, gameId: game.gameId, title: game.title, cover: game.cover ?? null, released: game.released ?? null });
export const removeFavorite = (id) => db.del(`/favorites/${id}`);

// Guest favourites (from localStorage) merge into the database at login without duplicates.
export async function mergeFavorites(userId, local) {
  // Step 1: load what the account already has
  const existing = await getFavorites(userId);
  const have = new Set(existing.map((f) => Number(f.gameId)));
  // Step 2: add only the browser favourites that are not there yet (no duplicates)
  for (const game of local) {
    if (!have.has(Number(game.gameId))) {
      existing.push(await addFavorite(userId, game));
      have.add(Number(game.gameId));
    }
  }
  // Step 3: return the full merged list for the store
  return existing;
}
