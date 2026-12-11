import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { useSearch } from '../context/SearchContext';

export const SORTS = [
  { value: '', label: 'Relevance' },
  { value: '-rating', label: 'Top rated' },
  { value: '-metacritic', label: 'Metacritic' },
  { value: '-released', label: 'Newest' },
  { value: '-added', label: 'Popular' },
  { value: 'name', label: 'Name A–Z' },
];

export default function SortSelect() {
  const { params, setParams } = useSearch();
  return (
    <FormControl size="small" sx={{ minWidth: 150 }}>
      <InputLabel id="sort-label">Sort</InputLabel>
      <Select labelId="sort-label" label="Sort" value={params.ordering || ''} onChange={(e) => setParams({ ordering: e.target.value })}>
        {SORTS.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
      </Select>
    </FormControl>
  );
}
