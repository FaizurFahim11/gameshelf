import { Box } from '@mui/material';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';

// Game art with a placeholder for null background_image.
export default function Cover({ src, alt, height = 160, width = '100%', sx }) {
  if (!src) {
    return (
      <Box
        role="img"
        aria-label={alt ? `${alt} (no cover)` : 'No cover'}
        sx={{ height, width, display: 'grid', placeItems: 'center', bgcolor: 'action.hover', color: 'text.disabled', ...sx }}
      >
        <SportsEsportsIcon sx={{ fontSize: Math.min(56, typeof height === 'number' ? height / 2.5 : 48) }} />
      </Box>
    );
  }
  return (
    <Box
      component="img"
      src={src.replace('/media/games/', '/media/crop/600/400/games/')}
      alt={alt}
      loading="lazy"
      sx={{ height, width, objectFit: 'cover', display: 'block', ...sx }}
    />
  );
}
