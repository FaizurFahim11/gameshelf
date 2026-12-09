import { db } from './client';
import { createNotification } from './notificationsApi';

export const getFollowing = (userId) => db.get(`/follows?followerId=${userId}`);
export const getFollowers = (userId) => db.get(`/follows?followingId=${userId}`);

export async function follow(follower, followingId) {
  const rec = await db.post('/follows', { followerId: follower.id, followingId });
  await createNotification({
    userId: followingId, type: 'follow', fromUserId: follower.id,
    message: `${follower.name} started following you`,
  });
  return rec;
}
export const unfollow = (id) => db.del(`/follows/${id}`);
