import { db } from './client';

export const getFeatured = () => db.get('/featured?_sort=order&_order=asc');

export async function addFeatured(game) {
  const all = await getFeatured();
  if (all.some((f) => Number(f.gameId) === Number(game.gameId))) throw new Error('That game is already featured.');
  const order = all.reduce((m, f) => Math.max(m, f.order), 0) + 1;
  return db.post('/featured', { ...game, order, spotlight: false });
}
export const removeFeatured = (id) => db.del(`/featured/${id}`);

// items: the featured list in its new order
export async function reorderFeatured(items) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].order !== i + 1) await db.patch(`/featured/${items[i].id}`, { order: i + 1 });
  }
}

// Exactly one featured game is the spotlight (Game of the Week).
export async function setSpotlight(id) {
  // Step 1: read the list, Step 2: patch only the rows whose flag must change
  const all = await getFeatured();
  for (const f of all) {
    const should = f.id === id;
    if (f.spotlight !== should) await db.patch(`/featured/${f.id}`, { spotlight: should });
  }
}
