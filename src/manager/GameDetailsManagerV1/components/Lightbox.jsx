import { useEffect } from 'react';
import { Box, Dialog, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export default function Lightbox({ images, index, onClose, onChange }) {
  const open = index !== null && index >= 0;
  const prev = () => onChange((index - 1 + images.length) % images.length);
  const next = () => onChange((index + 1) % images.length);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;
  return (
    <Dialog open onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: { bgcolor: 'black', position: 'relative' } }}>
      <IconButton aria-label="close" onClick={onClose} sx={{ position: 'absolute', top: 8, right: 8, color: '#fff', zIndex: 1 }}><CloseIcon /></IconButton>
      <Box component="img" src={images[index].image} alt={`Screenshot ${index + 1}`} sx={{ width: '100%', maxHeight: '80vh', objectFit: 'contain' }} />
      <IconButton aria-label="previous" onClick={prev} sx={{ position: 'absolute', top: '50%', left: 8, color: '#fff', bgcolor: 'rgba(0,0,0,.4)' }}><ChevronLeftIcon /></IconButton>
      <IconButton aria-label="next" onClick={next} sx={{ position: 'absolute', top: '50%', right: 8, color: '#fff', bgcolor: 'rgba(0,0,0,.4)' }}><ChevronRightIcon /></IconButton>
      <Typography sx={{ color: '#fff', textAlign: 'center', py: 1 }}>{index + 1} / {images.length}</Typography>
    </Dialog>
  );
}
