import { useState } from 'react';
import { Alert, Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function validateRegister(f) {
  const errs = {};
  if (f.name.trim().length < 2) errs.name = 'Name needs at least 2 characters.';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errs.email = 'Enter a valid email.';
  if (f.password.length < 6) errs.password = 'Password needs at least 6 characters.';
  if (f.confirm !== f.password) errs.confirm = 'Passwords do not match.';
  return errs;
}

export default function RegisterForm() {
  const { status, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const errs = validateRegister(form);
    setErrors(errs);
    if (!Object.keys(errs).length) register(form);
  };
  const list = Object.values(errors);

  return (
    <Paper component="form" onSubmit={submit} noValidate sx={{ p: { xs: 2, sm: 4 }, maxWidth: 460, mx: 'auto' }}>
      <Typography variant="h4" component="h1" sx={{ mb: 1 }}>Create an account</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>Shelves, play journals, a wishlist with release alerts, reviews and more.</Typography>
      {list.length > 0 && <Alert severity="error" sx={{ mb: 2 }}><Box component="ul" sx={{ m: 0, pl: 2 }}>{list.map((e) => <li key={e}>{e}</li>)}</Box></Alert>}
      {status.error && <Alert severity="error" sx={{ mb: 2 }}>{status.error}</Alert>}
      <TextField label="Name" fullWidth margin="normal" value={form.name} onChange={set('name')} error={!!errors.name} autoComplete="name" />
      <TextField label="Email" type="email" fullWidth margin="normal" value={form.email} onChange={set('email')} error={!!errors.email} autoComplete="email" />
      <TextField label="Password" type="password" fullWidth margin="normal" value={form.password} onChange={set('password')} error={!!errors.password} autoComplete="new-password" />
      <TextField label="Confirm password" type="password" fullWidth margin="normal" value={form.confirm} onChange={set('confirm')} error={!!errors.confirm} autoComplete="new-password" />
      <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2 }} disabled={status.busy}>{status.busy ? 'Creating…' : 'Sign up'}</Button>
      <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
        Have an account? <Link component={RouterLink} to="/login">Log in</Link>
      </Typography>
    </Paper>
  );
}
