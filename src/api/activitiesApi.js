import { db, nowISO } from './client';

export async function getFeed(userIds) {
  if (!userIds.length) return [];
  const qs = userIds.map((id) => `userId=${id}`).join('&');
  return db.get(`/activities?${qs}&_expand=user&_sort=createdAt&_order=desc&_limit=30`);
}
export const getActivitiesByUser = (userId) => db.get(`/activities?userId=${userId}&_sort=createdAt&_order=desc&_limit=20`);
export const addActivity = (a) => db.post('/activities', { ...a, createdAt: nowISO() });
export const getAllActivities = () => db.get('/activities');
