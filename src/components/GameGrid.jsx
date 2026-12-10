import { Box } from '@mui/material';

export default function GameGrid({ children, min = 200 }) {
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: `repeat(auto-fill, minmax(${min}px, 1fr))` } }}>
      {children}
    </Box>
  );
}
