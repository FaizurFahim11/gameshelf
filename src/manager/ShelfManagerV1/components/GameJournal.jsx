import { useState } from 'react';
import { Box, Breadcrumbs, Link, Paper, Snackbar, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Cover from '../../../components/Cover';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import NotFound from '../../../components/NotFound';
import StatusSelect from './StatusSelect';
import ProgressBar from './ProgressBar';
import SessionForm from './SessionForm';
import SessionList from './SessionList';
import AchievementChecklist from './AchievementChecklist';
import { hoursLabel } from './ShelfItemRow';
import { useShelf } from '../context/ShelfContext';
import { formatDate, toHours } from '../../../utils/format';

export default function GameJournal() {
  const { journal, journalMinutes, changeItem } = useShelf();
  const [msg, setMsg] = useState('');
  if (journal.loading) return <Loader />;
  if (journal.status === 404) return <NotFound what="game on this shelf" />;
  if (journal.error) return <ErrorBox message={journal.error} onRetry={journal.reload} />;
  const { shelf, item } = journal.data;
  const change = (patch) => changeItem(item, patch).catch(() => setMsg('Could not save the change.'));

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/shelves" underline="hover">Shelves</Link>
        <Link component={RouterLink} to={`/shelves/${shelf.id}`} underline="hover">{shelf.name}</Link>
        <Typography color="text.primary">{item.title}</Typography>
      </Breadcrumbs>
      <Paper sx={{ p: 2, mb: 3, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '200px 1fr' } }}>
        <Box sx={{ borderRadius: 1, overflow: 'hidden' }}><Cover src={item.cover} alt={item.title} height={120} /></Box>
        <Box>
          <Typography variant="h5" component="h1">
            <Link component={RouterLink} to={`/games/${item.gameId}`} color="inherit" underline="hover">{item.title}</Link>
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {item.startedAt ? `Started ${formatDate(item.startedAt)}` : 'Not started yet'}
            {item.finishedAt ? ` · Finished ${formatDate(item.finishedAt)}` : ''}
          </Typography>
          <Stack direction="row" spacing={1.5} sx={{ mb: 2, flexWrap: 'wrap', rowGap: 1 }}>
            <StatusSelect value={item.status} onChange={(status) => change({ status })} />
            <StatusSelect kind="platform" value={item.platform} onChange={(platform) => change({ platform })} />
          </Stack>
          {item.avgPlaytime > 0
            ? <ProgressBar value={toHours(journalMinutes)} max={item.avgPlaytime} label={hoursLabel(journalMinutes, item.avgPlaytime)} />
            : <Typography color="text.secondary">{hoursLabel(journalMinutes, 0)}</Typography>}
        </Box>
      </Paper>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <Box>
          <SessionForm />
          <SessionList />
        </Box>
        <AchievementChecklist />
      </Box>
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
