import { useState } from 'react';
import FormErrors from '../../../components/FormErrors';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Radio, RadioGroup, TextField } from '@mui/material';

const REASONS = ['Spoiler not hidden', 'Offensive language', 'Spam or advertising', 'Off-topic'];

export default function ReportDialog({ open, onClose, onSubmit }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [other, setOther] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const final = reason === 'Other' ? other.trim() : reason;

  const submit = async () => {
    if (!final || final.length < 3) { setError('Describe the problem (3+ characters).'); return; }
    setBusy(true);
    try {
      await onSubmit(final);
      onClose();
    } catch {
      setError('Could not send the report. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Report review</DialogTitle>
      <DialogContent>
        <FormErrors errors={[error]} />
        <RadioGroup value={reason} onChange={(e) => { setReason(e.target.value); setError(''); }}>
          {[...REASONS, 'Other'].map((r) => <FormControlLabel key={r} value={r} control={<Radio />} label={r} />)}
        </RadioGroup>
        {reason === 'Other' && (
          <TextField fullWidth autoFocus label="Reason" value={other} onChange={(e) => setOther(e.target.value)} error={!!error} helperText={error} sx={{ mt: 1 }} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="warning" onClick={submit} disabled={busy}>Report</Button>
      </DialogActions>
    </Dialog>
  );
}
