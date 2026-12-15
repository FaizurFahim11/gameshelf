import { Box, Paper, Typography } from '@mui/material';
import { useAdmin } from '../context/AdminContext';

export default function AnalyticsCards() {
  const { analytics } = useAdmin();
  const c = analytics.counts;
  const tiles = [
    ['Players', c.users], ['Admins', c.admins], ['Favourites', c.favorites], ['Shelves', c.shelves],
    ['Games shelved', c.items], ['Reviews', c.reviews], ['Hours logged', c.hours],
  ];
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)', md: 'repeat(7, 1fr)' }, mb: 3 }}>
      {tiles.map(([label, value]) => (
        <Paper key={label} sx={{ p: 2 }}>
          <Typography variant="h4">{value}</Typography>
          <Typography color="text.secondary">{label}</Typography>
        </Paper>
      ))}
    </Box>
  );
}
