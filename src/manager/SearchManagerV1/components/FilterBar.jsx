import { Box, FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { useSearch } from '../context/SearchContext';
import SortSelect from './SortSelect';

const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => thisYear + 1 - i);

export default function FilterBar() {
  const { params, setParams, genres, platforms } = useSearch();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel id="platform-label">Platform</InputLabel>
        <Select labelId="platform-label" label="Platform" value={params.platforms || ''} onChange={(e) => setParams({ platforms: e.target.value })}>
          <MenuItem value="">All platforms</MenuItem>
          {(platforms.data || []).map((p) => <MenuItem key={p.id} value={String(p.id)}>{p.name}</MenuItem>)}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel id="genre-label">Genre</InputLabel>
        <Select labelId="genre-label" label="Genre" value={params.genres || ''} onChange={(e) => setParams({ genres: e.target.value })}>
          <MenuItem value="">All genres</MenuItem>
          {(genres.data || []).map((g) => <MenuItem key={g.id} value={g.slug}>{g.name}</MenuItem>)}
        </Select>
      </FormControl>
      <FormControl size="small" sx={{ minWidth: 110 }}>
        <InputLabel id="year-label">Year</InputLabel>
        <Select labelId="year-label" label="Year" value={params.year || ''} onChange={(e) => setParams({ year: e.target.value })}>
          <MenuItem value="">Any year</MenuItem>
          {YEARS.map((y) => <MenuItem key={y} value={String(y)}>{y}</MenuItem>)}
        </Select>
      </FormControl>
      <SortSelect />
    </Box>
  );
}
