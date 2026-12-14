import { Paper, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { useStats } from '../context/StatsContext';

export default function GenreChart() {
  const { stats } = useStats();
  const top = stats.genreList.slice(0, 6);
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6">Hours by genre</Typography>
      {top.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4 }}>No genre data yet. Log sessions to see where your time goes.</Typography>
      ) : (
        <PieChart
          height={260}
          series={[{
            data: top.map((g, i) => ({ id: i, value: g.hours, label: g.name })),
            innerRadius: 50, paddingAngle: 2, cornerRadius: 4,
            valueFormatter: (v) => `${v.value} h`,
          }]}
          margin={{ right: 140 }}
        />
      )}
    </Paper>
  );
}
