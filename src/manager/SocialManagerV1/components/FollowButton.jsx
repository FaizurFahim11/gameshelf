import { useState } from 'react';
import { Button, Snackbar } from '@mui/material';
import { useSelector } from 'react-redux';
import { useFollow } from '../../../hooks/useFollow';

// Hidden for guests, admins and on your own profile.
export default function FollowButton({ userId, size = 'medium', onChange }) {
  const session = useSelector((s) => s.user.session);
  const { isFollowing, toggleFollow, busy } = useFollow();
  const [msg, setMsg] = useState('');
  if (!session || session.role !== 'user' || Number(userId) === Number(session.id)) return null;
  const following = isFollowing(userId);
  const click = async () => {
    try {
      await toggleFollow(userId);
      onChange?.(!following);
    } catch {
      setMsg('Could not update follow. Try again.');
    }
  };
  return (
    <>
      <Button size={size} variant={following ? 'outlined' : 'contained'} onClick={click} disabled={busy}>
        {following ? 'Following' : 'Follow'}
      </Button>
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
