import { db, nowISO } from './client';
import { deleteShelfCascade } from './shelvesApi';
import { deleteReviewCascade } from './reviewsApi';

const strip = ({ password, ...u }) => u; // records sent to the UI never carry the password
// The session holds { id, name, email, role } only — never the password or other profile fields.
export const toSession = ({ id, name, email, role }) => ({ id, name, email, role });

export async function login(email, password) {
  // Step 1: find the account by email (json-server filter)
  const found = await db.get(`/users?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  // Step 2: compare the password in the browser (simulated login — not real security)
  const user = found.find((u) => u.password === password);
  if (!user) throw new Error('Wrong email or password.');
  return toSession(user);
}

export async function emailExists(email) {
  const found = await db.get(`/users?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  return found.length > 0;
}

export async function register({ name, email, password }) {
  if (await emailExists(email)) throw new Error('An account with this email already exists.');
  const user = await db.post('/users', {
    name: name.trim(), email: email.trim().toLowerCase(), password,
    role: 'user', bio: '', yearlyGoal: 0, createdAt: nowISO(),
  });
  return toSession(user);
}

export const getUser = async (id) => strip(await db.get(`/users/${id}`));
export const getUsers = async () => (await db.get('/users?_sort=id')).map(strip);
export const updateUser = async (id, patch) => strip(await db.patch(`/users/${id}`, patch));
export const updateRole = (id, role) => updateUser(id, { role });

// Deletes every row of a collection that matches a json-server query, one request at a time.
async function deleteWhere(collection, query) {
  const rows = await db.get(`/${collection}?${query}`);
  for (const row of rows) await db.del(`/${collection}/${row.id}`);
}

// Deletes a user and every record that points at them, step by step, so nothing is orphaned.
export async function deleteUserCascade(userId) {
  // Step 1: simple owned lists, plus notifications this user caused for others
  await deleteWhere('favorites', `userId=${userId}`);
  await deleteWhere('wishlist', `userId=${userId}`);
  await deleteWhere('notifications', `userId=${userId}`);
  await deleteWhere('notifications', `fromUserId=${userId}`);
  // Step 2: shelves → shelf items → sessions (three levels)
  const shelves = await db.get(`/shelves?userId=${userId}`);
  for (const s of shelves) await deleteShelfCascade(s.id);
  // Step 3: earned achievements
  await deleteWhere('userAchievements', `userId=${userId}`);
  // Step 4: their reviews, with the votes and reports on them
  const reviews = await db.get(`/reviews?userId=${userId}`);
  for (const r of reviews) await deleteReviewCascade(r.id);
  // Step 5: votes and reports they made on other people's reviews
  await deleteWhere('reviewVotes', `userId=${userId}`);
  await deleteWhere('reports', `reporterId=${userId}`);
  // Step 6: follows in both directions
  await deleteWhere('follows', `followerId=${userId}`);
  await deleteWhere('follows', `followingId=${userId}`);
  // Step 7: activities, then the user record itself
  await deleteWhere('activities', `userId=${userId}`);
  await db.del(`/users/${userId}`);
}
