import { useState } from 'react';
import { Alert, Box, Button, Chip, IconButton, List, ListItem, ListItemText, MenuItem, Paper, Snackbar, Switch, TextField, Tooltip, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import FormErrors from '../../../components/FormErrors';
import { useAdmin } from '../context/AdminContext';
import { formatDate } from '../../../utils/format';

export default function AnnouncementForm() {
  const { announcements, postAnnouncement, setActive, removeAnnouncement } = useAdmin();
  const [form, setForm] = useState({ message: '', severity: 'info' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 3) { setError('Write a message (3+ characters).'); return; }
    setError('');
    setBusy(true);
    try {
      await postAnnouncement(form);
      setForm({ message: '', severity: 'info' });
      setMsg('Posted. Every visitor now sees the banner.');
    } catch {
      setMsg('Could not post the announcement.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <FormErrors errors={[error]} />
      <Paper component="form" onSubmit={submit} noValidate sx={{ p: 2, mb: 3, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 150px auto' }, alignItems: 'flex-start' }}>
        <TextField label="Announcement" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={!!error} helperText={error || 'Posting turns off any other active announcement.'} inputProps={{ maxLength: 200 }} />
        <TextField select label="Style" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
          {['info', 'success', 'warning', 'error'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <Button type="submit" variant="contained" disabled={busy} sx={{ height: 56 }}>Post</Button>
      </Paper>
      {form.message.trim() && <Alert severity={form.severity} sx={{ mb: 3 }}>Preview: {form.message}</Alert>}
      <Typography variant="h6" sx={{ mb: 1 }}>All announcements</Typography>
      {announcements.loading && <Loader />}
      {announcements.error && <ErrorBox message={announcements.error} onRetry={announcements.reload} />}
      {announcements.data && (
        <Paper>
          <List>
            {announcements.data.length === 0 && <ListItem><ListItemText primary="No announcements yet." /></ListItem>}
            {announcements.data.map((a) => (
              <ListItem
                key={a.id} divider
                secondaryAction={
                  <Box>
                    <Tooltip title={a.active ? 'Turn off' : 'Turn on'}>
                      <Switch checked={a.active} onChange={(e) => setActive(a, e.target.checked).catch(() => setMsg('Could not update.'))} inputProps={{ 'aria-label': 'active' }} />
                    </Tooltip>
                    <IconButton aria-label="delete" onClick={() => setToDelete(a)}><DeleteOutlineIcon /></IconButton>
                  </Box>
                }
                sx={{ pr: 14 }}
              >
                <ListItemText primary={a.message} secondary={<>{formatDate(a.createdAt)} <Chip size="small" label={a.severity} sx={{ ml: 1 }} /></>} secondaryTypographyProps={{ component: 'div' }} />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
      <ConfirmDialog
        open={!!toDelete} title="Delete this announcement?"
        onConfirm={() => { const a = toDelete; setToDelete(null); removeAnnouncement(a).catch(() => setMsg('Could not delete.')); }}
        onClose={() => setToDelete(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
