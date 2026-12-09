import { db } from './client';

export const getSessions = (itemId) => db.get(`/sessions?shelfItemId=${itemId}&_sort=date&_order=desc`);
export const getSessionsByUser = (userId, year) =>
  db.get(`/sessions?userId=${userId}${year ? `&date_gte=${year}-01-01&date_lte=${year}-12-31` : ''}`);
export const getAllSessions = () => db.get('/sessions');
export const addSession = (s) => db.post('/sessions', s);
export const deleteSession = (id) => db.del(`/sessions/${id}`);
