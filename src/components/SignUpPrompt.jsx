import { Alert, Button, Snackbar } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function SignUpPrompt({ open, onClose, message }) {
  return (
    <Snackbar open={open} autoHideDuration={6000} onClose={onClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
      <Alert
        severity="info"
        onClose={onClose}
        variant="filled"
        action={<Button color="inherit" size="small" component={RouterLink} to="/register">Sign up</Button>}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
