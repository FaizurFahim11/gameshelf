import { useEffect, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { useLocation } from 'react-router-dom';

// Shows a one-off message passed with navigate(to, { state: { notice } }).
export default function RouteNotice() {
  const location = useLocation();
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    if (location.state?.notice) setNotice(location.state.notice);
  }, [location.key, location.state]);
  return (
    <Snackbar open={!!notice} autoHideDuration={6000} onClose={() => setNotice(null)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert severity={notice?.severity || 'info'} onClose={() => setNotice(null)} variant="filled">{notice?.message}</Alert>
    </Snackbar>
  );
}
