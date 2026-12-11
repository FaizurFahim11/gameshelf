import { useEffect, useState } from 'react';
import { Alert, Box, Button, FormControlLabel, MenuItem, Paper, Switch, TextField, Typography } from '@mui/material';
import Stars from '../../../components/Stars';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { useGameDetails } from '../context/GameDetailsContext';
import { toHours } from '../../../utils/format';

const empty = { rating: 0, comment: '', spoiler: false, platform: '', hoursPlayed: '' };

export default function ReviewForm() {
  const { myReview, saveReview, removeReview, mine, game } = useGameDetails();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);
  const [status, setStatus] = useState({ saving: false, saved: false, error: '' });
  const [confirm, setConfirm] = useState(false);

  // Existing review loads for edit; otherwise hours are pre-filled from the play journal.
  useEffect(() => {
    if (myReview) {
      setForm({ rating: myReview.rating, comment: myReview.comment, spoiler: !!myReview.spoiler, platform: myReview.platform || '', hoursPlayed: myReview.hoursPlayed ?? '' });
    } else {
      setForm({ ...empty, hoursPlayed: mine.data?.minutes ? String(toHours(mine.data.minutes)) : '' });
    }
  }, [myReview, mine.data?.minutes]);

  const platforms = (game.data?.platforms || []).map((p) => p.platform.name);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = [];
    if (!form.rating) errs.push('Pick a star rating.');
    if (form.comment.trim().length < 3) errs.push('Write at least 3 characters.');
    if (form.hoursPlayed !== '' && (Number.isNaN(Number(form.hoursPlayed)) || Number(form.hoursPlayed) < 0)) errs.push('Hours played must be 0 or more.');
    setErrors(errs);
    if (errs.length) return;
    setStatus({ saving: true, saved: false, error: '' });
    try {
      await saveReview({
        rating: form.rating, comment: form.comment.trim(), spoiler: form.spoiler, platform: form.platform,
        hoursPlayed: form.hoursPlayed === '' ? null : Number(form.hoursPlayed),
      });
      setStatus({ saving: false, saved: true, error: '' });
    } catch {
      setStatus({ saving: false, saved: false, error: 'Could not save your review. Try again.' });
    }
  };

  const doDelete = async () => {
    try {
      await removeReview(myReview.id);
      setConfirm(false);
    } catch {
      setConfirm(false);
      setStatus({ saving: false, saved: false, error: 'Could not delete your review.' });
    }
  };

  return (
    <Paper component="form" onSubmit={submit} noValidate sx={{ p: 2, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>{myReview ? 'Edit your review' : 'Write a review'}</Typography>
      {errors.length > 0 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <Box component="ul" sx={{ m: 0, pl: 2 }}>{errors.map((e) => <li key={e}>{e}</li>)}</Box>
        </Alert>
      )}
      {status.error && <Alert severity="error" sx={{ mb: 2 }}>{status.error}</Alert>}
      {status.saved && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setStatus((s) => ({ ...s, saved: false }))}>Review saved.</Alert>}
      <Stars value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} size="large" name="rating" />
      <TextField label="Your review" multiline minRows={3} fullWidth value={form.comment} onChange={set('comment')} sx={{ my: 2 }} />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr auto' }, alignItems: 'center' }}>
        <TextField select label="Platform" value={form.platform} onChange={set('platform')}>
          <MenuItem value="">Not specified</MenuItem>
          {platforms.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          {form.platform && !platforms.includes(form.platform) && <MenuItem value={form.platform}>{form.platform}</MenuItem>}
        </TextField>
        <TextField label="Hours played" type="number" value={form.hoursPlayed} onChange={set('hoursPlayed')} inputProps={{ min: 0, step: 0.5 }} helperText={mine.data?.minutes ? 'Pre-filled from your journal' : ' '} />
        <FormControlLabel control={<Switch checked={form.spoiler} onChange={(e) => setForm((f) => ({ ...f, spoiler: e.target.checked }))} />} label="Contains spoilers" />
      </Box>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 1 }}>
        {myReview && <Button color="error" onClick={() => setConfirm(true)}>Delete</Button>}
        <Button type="submit" variant="contained" disabled={status.saving}>{status.saving ? 'Saving…' : myReview ? 'Update review' : 'Post review'}</Button>
      </Box>
      <ConfirmDialog open={confirm} title="Delete your review?" message="Its helpful votes and any reports go with it." onConfirm={doDelete} onClose={() => setConfirm(false)} />
    </Paper>
  );
}
