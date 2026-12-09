import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { follow, unfollow } from '../api/followsApi';
import { addFollowing, removeFollowing } from '../store/socialSlice';

export function useFollow() {
  const following = useSelector((s) => s.social.following);
  const session = useSelector((s) => s.user.session);
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);

  const isFollowing = useCallback((id) => following.some((f) => Number(f.followingId) === Number(id)), [following]);

  const toggleFollow = useCallback(
    async (targetId) => {
      if (!session || Number(targetId) === Number(session.id)) return;
      setBusy(true);
      try {
        const rec = following.find((f) => Number(f.followingId) === Number(targetId));
        if (rec) {
          await unfollow(rec.id);
          dispatch(removeFollowing(targetId));
        } else {
          const created = await follow(session, Number(targetId));
          dispatch(addFollowing({ id: created.id, followingId: created.followingId }));
        }
      } finally {
        setBusy(false);
      }
    },
    [following, session, dispatch],
  );

  return { following, followingIds: following.map((f) => Number(f.followingId)), isFollowing, toggleFollow, busy };
}
