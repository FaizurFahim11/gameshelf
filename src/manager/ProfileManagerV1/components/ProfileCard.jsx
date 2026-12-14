import { useState } from 'react';
import { Alert, Avatar, Box, Button, Chip, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';
import { formatDate } from '../../../utils/format';

export default function ProfileCard() {
  const { profile, saveProfile, library, isUser } = useProfile();
  const u = profile.data;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const start = () => { setForm({ name: u.name, bio: u.bio || '' }); setError(''); setEditing(true); };
  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { setError('Name needs at least 2 characters.'); return; }
    setBusy(true);
    try {
      await saveProfile({ name: form.name.trim(), bio: form.bio.trim() });
      setEditing(false);
    } catch {
      setError('Could not save. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
        <Avatar sx={{ width: 72, height: 72, fontSize: 32, bgcolor: 'primary.main' }}>{u.name[0]}</Avatar>
        {editing ? (
          <Box component="form" onSubmit={save} noValidate sx={{ flexGrow: 1, display: 'grid', gap: 1.5 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} size="small" />
            <TextField label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} size="small" multiline minRows={2} inputProps={{ maxLength: 200 }} />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button type="submit" variant="contained" disabled={busy}>Save</Button>
              <Button onClick={() => setEditing(false)}>Cancel</Button>
            </Box>
          </Box>
        ) : (
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h5">{u.name}</Typography>
            <Typography color="text.secondary">{u.email} · joined {formatDate(u.createdAt)}</Typography>
            <Chip size="small" label={u.role} sx={{ mt: 0.5, mr: 1 }} />
            {u.bio && <Typography sx={{ mt: 1 }}>{u.bio}</Typography>}
          </Box>
        )}
        {!editing && (
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={start}>Edit</Button>
            {isUser && <Button component={RouterLink} to={`/users/${u.id}`}>Public view</Button>}
          </Stack>
        )}
      </Stack>
      {isUser && library.data && (
        <Stack direction="row" spacing={3} sx={{ mt: 2 }}>
          <Typography><b>{library.data.shelves.length}</b> shelves</Typography>
          <Typography><b>{library.data.items.length}</b> games shelved</Typography>
          <Typography><b>{library.data.items.filter((i) => i.status === 'Completed').length}</b> completed</Typography>
        </Stack>
      )}
      {isUser && library.data && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">My shelves</Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', rowGap: 1 }}>
            {library.data.shelves.map((s) => (
              <Chip key={s.id} label={s.name} component={RouterLink} to={`/shelves/${s.id}`} clickable variant="outlined" />
            ))}
            <Link component={RouterLink} to="/shelves" sx={{ alignSelf: 'center' }}>Manage shelves</Link>
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
