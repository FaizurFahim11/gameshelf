import { useState } from 'react';
import { IconButton, List, ListItem, ListItemText, Paper, Snackbar, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useShelf } from '../context/ShelfContext';
import { formatDate, formatHours } from '../../../utils/format';

export default function SessionList() {
  const { journal, removeSession } = useShelf();
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const sessions = journal.data.sessions;

  const confirm = async () => {
    setBusy(true);
    try { await removeSession(toDelete); } catch { setMsg('Could not delete the session.'); } finally { setBusy(false); setToDelete(null); }
  };

  return (
    <Paper sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ p: 2, pb: 0 }}>Play journal</Typography>
      {sessions.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2 }}>No sessions yet. Log your first one above.</Typography>
      ) : (
        <List>
          {sessions.map((s) => (
            <ListItem key={s.id} divider secondaryAction={<IconButton edge="end" aria-label="delete session" onClick={() => setToDelete(s)}><DeleteOutlineIcon /></IconButton>}>
              <ListItemText primary={`${formatDate(s.date)} · ${formatHours(s.minutes)}`} secondary={s.note || null} />
            </ListItem>
          ))}
        </List>
      )}
      <ConfirmDialog open={!!toDelete} busy={busy} title="Delete this session?" message={toDelete ? `${formatHours(toDelete.minutes)} on ${formatDate(toDelete.date)}` : ''} onConfirm={confirm} onClose={() => setToDelete(null)} />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </Paper>
  );
}
