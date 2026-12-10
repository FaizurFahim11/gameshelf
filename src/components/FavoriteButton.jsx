import { useState } from 'react';
import { IconButton, Snackbar, Tooltip } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useFavorites } from '../hooks/useFavorites';
import SignUpPrompt from './SignUpPrompt';

export default function FavoriteButton({ game, size = 'small' }) {
  const { isFavorite, toggle } = useFavorites();
  const [prompt, setPrompt] = useState(false);
  const [error, setError] = useState('');
  const fav = isFavorite(game.gameId);

  const onClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await toggle(game);
      if (res.guest && res.added) setPrompt(true);
    } catch {
      setError('Could not update favourites. Try again.');
    }
  };

  return (
    <>
      <Tooltip title={fav ? 'Remove from favourites' : 'Add to favourites'}>
        <IconButton size={size} onClick={onClick} aria-pressed={fav} aria-label="favourite" color={fav ? 'error' : 'default'}>
          {fav ? <FavoriteIcon fontSize="inherit" /> : <FavoriteBorderIcon fontSize="inherit" />}
        </IconButton>
      </Tooltip>
      <SignUpPrompt open={prompt} onClose={() => setPrompt(false)} message="Saved in this browser. An account keeps favourites everywhere and adds shelves." />
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError('')} message={error} />
    </>
  );
}
