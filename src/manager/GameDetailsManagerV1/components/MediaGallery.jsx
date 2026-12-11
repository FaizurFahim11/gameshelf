import { useState } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import Lightbox from './Lightbox';
import { useGameDetails } from '../context/GameDetailsContext';

export default function MediaGallery() {
  const { media } = useGameDetails();
  const [index, setIndex] = useState(null);
  if (media.loading) return <Loader />;
  if (media.error) return <ErrorBox message={media.error} onRetry={media.reload} />;
  const { screenshots = [], trailers = [] } = media.data || {};
  return (
    <>
      <Typography variant="h6" sx={{ mb: 1 }}>Screenshots</Typography>
      {screenshots.length === 0 ? (
        <Typography color="text.secondary">None listed</Typography>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {screenshots.map((s, i) => (
            <ButtonBase key={s.id} onClick={() => setIndex(i)} sx={{ borderRadius: 1, overflow: 'hidden' }} aria-label={`Open screenshot ${i + 1}`}>
              <Box component="img" src={s.image} alt={`Screenshot ${i + 1}`} loading="lazy" sx={{ width: '100%', height: 130, objectFit: 'cover' }} />
            </ButtonBase>
          ))}
        </Box>
      )}
      <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Trailers</Typography>
      {trailers.length === 0 ? (
        <Typography color="text.secondary">None listed</Typography>
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {trailers.slice(0, 4).map((t) => (
            <Box key={t.id}>
              <Box component="video" controls preload="none" poster={t.preview} src={t.data?.max || t.data?.['480']} sx={{ width: '100%', borderRadius: 1 }} />
              <Typography variant="body2">{t.name}</Typography>
            </Box>
          ))}
        </Box>
      )}
      <Lightbox images={screenshots} index={index} onClose={() => setIndex(null)} onChange={setIndex} />
    </>
  );
}
