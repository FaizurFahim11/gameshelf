import { useState } from 'react';
import { Button, Snackbar } from '@mui/material';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAddOutlined';
import BookmarkAddedIcon from '@mui/icons-material/BookmarkAdded';
import { useSelector } from 'react-redux';
import { addToWishlist, removeFromWishlist } from '../../../api/wishlistApi';
import SignUpPrompt from '../../../components/SignUpPrompt';

// row: the wishlist record for this game, or null. onChange(newRowOrNull).
// Guests get a sign-up prompt; admins do not keep wishlists, so it is hidden for them.
export default function WishlistButton({ game, row, onChange, size = 'small' }) {
  const session = useSelector((s) => s.user.session);
  const [prompt, setPrompt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (session?.role === 'admin') return null;

  const click = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) { setPrompt(true); return; }
    setBusy(true);
    try {
      if (row) { await removeFromWishlist(row.id); onChange?.(null); }
      else onChange?.(await addToWishlist(session.id, game));
    } catch {
      setError('Could not update your wishlist.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button size={size} onClick={click} disabled={busy} startIcon={row ? <BookmarkAddedIcon /> : <BookmarkAddIcon />} color={row ? 'secondary' : 'primary'}>
        {row ? 'Wishlisted' : 'Wishlist'}
      </Button>
      <SignUpPrompt open={prompt} onClose={() => setPrompt(false)} message="An account adds a wishlist and release alerts." />
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError('')} message={error} />
    </>
  );
}
