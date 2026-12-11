import { Box, Button, Chip, Paper, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Cover from '../../../components/Cover';
import ErrorBox from '../../../components/ErrorBox';
import { useHome } from '../context/HomeContext';
import { formatDate } from '../../../utils/format';

export default function SpotlightHero() {
  const { featured, spotlight } = useHome();
  if (featured.loading) return <Skeleton variant="rounded" height={280} sx={{ mb: 4 }} />;
  if (featured.error) return <ErrorBox message={`Featured games: ${featured.error}`} onRetry={featured.reload} />;
  if (!spotlight) return null;
  return (
    <Paper sx={{ position: 'relative', overflow: 'hidden', mb: 4, minHeight: 280, display: 'flex', alignItems: 'flex-end' }}>
      {spotlight.cover
        ? <Cover src={spotlight.cover} alt={spotlight.title} height="100%" sx={{ position: 'absolute', inset: 0 }} />
        : <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #3a2f8f, #0f6b5a)' }} />}
      <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,.1))' }} />
      <Box sx={{ position: 'relative', p: { xs: 2, md: 4 }, color: '#fff' }}>
        <Chip label="Game of the Week" color="secondary" size="small" sx={{ mb: 1, fontWeight: 700 }} />
        <Typography variant="h4" component="h2">{spotlight.title}</Typography>
        <Typography sx={{ opacity: 0.8, mb: 2 }}>Released {formatDate(spotlight.released)}</Typography>
        <Button variant="contained" component={RouterLink} to={`/games/${spotlight.gameId}`}>View game</Button>
      </Box>
    </Paper>
  );
}
