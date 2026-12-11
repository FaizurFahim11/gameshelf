import { useState } from 'react';
import { Alert, Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginForm() {
  const { status, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState([]);

  const submit = (e) => {
    e.preventDefault();
    const errs = [];
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.push('Enter a valid email.');
    if (!form.password) errs.push('Enter your password.');
    setErrors(errs);
    if (!errs.length) login(form.email, form.password);
  };

  return (
    <Paper component="form" onSubmit={submit} noValidate sx={{ p: { xs: 2, sm: 4 }, maxWidth: 420, mx: 'auto' }}>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Log in</Typography>
      {errors.length > 0 && <Alert severity="error" sx={{ mb: 2 }}>{errors.map((e) => <div key={e}>{e}</div>)}</Alert>}
      {status.error && <Alert severity="error" sx={{ mb: 2 }}>{status.error}</Alert>}
      <TextField label="Email" type="email" autoComplete="email" fullWidth margin="normal" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <TextField label="Password" type="password" autoComplete="current-password" fullWidth margin="normal" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2 }} disabled={status.busy}>{status.busy ? 'Logging in…' : 'Log in'}</Button>
      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography variant="body2">No account? <Link component={RouterLink} to="/register">Sign up</Link></Typography>
      </Box>
    </Paper>
  );
}
