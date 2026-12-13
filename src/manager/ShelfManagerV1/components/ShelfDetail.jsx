import { useState } from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ShelfItemRow from './ShelfItemRow';
import ShelfForm from './ShelfForm';
import ProgressBar from './ProgressBar';
import PageHeader from '../../../components/PageHeader';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import { useShelf } from '../context/ShelfContext';
import { formatHours } from '../../../utils/format';

export default function ShelfDetail() {
  const { detail, isOwner, editShelf } = useShelf();
  const [edit, setEdit] = useState(false);
  if (detail.loading) return <Loader />;
  if (detail.error) return <ErrorBox message={detail.error} onRetry={detail.reload} />;
  const { shelf, items, minutes } = detail.data;
  const owner = isOwner(shelf);
  const done = items.filter((i) => i.status === 'Completed').length;
  const total = items.reduce((s, i) => s + (minutes[i.id] || 0), 0);

  return (
    <>
      <PageHeader
        title={shelf.name}
        subtitle={`${done} of ${items.length} completed · ${formatHours(total)} logged`}
        action={
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={shelf.isPublic ? 'Public' : 'Private'} variant="outlined" />
            {owner ? (
              <>
                <Button onClick={() => setEdit(true)}>Edit</Button>
                <Button component={RouterLink} to="/shelves">All shelves</Button>
              </>
            ) : (
              <Button component={RouterLink} to={`/users/${shelf.userId}`}>Owner's profile</Button>
            )}
          </Stack>
        }
      />
      <Box sx={{ mb: 3 }}><ProgressBar value={done} max={items.length} /></Box>
      {items.length === 0 ? (
        <EmptyState title="This shelf is empty" message={owner ? 'Open any game and use “Add to shelf”.' : 'Nothing here yet.'} actionLabel={owner ? 'Find games' : undefined} actionTo="/search" />
      ) : (
        items.map((i) => <ShelfItemRow key={i.id} item={i} minutes={minutes[i.id] || 0} editable={owner} />)
      )}
      {owner && (
        <ShelfForm open={edit} initial={shelf} title="Edit shelf" onClose={() => setEdit(false)} onSave={(data) => editShelf(shelf.id, data)} />
      )}
      {!owner && <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>You are viewing a public shelf.</Typography>}
    </>
  );
}
