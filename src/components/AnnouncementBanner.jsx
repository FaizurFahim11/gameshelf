import { Alert } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { dismissAnnouncement } from '../store/siteSlice';

export default function AnnouncementBanner() {
  const { announcement, dismissedId } = useSelector((s) => s.site);
  const dispatch = useDispatch();
  if (!announcement || announcement.id === dismissedId) return null;
  return (
    <Alert
      severity={announcement.severity || 'info'}
      onClose={() => dispatch(dismissAnnouncement())}
      sx={{ borderRadius: 0, justifyContent: 'center' }}
    >
      {announcement.message}
    </Alert>
  );
}
