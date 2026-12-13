import { useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import FormErrors from '../../../components/FormErrors';
import { useShelf } from '../context/ShelfContext';
import { todayISO } from '../../../utils/format';

export default function SessionForm() {
  const { logSession } = useShelf();
  const [form, setForm] = useState({ date: todayISO(), minutes: '', note: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ busy: false, error: '' });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    const minutes = Number(form.minutes);
    if (!form.date) errs.date = 'Pick a date.';
    else if (form.date > todayISO()) errs.date = 'The date cannot be in the future.';
    if (!form.minutes || !Number.isInteger(minutes) || minutes <= 0) errs.minutes = 'Enter whole minutes above 0.';
    else if (minutes > 24 * 60) errs.minutes = 'A session cannot be longer than 24 hours.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus({ busy: true, error: '' });
    try {
      await logSession({ date: form.date, minutes, note: form.note.trim() });
      setForm({ date: todayISO(), minutes: '', note: '' });
      setStatus({ busy: false, error: '' });
    } catch {
      setStatus({ busy: false, error: 'Could not save the session. Try again.' });
    }
  };

  return (
    <Paper component="form" onSubmit={submit} noValidate sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" sx={{ mb: 1.5 }}>Log a session</Typography>
      <FormErrors errors={errors} />
      {status.error && <Alert severity="error" sx={{ mb: 1.5 }}>{status.error}</Alert>}
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '160px 140px 1fr auto' }, alignItems: 'flex-start' }}>
        <TextField size="small" type="date" label="Date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={!!errors.date} helperText={errors.date || ' '} InputLabelProps={{ shrink: true }} inputProps={{ max: todayISO() }} />
        <TextField size="small" type="number" label="Minutes" value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} error={!!errors.minutes} helperText={errors.minutes || ' '} inputProps={{ min: 1, step: 5 }} />
        <TextField size="small" label="Note (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} inputProps={{ maxLength: 140 }} helperText=" " />
        <Button type="submit" variant="contained" disabled={status.busy}>Add</Button>
      </Box>
    </Paper>
  );
}
