import { Paper, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { useGameDetails } from '../context/GameDetailsContext';

export default function RatingDistribution() {
  const { community } = useGameDetails();
  if (!community.count) return null;
  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Typography variant="h6">Community ratings</Typography>
      <BarChart
        height={200}
        layout="horizontal"
        yAxis={[{ scaleType: 'band', data: ['1★', '2★', '3★', '4★', '5★'] }]}
        xAxis={[{ tickMinStep: 1 }]}
        series={[{ data: community.dist, label: 'Reviews' }]}
        slotProps={{ legend: { hidden: true } }}
        margin={{ left: 40, right: 20, top: 10, bottom: 30 }}
      />
    </Paper>
  );
}
