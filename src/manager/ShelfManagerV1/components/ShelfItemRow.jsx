import { useState } from 'react';
import { Box, Button, Chip, Link, Paper, Snackbar, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Cover from '../../../components/Cover';
import ConfirmDialog from '../../../components/ConfirmDialog';
import StatusSelect from './StatusSelect';
import { useShelf } from '../context/ShelfContext';
import { toHours } from '../../../utils/format';

export const hoursLabel = (minutes, avg) =>
  avg > 0 ? `${toHours(minutes)} h of ~${avg} h` : `${toHours(minutes)} h · No average available`;

export default function ShelfItemRow({ item, minutes, editable }) {
  const { changeItem, removeItem } = useShelf();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const change = async (patch) => {
    try { await changeItem(item, patch); } catch { setMsg('Could not save the change.'); }
  };
  const remove = async () => {
    setBusy(true);
    try { await removeItem(item); } catch { setMsg('Could not remove the game.'); setBusy(false); setConfirm(false); }
  };
  const to = editable ? `/shelves/${item.shelfId}/games/${item.gameId}` : `/games/${item.gameId}`;
  const color = { Completed: 'success', Playing: 'primary', Abandoned: 'default', 'Not started': 'default' }[item.status];

  return (
    <Paper sx={{ p: 1.5, mb: 1.5, display: 'flex', gap: 2, alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
      <Box sx={{ width: 96, flexShrink: 0, borderRadius: 1, overflow: 'hidden' }}><Cover src={item.cover} alt={item.title} height={60} /></Box>
      <Box sx={{ flexGrow: 1, minWidth: 160 }}>
        <Link component={RouterLink} to={to} fontWeight={600} underline="hover">{item.title}</Link>
        <Typography variant="body2" color="text.secondary">{hoursLabel(minutes, item.avgPlaytime)}{item.platform ? ` · ${item.platform}` : ''}</Typography>
      </Box>
      {editable ? (
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          <StatusSelect value={item.status} onChange={(status) => change({ status })} />
          <StatusSelect kind="platform" value={item.platform} onChange={(platform) => change({ platform })} />
          <Button color="error" size="small" onClick={() => setConfirm(true)}>Remove</Button>
        </Stack>
      ) : (
        <Chip label={item.status} color={color} size="small" />
      )}
      <ConfirmDialog
        open={confirm} busy={busy} title={`Remove ${item.title}?`}
        message="Its logged play sessions will be deleted too." confirmLabel="Remove"
        onConfirm={remove} onClose={() => setConfirm(false)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </Paper>
  );
}
