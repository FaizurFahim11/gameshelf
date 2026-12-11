import { useEffect, useState } from 'react';
import { Box, Button, Chip, FormControl, InputLabel, MenuItem, OutlinedInput, Paper, Select, Slider, TextField, Typography } from '@mui/material';
import FormErrors from '../../../components/FormErrors';
import { useSearch } from '../context/SearchContext';
import { SORTS } from './SortSelect';

const fromParams = (p) => ({
  q: p.q || '',
  genres: p.genres ? p.genres.split(',') : [],
  platforms: p.platforms ? p.platforms.split(',') : [],
  mc: [Number(p.mcMin) || 0, Number(p.mcMax) || 100],
  from: p.from || '',
  to: p.to || '',
  maxHours: p.maxHours || '',
  ordering: p.ordering || '',
});

export default function AdvancedFilters() {
  const { params, setParams, genres, platforms } = useSearch();
  const [f, setF] = useState(fromParams(params));
  const [errors, setErrors] = useState({});
  useEffect(() => { setF(fromParams(params)); }, [params]);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const apply = (e) => {
    e.preventDefault();
    const errs = {};
    if (f.from && f.to && f.from > f.to) errs.to = 'End date must be after start date.';
    if (f.maxHours && (Number(f.maxHours) <= 0 || Number.isNaN(Number(f.maxHours)))) errs.maxHours = 'Enter a positive number.';
    if (f.q && f.q.trim().length < 3) errs.q = 'Type at least 3 characters or leave empty.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setParams({
      q: f.q.trim(),
      genres: f.genres.join(','),
      platforms: f.platforms.join(','),
      mcMin: f.mc[0] > 0 ? String(f.mc[0]) : '',
      mcMax: f.mc[1] < 100 ? String(f.mc[1]) : '',
      from: f.from, to: f.to, maxHours: f.maxHours, ordering: f.ordering,
    });
  };

  const nameOf = (list, id) => list.find((x) => String(x.id) === id || x.slug === id)?.name || id;

  return (
    <Paper component="form" onSubmit={apply} noValidate sx={{ p: 2, mb: 3, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      <FormErrors errors={errors} sx={{ gridColumn: '1 / -1', mb: 0 }} />
      <TextField label="Name (optional)" value={f.q} onChange={set('q')} error={!!errors.q} helperText={errors.q} />
      <FormControl>
        <InputLabel id="adv-sort">Sort</InputLabel>
        <Select labelId="adv-sort" label="Sort" value={f.ordering} onChange={set('ordering')}>
          {SORTS.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
        </Select>
      </FormControl>
      <FormControl>
        <InputLabel id="adv-genres">Genres</InputLabel>
        <Select
          labelId="adv-genres" multiple value={f.genres} onChange={(e) => setF((s) => ({ ...s, genres: e.target.value }))}
          input={<OutlinedInput label="Genres" />}
          renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map((v) => <Chip key={v} size="small" label={nameOf(genres.data || [], v)} />)}</Box>}
        >
          {(genres.data || []).map((g) => <MenuItem key={g.id} value={g.slug}>{g.name}</MenuItem>)}
        </Select>
      </FormControl>
      <FormControl>
        <InputLabel id="adv-platforms">Platforms</InputLabel>
        <Select
          labelId="adv-platforms" multiple value={f.platforms} onChange={(e) => setF((s) => ({ ...s, platforms: e.target.value }))}
          input={<OutlinedInput label="Platforms" />}
          renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map((v) => <Chip key={v} size="small" label={nameOf(platforms.data || [], v)} />)}</Box>}
        >
          {(platforms.data || []).map((p) => <MenuItem key={p.id} value={String(p.id)}>{p.name}</MenuItem>)}
        </Select>
      </FormControl>
      <Box sx={{ px: 1 }}>
        <Typography variant="body2" color="text.secondary">Metacritic {f.mc[0]}–{f.mc[1]}</Typography>
        <Slider value={f.mc} onChange={(_, v) => setF((s) => ({ ...s, mc: v }))} min={0} max={100} valueLabelDisplay="auto" getAriaLabel={() => 'Metacritic range'} />
      </Box>
      <TextField label="Max playtime (hours)" type="number" value={f.maxHours} onChange={set('maxHours')} error={!!errors.maxHours} helperText={errors.maxHours || 'Filtered in the browser'} inputProps={{ min: 1 }} />
      <TextField label="Released from" type="date" value={f.from} onChange={set('from')} InputLabelProps={{ shrink: true }} />
      <TextField label="Released to" type="date" value={f.to} onChange={set('to')} error={!!errors.to} helperText={errors.to} InputLabelProps={{ shrink: true }} />
      <Box sx={{ gridColumn: '1 / -1', display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
        <Button onClick={() => setParams({ q: '', genres: '', platforms: '', mcMin: '', mcMax: '', from: '', to: '', maxHours: '', ordering: '' })}>Reset</Button>
        <Button type="submit" variant="contained">Apply</Button>
      </Box>
    </Paper>
  );
}
