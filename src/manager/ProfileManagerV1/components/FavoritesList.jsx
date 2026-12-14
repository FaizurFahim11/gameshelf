import { Alert, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import GameCard from '../../../components/GameCard';
import GameGrid from '../../../components/GameGrid';
import EmptyState from '../../../components/EmptyState';
import { useFavorites } from '../../../hooks/useFavorites';

export default function FavoritesList({ title }) {
  const { items } = useFavorites();
  const session = useSelector((s) => s.user.session);
  return (
    <>
      {title && <Typography variant="h5" component="h2" sx={{ mb: 2 }}>{title}</Typography>}
      {!session && items.length > 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>These favourites are saved in this browser. Sign up and they move to your account.</Alert>
      )}
      {items.length === 0
        ? <EmptyState title="No favourites yet" message="Tap the heart on any game to save it here." actionLabel="Find games" actionTo="/search" />
        : <GameGrid>{items.map((g) => <GameCard key={g.gameId} game={g} />)}</GameGrid>}
    </>
  );
}
