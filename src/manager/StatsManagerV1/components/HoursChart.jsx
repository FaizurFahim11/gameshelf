import { Paper, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { useStats, MONTHS } from '../context/StatsContext';

export default function HoursChart() {
  const { stats } = useStats();
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6">Hours per month</Typography>
      {stats.sessionCount === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4 }}>No sessions this year. Tip: log play sessions from any game's journal on your shelves.</Typography>
      ) : (
        <BarChart
          height={260}
          xAxis={[{ scaleType: 'band', data: MONTHS }]}
          series={[{ data: stats.hoursPerMonth, label: 'Hours', valueFormatter: (v) => `${v} h` }]}
          slotProps={{ legend: { hidden: true } }}
          margin={{ left: 40, right: 10, top: 20, bottom: 30 }}
        />
      )}
    </Paper>
  );
}
