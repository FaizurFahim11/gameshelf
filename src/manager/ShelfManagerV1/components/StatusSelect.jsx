import { MenuItem, TextField } from '@mui/material';
import { STATUSES } from '../../../api/shelfItemsApi';

export const PLATFORMS = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'iOS', 'Android', 'Other'];

export default function StatusSelect({ value, onChange, disabled, kind = 'status', size = 'small' }) {
  const options = kind === 'status' ? STATUSES : PLATFORMS;
  return (
    <TextField
      select size={size} label={kind === 'status' ? 'Status' : 'Platform'} value={value || ''} disabled={disabled}
      onChange={(e) => onChange(e.target.value)} sx={{ minWidth: 140 }}
    >
      {kind === 'platform' && <MenuItem value="">Not set</MenuItem>}
      {options.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
    </TextField>
  );
}
