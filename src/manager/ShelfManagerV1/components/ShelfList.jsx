import { useState } from 'react';
import { Box, Button, Card, CardActionArea, CardActions, CardContent, Chip, Snackbar, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link as RouterLink } from 'react-router-dom';
import ShelfForm from './ShelfForm';
import ProgressBar from './ProgressBar';
import ConfirmDialog from '../../../components/ConfirmDialog';
import PageHeader from '../../../components/PageHeader';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import Cover from '../../../components/Cover';
import { useShelf } from '../context/ShelfContext';
import { formatHours } from '../../../utils/format';

export default function ShelfList() {
  const { overview, addShelf, editShelf, removeShelf } = useShelf();
  const [form, setForm] = useState({ open: false, shelf: null });
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const header = (
    <PageHeader
      title="My shelves"
      subtitle="Group games, track status and hours, and share public shelves."
      action={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setForm({ open: true, shelf: null })}>New shelf</Button>}
    />
  );
  if (overview.loading) return <>{header}<Loader /></>;
  if (overview.error) return <>{header}<ErrorBox message={overview.error} onRetry={overview.reload} /></>;
  const { shelves, items, minutes } = overview.data;

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await removeShelf(toDelete.id);
      setMsg(`Deleted "${toDelete.name}" with its games and sessions.`);
    } catch {
      setMsg('Could not delete the shelf.');
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <>
      {header}
      {shelves.length === 0 ? (
        <EmptyState title="No shelves yet" message="Create a shelf like “Backlog” or “Summer RPGs”, then add games from any game page." actionLabel="Create a shelf" onAction={() => setForm({ open: true, shelf: null })} />
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' } }}>
          {shelves.map((s) => {
            const own = items.filter((i) => Number(i.shelfId) === Number(s.id));
            const done = own.filter((i) => i.status === 'Completed').length;
            const mins = own.reduce((sum, i) => sum + (minutes[i.id] || 0), 0);
            return (
              <Card key={s.id} sx={{ display: 'flex', flexDirection: 'column' }}>
                <CardActionArea component={RouterLink} to={`/shelves/${s.id}`} sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', height: 70 }}>
                    {[0, 1, 2, 3].map((n) => <Cover key={n} src={own[n]?.cover} alt="" height={70} />)}
                  </Box>
                  <CardContent>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                      <Typography variant="h6" sx={{ flexGrow: 1 }} noWrap>{s.name}</Typography>
                      <Chip size="small" label={s.isPublic ? 'Public' : 'Private'} variant="outlined" />
                    </Stack>
                    <ProgressBar value={done} max={own.length} label={`${done} of ${own.length} completed · ${formatHours(mins)}`} />
                  </CardContent>
                </CardActionArea>
                <CardActions>
                  <Button size="small" onClick={() => setForm({ open: true, shelf: s })}>Edit</Button>
                  <Button size="small" color="error" onClick={() => setToDelete(s)}>Delete</Button>
                </CardActions>
              </Card>
            );
          })}
        </Box>
      )}
      <ShelfForm
        open={form.open}
        initial={form.shelf}
        title={form.shelf ? 'Edit shelf' : 'New shelf'}
        onClose={() => setForm({ open: false, shelf: null })}
        onSave={(data) => (form.shelf ? editShelf(form.shelf.id, data) : addShelf(data))}
      />
      <ConfirmDialog
        open={!!toDelete} busy={busy}
        title={`Delete "${toDelete?.name}"?`}
        message="Its games and every logged play session will be deleted too. This cannot be undone."
        onConfirm={confirmDelete} onClose={() => setToDelete(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
