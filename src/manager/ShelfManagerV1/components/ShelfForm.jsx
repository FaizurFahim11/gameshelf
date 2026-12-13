import { useEffect, useState } from 'react';
import FormErrors from '../../../components/FormErrors';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Switch, TextField } from '@mui/material';

// Create or rename a shelf. initial: { name, isPublic } when editing.
export default function ShelfForm({ open, initial, onClose, onSave, title = 'New shelf' }) {
  const [form, setForm] = useState({ name: '', isPublic: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) { setForm({ name: initial?.name || '', isPublic: !!initial?.isPublic }); setError(''); }
  }, [open, initial]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { setError('Name needs at least 2 characters.'); return; }
    setBusy(true);
    try {
      await onSave({ name: form.name.trim(), isPublic: form.isPublic });
      onClose();
    } catch {
      setError('Could not save the shelf. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ component: 'form', onSubmit: submit, noValidate: true }}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <FormErrors errors={[error]} sx={{ mb: 1 }} />
        <TextField
          autoFocus fullWidth margin="dense" label="Shelf name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          error={!!error && !error.startsWith('Could')} helperText={error && !error.startsWith('Could') ? error : ' '}
          inputProps={{ maxLength: 60 }}
        />
        <FormControlLabel
          control={<Switch checked={form.isPublic} onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />}
          label={form.isPublic ? 'Public — anyone can view' : 'Private — only you'}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={busy}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}
