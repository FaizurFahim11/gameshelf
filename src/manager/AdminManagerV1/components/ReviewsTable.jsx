import { useState } from 'react';
import { Box, Button, Chip, Link, Paper, Snackbar, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Stars from '../../../components/Stars';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import { useAdmin } from '../context/AdminContext';
import { formatDate } from '../../../utils/format';

// Every review on the site; an admin can delete any of them after confirming.
export default function ReviewsTable() {
  const { allReviews, users, deleteAnyReview } = useAdmin();
  const [filter, setFilter] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  if (allReviews.loading) return <Loader />;
  if (allReviews.error) return <ErrorBox message={allReviews.error} onRetry={allReviews.reload} />;
  if (!allReviews.data.length) return <EmptyState title="No reviews yet" message="Reviews written by players appear here." />;

  const nameOf = (id) => users.data?.find((u) => Number(u.id) === Number(id))?.name || `User #${id}`;
  const q = filter.trim().toLowerCase();
  const rows = allReviews.data.filter((r) => !q || r.title.toLowerCase().includes(q) || nameOf(r.userId).toLowerCase().includes(q) || r.comment.toLowerCase().includes(q));

  const confirm = async () => {
    setBusy(true);
    try {
      await deleteAnyReview(toDelete);
      setMsg('Review deleted with its votes and reports.');
    } catch {
      setMsg('Could not delete the review.');
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <TextField size="small" label="Filter by game, author or text" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ minWidth: 280 }} />
        <Typography color="text.secondary">{rows.length} of {allReviews.data.length} reviews</Typography>
      </Box>
      <TableContainer component={Paper}>
        <Table size="small" sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              <TableCell>Game</TableCell><TableCell>Author</TableCell><TableCell>Rating</TableCell>
              <TableCell>Review</TableCell><TableCell>Date</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell><Link component={RouterLink} to={`/games/${r.gameId}`} underline="hover">{r.title}</Link></TableCell>
                <TableCell><Link component={RouterLink} to={`/users/${r.userId}`} underline="hover">{nameOf(r.userId)}</Link></TableCell>
                <TableCell><Stars value={r.rating} /></TableCell>
                <TableCell sx={{ maxWidth: 320 }}>
                  {r.spoiler && <Chip size="small" color="warning" label="Spoiler" sx={{ mr: 1 }} />}
                  <Typography variant="body2" component="span">{r.comment}</Typography>
                </TableCell>
                <TableCell>{formatDate(r.date)}</TableCell>
                <TableCell align="right"><Button color="error" size="small" onClick={() => setToDelete(r)}>Delete</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <ConfirmDialog
        open={!!toDelete} busy={busy} title="Delete this review?"
        message={toDelete ? `${nameOf(toDelete.userId)}'s review of ${toDelete.title}, with its votes and reports.` : ''}
        onConfirm={confirm} onClose={() => setToDelete(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
