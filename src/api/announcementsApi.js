import { db, nowISO } from './client';

export async function getActive() {
  const rows = await db.get('/announcements?active=true&_sort=createdAt&_order=desc&_limit=1');
  return rows[0] || null;
}
export const getAnnouncements = () => db.get('/announcements?_sort=createdAt&_order=desc');
export const createAnnouncement = ({ message, severity }) =>
  db.post('/announcements', { message: message.trim(), severity, active: true, createdAt: nowISO() });
export const toggleAnnouncement = (id, active) => db.patch(`/announcements/${id}`, { active });
export const deleteAnnouncement = (id) => db.del(`/announcements/${id}`);
