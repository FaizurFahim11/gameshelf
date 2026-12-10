import { Box, CircularProgress } from '@mui/material';

export default function Loader({ label = 'Loading…', inline = false }) {
  return (
    <Box role="status" aria-label={label} sx={{ display: 'flex', justifyContent: 'center', py: inline ? 1 : 6 }}>
      <CircularProgress size={inline ? 24 : 40} />
    </Box>
  );
}
