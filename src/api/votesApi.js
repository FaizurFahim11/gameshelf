import { db } from './client';

export const vote = (reviewId, userId) => db.post('/reviewVotes', { reviewId, userId });
export const unvote = (id) => db.del(`/reviewVotes/${id}`);
