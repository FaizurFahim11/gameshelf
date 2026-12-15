import { useState } from 'react';
import { Box, Button, Chip, Link, Paper, Snackbar, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Stars from '../../../components/Stars';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import { useAdmin } from '../context/AdminContext';
import { timeAgo } from '../../../utils/format';

export default function ReportsQueue() {
  const { reports, users, dismissReport, removeReportedReview } = useAdmin();
  const [toRemove, setToRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  if (reports.loading) return <Loader />;
  if (reports.error) return <ErrorBox message={reports.error} onRetry={reports.reload} />;
  if (!reports.data.length) return <EmptyState title="Queue is clear" message="No open reports. Nice." />;
  const nameOf = (id) => users.data?.find((u) => Number(u.id) === Number(id))?.name || `User #${id}`;

  const confirm = async () => {
    setBusy(true);
    try {
      await removeReportedReview(toRemove);
      setMsg('Review removed with its votes and reports.');
    } catch {
      setMsg('Could not remove the review.');
    } finally {
      setBusy(false);
      setToRemove(null);
    }
  };

  return (
    <>
      {reports.data.map((r) => (
        <Paper key={r.id} sx={{ p: 2, mb: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap', rowGap: 1 }}>
            <Chip color="warning" size="small" label={r.reason} />
            <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
              Reported by {nameOf(r.reporterId)} · {timeAgo(r.createdAt)}
            </Typography>
          </Stack>
          {r.review ? (
            <Box sx={{ borderLeft: 3, borderColor: 'divider', pl: 2, my: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography fontWeight={600}>{nameOf(r.review.userId)}</Typography>
                <Stars value={r.review.rating} />
                {r.review.spoiler && <Chip size="small" label="Marked spoiler" />}
              </Stack>
              <Typography sx={{ whiteSpace: 'pre-wrap' }}>{r.review.comment}</Typography>
              <Link component={RouterLink} to={`/games/${r.review.gameId}`} variant="body2">Open game page</Link>
            </Box>
          ) : (
            <Typography color="text.secondary">The review no longer exists.</Typography>
          )}
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button onClick={() => dismissReport(r).catch(() => setMsg('Could not dismiss.'))}>Dismiss</Button>
            {r.review && <Button color="error" variant="contained" onClick={() => setToRemove(r)}>Remove review</Button>}
          </Stack>
        </Paper>
      ))}
      <ConfirmDialog
        open={!!toRemove} busy={busy} title="Remove this review?" confirmLabel="Remove review"
        message="The review, its helpful votes and every report on it will be deleted."
        onConfirm={confirm} onClose={() => setToRemove(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
