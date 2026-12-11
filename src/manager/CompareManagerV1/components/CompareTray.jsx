import { Alert, Avatar, Box, Button, Chip, Paper, Snackbar, Typography } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useCompare } from '../../../hooks/useCompare';

// Floating tray shown on every page except /compare.
export default function CompareTray() {
  const { items, max, remove, clear, notice, clearNotice } = useCompare();
  const { pathname } = useLocation();
  const show = items.length > 0 && pathname !== '/compare';
  return (
    <>
      {show && <Box sx={{ height: 96 }} aria-hidden />}
      {show && (
        <Paper
          elevation={8}
          variant="elevation"
          sx={{ position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 1200, p: 1.25, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', maxWidth: 'calc(100% - 32px)' }}
        >
          <Typography variant="body2" fontWeight={600} sx={{ px: 1 }}>Compare {items.length}/{max}</Typography>
          {items.map((g) => (
            <Chip key={g.gameId} label={g.title} onDelete={() => remove(g.gameId)} avatar={g.cover ? <Avatar src={g.cover} /> : undefined} sx={{ maxWidth: 180 }} />
          ))}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" onClick={clear}>Clear</Button>
            <Button size="small" variant="contained" component={RouterLink} to={`/compare?ids=${items.map((g) => g.gameId).join(',')}`}>Compare</Button>
          </Box>
        </Paper>
      )}
      <Snackbar open={!!notice} autoHideDuration={3000} onClose={clearNotice} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity="warning" onClose={clearNotice} variant="filled">{notice}</Alert>
      </Snackbar>
    </>
  );
}
