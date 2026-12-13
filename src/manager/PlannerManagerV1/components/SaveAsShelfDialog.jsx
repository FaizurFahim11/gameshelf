import { useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Switch, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { usePlanner } from '../context/PlannerContext';

export default function SaveAsShelfDialog({ open, onClose }) {
  const { saveAsShelf, inputs } = usePlanner();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const placeholder = `${inputs.hours} h plan`;

  const submit = async (e) => {
    e.preventDefault();
    const final = (name || placeholder).trim();
    if (final.length < 2) { setError('Name needs at least 2 characters.'); return; }
    setBusy(true);
    try {
      const shelf = await saveAsShelf(final, isPublic);
      navigate(`/shelves/${shelf.id}`, { state: { notice: { severity: 'success', message: `Saved your plan as "${final}".` } } });
    } catch {
      setError('Could not save the plan. Try again.');
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth PaperProps={{ component: 'form', onSubmit: submit, noValidate: true }}>
      <DialogTitle>Save as shelf</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
        <TextField autoFocus fullWidth margin="dense" label="Shelf name" placeholder={placeholder} value={name} onChange={(e) => setName(e.target.value)} />
        <FormControlLabel control={<Switch checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />} label="Public" />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  );
}
