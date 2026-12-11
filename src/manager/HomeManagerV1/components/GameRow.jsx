import { Box, Skeleton, Typography } from '@mui/material';
import GameCard from '../../../components/GameCard';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';

// A horizontally scrolling row with its own loading/error state.
export default function GameRow({ title, state, games }) {
  const list = games ?? state.data ?? [];
  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>{title}</Typography>
      {state.error ? (
        <ErrorBox message={state.error} onRetry={state.reload} />
      ) : (
        <Box sx={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: { xs: '70%', sm: '40%', md: '23%' }, gap: 2, overflowX: 'auto', pb: 1, scrollSnapType: 'x mandatory', '& > *': { scrollSnapAlign: 'start' } }}>
          {state.loading
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={230} />)
            : list.map((g) => <GameCard key={g.gameId} game={g} />)}
        </Box>
      )}
      {!state.loading && !state.error && list.length === 0 && <EmptyState title="No games yet" message="Check back soon." actionLabel="Search games" actionTo="/search" />}
    </Box>
  );
}
