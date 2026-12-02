import { db } from './client';

export const getWishlist = (userId) => db.get(`/wishlist?userId=${userId}&_sort=released&_order=asc`);
export const getAllWishlist = () => db.get('/wishlist');
export const addToWishlist = (userId, game) =>
  db.post('/wishlist', { userId, gameId: game.gameId, title: game.title, cover: game.cover ?? null, released: game.released ?? null });
export const removeFromWishlist = (id) => db.del(`/wishlist/${id}`);
