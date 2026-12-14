import { Box, Button, LinearProgress, Paper, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useStats } from '../context/StatsContext';

export default function GoalProgress() {
  const { stats, year } = useStats();
  const { goal, completedThisYear } = stats;
  return (
    <Paper sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6">Goal {year}</Typography>
      {goal > 0 ? (
        <Box sx={{ mt: 1 }}>
          <Typography variant="h4">{completedThisYear} of {goal}</Typography>
          <LinearProgress variant="determinate" value={Math.min(100, (completedThisYear / goal) * 100)} sx={{ height: 10, borderRadius: 5, my: 1 }} />
          <Typography variant="body2" color="text.secondary">
            {completedThisYear >= goal ? 'Goal reached!' : `${goal - completedThisYear} to go`}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ mt: 1 }}>
          <Typography color="text.secondary">No yearly goal set.</Typography>
          <Button component={RouterLink} to="/profile" sx={{ mt: 1, px: 0 }}>Set a goal</Button>
        </Box>
      )}
    </Paper>
  );
}
