import { db, nowISO } from './client';

export const getEarned = (userId, gameId) => db.get(`/userAchievements?userId=${userId}&gameId=${gameId}`);
export const markEarned = (userId, gameId, achievementId) =>
  db.post('/userAchievements', { userId, gameId, achievementId, earnedAt: nowISO() });
export const unmarkEarned = (id) => db.del(`/userAchievements/${id}`);
