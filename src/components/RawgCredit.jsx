import { Box, Link, Typography } from '@mui/material';

// The RAWG free plan asks for a backlink on pages that use its data.
export default function RawgCredit() {
  return (
    <Box component="footer" sx={{ py: 3, mt: 6, borderTop: 1, borderColor: 'divider', textAlign: 'center' }}>
      <Typography variant="body2" color="text.secondary">
        Game data and images from{' '}
        <Link href="https://rawg.io" target="_blank" rel="noopener noreferrer">RAWG</Link>
        {' '}· GameShelf v2 · course project
      </Typography>
    </Box>
  );
}
