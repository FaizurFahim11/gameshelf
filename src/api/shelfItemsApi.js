import { db } from './client';

export const STATUSES = ['Not started', 'Playing', 'Completed', 'Abandoned'];

export const getItems = (shelfId) => db.get(`/shelfItems?shelfId=${shelfId}`);
export const getItemsByUser = (userId) => db.get(`/shelfItems?userId=${userId}`);
export const getAllItems = () => db.get('/shelfItems');
export async function getItemByGame(shelfId, gameId) {
  const rows = await db.get(`/shelfItems?shelfId=${shelfId}&gameId=${gameId}`);
  return rows[0] || null;
}
export const addItem = (item) =>
  db.post('/shelfItems', {
    status: 'Not started', platform: '', startedAt: null, finishedAt: null, genres: [], avgPlaytime: 0, cover: null,
    ...item,
  });
export const updateItem = (id, patch) => db.patch(`/shelfItems/${id}`, patch);

// Item → its sessions
export async function removeItemCascade(itemId) {
  // Step 1: delete the item's play sessions
  const sessions = await db.get(`/sessions?shelfItemId=${itemId}`);
  for (const s of sessions) await db.del(`/sessions/${s.id}`);
  // Step 2: delete the item
  await db.del(`/shelfItems/${itemId}`);
}
