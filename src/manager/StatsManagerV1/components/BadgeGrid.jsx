import { Box, Paper, Tooltip, Typography } from '@mui/material';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

export default function BadgeGrid({ badges, compact = false }) {
  const shown = compact ? badges.filter((b) => b.earned) : badges;
  if (compact && shown.length === 0) return <Typography color="text.secondary">No badges yet.</Typography>;
  return (
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
      {shown.map((b) => (
        <Tooltip key={b.id} title={b.description}>
          <Paper sx={{ p: 1.5, textAlign: 'center', opacity: b.earned ? 1 : 0.45 }}>
            <Box sx={{ color: b.earned ? 'warning.main' : 'text.disabled', fontSize: 36 }}>
              {b.earned ? <MilitaryTechIcon fontSize="inherit" /> : <LockOutlinedIcon fontSize="inherit" />}
            </Box>
            <Typography fontWeight={600}>{b.label}</Typography>
            {!compact && <Typography variant="caption" color="text.secondary">{b.description}</Typography>}
          </Paper>
        </Tooltip>
      ))}
    </Box>
  );
}
