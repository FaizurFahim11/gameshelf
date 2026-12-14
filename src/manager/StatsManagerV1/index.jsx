import { Box, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { StatsProvider, useStats } from './context/StatsContext';
import HoursChart from './components/HoursChart';
import GenreChart from './components/GenreChart';
import GoalProgress from './components/GoalProgress';
import BadgeGrid from './components/BadgeGrid';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';

function Tile({ label, value }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h4">{value}</Typography>
      <Typography color="text.secondary">{label}</Typography>
    </Paper>
  );
}

function StatsPage() {
  const { raw, stats, year, years, setYear } = useStats();
  return (
    <>
      <PageHeader
        title="Your stats"
        action={
          <TextField select size="small" label="Year" value={year} onChange={(e) => setYear(e.target.value)} sx={{ minWidth: 110 }}>
            {years.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
        }
      />
      {raw.loading && <Loader />}
      {raw.error && <ErrorBox message={raw.error} onRetry={raw.reload} />}
      {stats && (
        <>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, mb: 2 }}>
            <Tile label={`hours in ${year}`} value={stats.totalHours} />
            <Tile label="games played" value={stats.gamesPlayed} />
            <Tile label="completed" value={stats.completedThisYear} />
            <Tile label="top genre" value={stats.topGenre || '—'} />
          </Box>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, mb: 2 }}>
            <HoursChart />
            <GoalProgress />
          </Box>
          <Box sx={{ mb: 3 }}><GenreChart /></Box>
          <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>Badges</Typography>
          <BadgeGrid badges={stats.badges} />
        </>
      )}
    </>
  );
}

export default function StatsManagerV1() {
  return (
    <StatsProvider>
      <StatsPage />
    </StatsProvider>
  );
}
