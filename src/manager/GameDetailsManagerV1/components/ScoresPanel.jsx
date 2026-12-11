import { Box, Paper, Typography } from '@mui/material';
import { useGameDetails } from '../context/GameDetailsContext';
import { formatHours } from '../../../utils/format';

function Stat({ label, value, hint }) {
  return (
    <Paper sx={{ p: 2, textAlign: 'center' }}>
      <Typography variant="h5">{value}</Typography>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </Paper>
  );
}

export default function ScoresPanel() {
  const { game, community, mine, isUser } = useGameDetails();
  const g = game.data;
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(auto-fit, minmax(140px, 1fr))' }, mb: 3 }}>
      {g.metacritic != null && <Stat label="Metacritic" value={g.metacritic} />}
      {g.rating ? <Stat label="RAWG rating" value={`${g.rating}/5`} hint={`${g.ratings_count?.toLocaleString()} ratings`} /> : null}
      <Stat label="Community" value={community.count ? `${community.avg}/5` : '—'} hint={`${community.count} reviews`} />
      <Stat label="Avg playtime" value={g.playtime ? `${g.playtime} h` : 'Unknown'} />
      {g.esrb_rating && <Stat label="ESRB" value={g.esrb_rating.name} />}
      {isUser && mine.data && mine.data.minutes > 0 && <Stat label="You played" value={formatHours(mine.data.minutes)} />}
    </Box>
  );
}
