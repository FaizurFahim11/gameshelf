import { db, nowISO } from './client';

export const getNotifications = (userId) => db.get(`/notifications?userId=${userId}&_sort=createdAt&_order=desc`);
export const getUnread = (userId) => db.get(`/notifications?userId=${userId}&read=false`);
export const createNotification = (n) => db.post('/notifications', { read: false, createdAt: nowISO(), ...n });
export const markRead = (id) => db.patch(`/notifications/${id}`, { read: true });
export async function markAllRead(userId) {
  const unread = await getUnread(userId);
  for (const n of unread) await markRead(n.id);
}
