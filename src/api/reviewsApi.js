import { db } from './client';

const strip = (r) => {
  if (!r.user) return r;
  const { password, email, ...user } = r.user;
  return { ...r, user };
};

export const getReviews = async (gameId) =>
  (await db.get(`/reviews?gameId=${gameId}&_embed=reviewVotes&_expand=user&_sort=date&_order=desc`)).map(strip);
export const getReviewsByUser = (userId) => db.get(`/reviews?userId=${userId}&_embed=reviewVotes&_sort=date&_order=desc`);
export const getAllReviews = () => db.get('/reviews');
export const createReview = (r) => db.post('/reviews', { ...r, date: new Date().toISOString().slice(0, 10) });
export const updateReview = (id, patch) => db.patch(`/reviews/${id}`, { ...patch, date: new Date().toISOString().slice(0, 10) });

// Review → its votes and reports
export async function deleteReviewCascade(reviewId) {
  // Step 1: delete its helpful votes
  const votes = await db.get(`/reviewVotes?reviewId=${reviewId}`);
  for (const v of votes) await db.del(`/reviewVotes/${v.id}`);
  // Step 2: delete every report about it
  const reports = await db.get(`/reports?reviewId=${reviewId}`);
  for (const r of reports) await db.del(`/reports/${r.id}`);
  // Step 3: delete the review
  await db.del(`/reviews/${reviewId}`);
}
