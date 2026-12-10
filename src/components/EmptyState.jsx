import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

// An empty message always comes with a next step.
export default function EmptyState({ title = 'Nothing here yet', message, actionLabel, actionTo, onAction, icon }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6, px: 2, color: 'text.secondary' }}>
      <Box sx={{ fontSize: 48, mb: 1 }}>{icon || <InboxOutlinedIcon fontSize="inherit" />}</Box>
      <Typography variant="h6" color="text.primary">{title}</Typography>
      {message && <Typography sx={{ mt: 1, maxWidth: 460, mx: 'auto' }}>{message}</Typography>}
      {actionLabel && (actionTo || onAction) && (
        <Button sx={{ mt: 2 }} variant="contained" component={actionTo ? RouterLink : 'button'} to={actionTo} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
