import { Alert, Button } from '@mui/material';

export default function ErrorBox({ message = 'Something went wrong.', onRetry, sx }) {
  return (
    <Alert
      severity="error"
      sx={{ my: 2, ...sx }}
      action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : null}
    >
      {message}
    </Alert>
  );
}
