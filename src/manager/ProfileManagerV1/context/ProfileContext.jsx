import { createContext, useContext, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getUser, updateUser } from '../../../api/usersApi';
import { getWishlist, removeFromWishlist } from '../../../api/wishlistApi';
import { getShelves } from '../../../api/shelvesApi';
import { getItemsByUser } from '../../../api/shelfItemsApi';
import { updateSession } from '../../../store/userSlice';

const ProfileContext = createContext(null);

export function ProfileProvider({ view, children }) {
  const session = useSelector((s) => s.user.session);
  const dispatch = useDispatch();
  const isUser = session?.role === 'user';

  const profile = useLoad(() => getUser(session.id), [session?.id], { skip: !session || view !== 'profile' });
  const wishlist = useLoad(() => getWishlist(session.id), [session?.id], { skip: !isUser || view === 'favorites' });
  const library = useLoad(
    () => Promise.all([getShelves(session.id), getItemsByUser(session.id)]).then(([shelves, items]) => ({ shelves, items })),
    [session?.id], { skip: !isUser || view !== 'profile' },
  );

  const year = new Date().getFullYear();
  const goal = useMemo(() => {
    const items = library.data?.items || [];
    const done = items.filter((i) => i.status === 'Completed' && i.finishedAt && i.finishedAt.startsWith(String(year)));
    return { completed: new Set(done.map((i) => i.gameId)).size, target: profile.data?.yearlyGoal || 0, year };
  }, [library.data, profile.data, year]);

  const saveProfile = async (patch) => {
    const updated = await updateUser(session.id, patch);
    profile.setData(updated);
    dispatch(updateSession({ name: updated.name }));
  };

  const removeWish = async (row) => {
    await removeFromWishlist(row.id);
    wishlist.setData((list) => list.filter((w) => w.id !== row.id));
  };

  return (
    <ProfileContext.Provider value={{ session, isUser, profile, wishlist, library, goal, saveProfile, removeWish }}>
      {children}
    </ProfileContext.Provider>
  );
}
export const useProfile = () => useContext(ProfileContext);
