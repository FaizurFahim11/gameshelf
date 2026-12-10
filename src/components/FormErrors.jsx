import { Alert, Box } from '@mui/material';

// Every form shows its validation errors together in one alert (fields are also highlighted).
export default function FormErrors({ errors, sx }) {
  const list = (Array.isArray(errors) ? errors : Object.values(errors || {})).filter(Boolean);
  if (!list.length) return null;
  return (
    <Alert severity="error" role="alert" sx={{ mb: 2, ...sx }}>
      {list.length === 1 ? list[0] : <Box component="ul" sx={{ m: 0, pl: 2 }}>{list.map((e) => <li key={e}>{e}</li>)}</Box>}
    </Alert>
  );
}
