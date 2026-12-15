import { Box, Link, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { Link as RouterLink } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { MONTHS } from '../../StatsManagerV1/context/StatsContext';

function Ranked({ title, rows, value }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6">{title}</Typography>
      {rows.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 2 }}>No data yet.</Typography>
      ) : (
        <List dense>
          {rows.map((r, i) => (
            <ListItem key={r.gameId} disableGutters>
              <ListItemText
                primary={<>{i + 1}. <Link component={RouterLink} to={`/games/${r.gameId}`} underline="hover">{r.title}</Link></>}
                secondary={value(r)}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Paper>
  );
}

export default function AnalyticsCharts() {
  const { analytics } = useAdmin();
  const { topGenres, mostWishlisted, mostReviewed, highestRated, hoursPerMonth } = analytics;
  return (
    <>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, mb: 2 }}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6">Top genres on shelves</Typography>
          {topGenres.length === 0 ? <Typography color="text.secondary" sx={{ py: 2 }}>No data yet.</Typography> : (
            <BarChart
              height={280}
              layout="horizontal"
              yAxis={[{ scaleType: 'band', data: topGenres.map((g) => g.name) }]}
              series={[{ data: topGenres.map((g) => g.count), label: 'Shelf items' }]}
              slotProps={{ legend: { hidden: true } }}
              margin={{ left: 90, right: 20, top: 10, bottom: 30 }}
            />
          )}
        </Paper>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6">Hours logged this year</Typography>
          <BarChart
            height={280}
            xAxis={[{ scaleType: 'band', data: MONTHS }]}
            series={[{ data: hoursPerMonth, label: 'Hours' }]}
            slotProps={{ legend: { hidden: true } }}
            margin={{ left: 40, right: 10, top: 10, bottom: 30 }}
          />
        </Paper>
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <Ranked title="Most-wishlisted upcoming" rows={mostWishlisted} value={(r) => `${r.count} wishlists`} />
        <Ranked title="Most-reviewed" rows={mostReviewed} value={(r) => `${r.count} reviews · ${r.avg}★`} />
        <Ranked title="Highest-rated" rows={highestRated} value={(r) => `${r.avg}★ from ${r.count} reviews`} />
      </Box>
    </>
  );
}
