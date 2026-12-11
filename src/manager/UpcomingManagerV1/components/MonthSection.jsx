import { Box, Typography } from '@mui/material';
import GameGrid from '../../../components/GameGrid';
import ReleaseCard from './ReleaseCard';

export const monthLabel = (key) =>
  key === 'TBA' ? 'Date to be announced' : new Date(`${key}-01T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

export default function MonthSection({ group }) {
  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>{monthLabel(group.key)}</Typography>
      <GameGrid>
        {group.games.map((g) => <ReleaseCard key={g.gameId} game={g} />)}
      </GameGrid>
    </Box>
  );
}
