import { useState } from 'react';
import { Button, Chip, Snackbar } from '@mui/material';
import GameCard from '../../../components/GameCard';
import GameGrid from '../../../components/GameGrid';
import EmptyState from '../../../components/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useProfile } from '../context/ProfileContext';
import { todayISO } from '../../../utils/format';

export default function WishlistList() {
  const { wishlist, removeWish } = useProfile();
  const [msg, setMsg] = useState('');
  const [toRemove, setToRemove] = useState(null);
  if (wishlist.loading) return <Loader />;
  if (wishlist.error) return <ErrorBox message={wishlist.error} onRetry={wishlist.reload} />;
  const list = wishlist.data || [];
  if (!list.length) return <EmptyState title="Your wishlist is empty" message="Wishlist upcoming games and we'll alert you when they release." actionLabel="See upcoming" actionTo="/upcoming" />;
  const today = todayISO();
  return (
    <>
      <GameGrid>
        {list.map((w) => (
          <GameCard
            key={w.id}
            game={w}
            extra={
              <>
                {w.released && w.released <= today && <Chip size="small" color="success" label="Out now" />}
                <Button size="small" color="inherit" onClick={() => setToRemove(w)}>Remove</Button>
              </>
            }
          />
        ))}
      </GameGrid>
      <ConfirmDialog
        open={!!toRemove} title={`Remove ${toRemove?.title} from your wishlist?`} confirmLabel="Remove"
        message="You will no longer get a release alert for it."
        onConfirm={() => { const w = toRemove; setToRemove(null); removeWish(w).catch(() => setMsg('Could not remove.')); }}
        onClose={() => setToRemove(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
