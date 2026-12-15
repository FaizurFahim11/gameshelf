import { useState } from 'react';
import { Alert, Avatar, Box, Button, Chip, IconButton, List, ListItem, ListItemAvatar, ListItemText, Paper, Snackbar, TextField, Tooltip } from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import { useAdmin } from '../context/AdminContext';

export default function FeaturedEditor() {
  const { featured, addFeaturedById, moveFeatured, spotlight, unfeature } = useAdmin();
  const [rawgId, setRawgId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toRemove, setToRemove] = useState(null);
  const [msg, setMsg] = useState('');

  const add = async (e) => {
    e.preventDefault();
    if (!/^\d+$/.test(rawgId.trim())) { setError('Enter a numeric RAWG id (e.g. 3498).'); return; }
    setBusy(true);
    setError('');
    try {
      const name = await addFeaturedById(Number(rawgId.trim()));
      setMsg(`Featured ${name}.`);
      setRawgId('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const act = (fn) => fn().catch(() => setMsg('Could not save. Try again.'));

  return (
    <>
      <Paper component="form" onSubmit={add} noValidate sx={{ p: 2, mb: 2, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <TextField size="small" label="RAWG game id" value={rawgId} onChange={(e) => setRawgId(e.target.value)} error={!!error && !error.includes('already')} helperText={' '} />
        <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Adding…' : 'Add to featured'}</Button>
      </Paper>
      {error && <Alert severity={error.includes('already') ? 'info' : 'error'} sx={{ mb: 2 }}>{error}</Alert>}
      {featured.loading && <Loader />}
      {featured.error && <ErrorBox message={featured.error} onRetry={featured.reload} />}
      {featured.data && featured.data.length === 0 && <EmptyState title="Nothing featured" message="Add a game by its RAWG id above." />}
      {featured.data && featured.data.length > 0 && (
        <Paper>
          <List>
            {featured.data.map((f, i) => (
              <ListItem
                key={f.id}
                divider
                secondaryAction={
                  <Box>
                    <Tooltip title="Move up"><span><IconButton disabled={i === 0} onClick={() => act(() => moveFeatured(i, -1))} aria-label="move up"><ArrowUpwardIcon /></IconButton></span></Tooltip>
                    <Tooltip title="Move down"><span><IconButton disabled={i === featured.data.length - 1} onClick={() => act(() => moveFeatured(i, 1))} aria-label="move down"><ArrowDownwardIcon /></IconButton></span></Tooltip>
                    <Tooltip title="Make Game of the Week"><IconButton onClick={() => act(() => spotlight(f))} aria-label="set spotlight" color={f.spotlight ? 'warning' : 'default'}>{f.spotlight ? <StarIcon /> : <StarBorderIcon />}</IconButton></Tooltip>
                    <Tooltip title="Remove"><IconButton onClick={() => setToRemove(f)} aria-label="remove"><DeleteOutlineIcon /></IconButton></Tooltip>
                  </Box>
                }
                sx={{ pr: 24 }}
              >
                <ListItemAvatar><Avatar variant="rounded" src={f.cover || undefined} alt="" sx={{ width: 64, height: 40, mr: 2 }} /></ListItemAvatar>
                <ListItemText primary={<>{i + 1}. {f.title} {f.spotlight && <Chip size="small" color="secondary" label="Game of the Week" sx={{ ml: 1 }} />}</>} secondary={`RAWG id ${f.gameId}`} />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
      <ConfirmDialog
        open={!!toRemove} title={`Remove ${toRemove?.title} from featured?`} confirmLabel="Remove"
        onConfirm={() => { const f = toRemove; setToRemove(null); act(() => unfeature(f)); }}
        onClose={() => setToRemove(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
