import { createContext, useContext, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getFeed, getActivitiesByUser } from '../../../api/activitiesApi';
import { getUser, getUsers } from '../../../api/usersApi';
import { getPublicShelves } from '../../../api/shelvesApi';
import { getItemsByUser } from '../../../api/shelfItemsApi';
import { getReviewsByUser } from '../../../api/reviewsApi';
import { getFollowers, getFollowing } from '../../../api/followsApi';
import { getSessionsByUser } from '../../../api/sessionsApi';
import { useFollow } from '../../../hooks/useFollow';
import { computeBadges } from '../../../utils/badges';
import { toHours } from '../../../utils/format';

const SocialContext = createContext(null);

export function SocialProvider({ view, children }) {
  const session = useSelector((s) => s.user.session);
  const { id } = useParams();
  const { followingIds } = useFollow();
  const followKey = followingIds.join(',');

  const feed = useLoad(() => getFeed(followingIds), [followKey], { skip: view !== 'feed' });
  const suggestions = useLoad(
    () => getUsers().then((all) => all.filter((u) => u.role === 'user' && u.id !== session.id && !followingIds.includes(u.id)).slice(0, 6)),
    [followKey], { skip: view !== 'feed' || !session },
  );

  const profile = useLoad(
    async () => {
      const user = await getUser(id);
      const [shelves, items, reviews, followers, following, sessions, activities] = await Promise.all([
        getPublicShelves(id), getItemsByUser(id), getReviewsByUser(id), getFollowers(id), getFollowing(id),
        getSessionsByUser(id, new Date().getFullYear()), getActivitiesByUser(id),
      ]);
      // Reviews store only gameId; titles come from the user's items and activities.
      const titles = {};
      [...activities, ...items].forEach((x) => { titles[x.gameId] = x.title; });
      return { user, shelves, items, reviews, followers, following, sessions, titles };
    },
    [id], { skip: view !== 'profile' },
  );

  const badges = useMemo(() => {
    if (!profile.data) return [];
    const { items, reviews, sessions, user } = profile.data;
    const year = String(new Date().getFullYear());
    const completed = items.filter((i) => i.status === 'Completed');
    return computeBadges({
      completed: completed.length,
      completedThisYear: completed.filter((i) => i.finishedAt?.startsWith(year)).length,
      hours: toHours(sessions.reduce((s, x) => s + x.minutes, 0)),
      genres: new Set(items.filter((i) => i.status !== 'Not started').flatMap((i) => i.genres || [])).size,
      reviews: reviews.length,
      goal: user.yearlyGoal || 0,
    });
  }, [profile.data]);

  return (
    <SocialContext.Provider value={{ session, feed, suggestions, profile, badges }}>
      {children}
    </SocialContext.Provider>
  );
}
export const useSocial = () => useContext(SocialContext);
