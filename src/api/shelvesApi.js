import { db, nowISO } from './client';
import { removeItemCascade } from './shelfItemsApi';

export const getShelves = (userId) => db.get(`/shelves?userId=${userId}&_sort=createdAt&_order=asc`);
export const getPublicShelves = (userId) => db.get(`/shelves?userId=${userId}&isPublic=true`);
export const getShelf = (id) => db.get(`/shelves/${id}`);
export const createShelf = (userId, { name, isPublic }) =>
  db.post('/shelves', { userId, name: name.trim(), isPublic: !!isPublic, createdAt: nowISO() });
export const updateShelf = (id, patch) => db.patch(`/shelves/${id}`, patch);

// Shelf → its items → each item's sessions (three levels)
export async function deleteShelfCascade(shelfId) {
  // Step 1: find the shelf's items
  const items = await db.get(`/shelfItems?shelfId=${shelfId}`);
  // Step 2: delete each item together with its sessions
  for (const item of items) await removeItemCascade(item.id);
  // Step 3: delete the shelf itself, last, so a failure never leaves orphans
  await db.del(`/shelves/${shelfId}`);
}
export const getAllShelves = () => db.get('/shelves');
