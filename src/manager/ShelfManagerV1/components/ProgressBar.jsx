import { Box, LinearProgress, Typography } from '@mui/material';

export default function ProgressBar({ value, max, label }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <Box>
      {label && <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{label}</Typography>}
      <LinearProgress variant="determinate" value={pct} sx={{ height: 8, borderRadius: 4 }} aria-label={label} />
    </Box>
  );
}
