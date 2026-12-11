import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { Link as RouterLink } from 'react-router-dom';
import Cover from '../../../components/Cover';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useCompareView } from '../context/CompareContext';
import { useCompare } from '../../../hooks/useCompare';
import { formatDate } from '../../../utils/format';

const names = (list, key) => (list || []).map((x) => x[key]?.name ?? x.name).filter(Boolean).join(', ') || '—';

const ROWS = [
  { label: 'Released', get: (g) => (g.tba ? 'TBA' : formatDate(g.released)) },
  { label: 'Metacritic', get: (g) => g.metacritic ?? '—', best: (g) => g.metacritic ?? -1 },
  { label: 'RAWG rating', get: (g) => (g.rating ? `${g.rating} / 5` : '—'), best: (g) => g.rating ?? -1 },
  { label: 'Average playtime', get: (g) => (g.playtime ? `${g.playtime} h` : 'Unknown') },
  { label: 'Platforms', get: (g) => names(g.platforms, 'platform') },
  { label: 'Genres', get: (g) => names(g.genres) },
  { label: 'ESRB', get: (g) => g.esrb_rating?.name ?? '—' },
  { label: 'Developers', get: (g) => names(g.developers) },
];

export default function CompareTable() {
  const { ids, columns, retry, removeId } = useCompareView();
  const { remove } = useCompare();
  const loaded = ids.map((id) => columns[id]?.game).filter(Boolean);

  const bestFor = (row) => {
    if (!row.best || loaded.length < 2) return null;
    const max = Math.max(...loaded.map(row.best));
    return max > 0 ? max : null;
  };

  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 560, tableLayout: 'fixed' }} aria-label="game comparison">
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 150 }} />
            {ids.map((id) => {
              const col = columns[id] || { loading: true };
              return (
                <TableCell key={id} sx={{ verticalAlign: 'top' }}>
                  {col.loading && <Loader inline />}
                  {col.error && <ErrorBox message={col.error} onRetry={() => retry(id)} sx={{ my: 0 }} />}
                  {col.game && (
                    <Box>
                      <Box sx={{ position: 'relative' }}>
                        <Cover src={col.game.background_image} alt={col.game.name} height={110} sx={{ borderRadius: 1 }} />
                        <IconButton
                          size="small" aria-label={`remove ${col.game.name}`}
                          onClick={() => { remove(Number(id)); removeId(id); }}
                          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'background.paper' }}
                        ><CloseIcon fontSize="small" /></IconButton>
                      </Box>
                      <Button component={RouterLink} to={`/games/${id}`} sx={{ mt: 1, px: 0, justifyContent: 'flex-start', textAlign: 'left' }}>
                        {col.game.name}
                      </Button>
                    </Box>
                  )}
                </TableCell>
              );
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {ROWS.map((row) => {
            const best = bestFor(row);
            return (
              <TableRow key={row.label}>
                <TableCell component="th" scope="row"><Typography variant="body2" fontWeight={600}>{row.label}</Typography></TableCell>
                {ids.map((id) => {
                  const g = columns[id]?.game;
                  if (!g) return <TableCell key={id}>—</TableCell>;
                  const isBest = best !== null && row.best(g) === best;
                  return (
                    <TableCell key={id}>
                      {isBest ? <Chip size="small" color="success" label={row.get(g)} /> : row.get(g)}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
