import { useEffect, useState } from 'react';
import { Box, Button, Chip, FormControl, InputLabel, MenuItem, OutlinedInput, Paper, Select, TextField } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import FormErrors from '../../../components/FormErrors';
import { usePlanner } from '../context/PlannerContext';

export default function PlannerForm() {
  const { inputs, options, run, plan } = usePlanner();
  const [form, setForm] = useState(inputs);
  const [error, setError] = useState('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setForm(inputs); }, [inputs.hours, inputs.genres.join(','), inputs.platform]);
  const genres = options.data?.genres || [];
  const platforms = options.data?.platforms || [];

  const submit = (e) => {
    e.preventDefault();
    const h = Number(form.hours);
    if (!h || h <= 0 || h > 500) { setError('Enter between 1 and 500 hours.'); return; }
    setError('');
    run({ ...form, hours: h });
  };

  return (
    <>
      <FormErrors errors={[error]} />
      <Paper component="form" onSubmit={submit} noValidate sx={{ p: 2, mb: 3, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '160px 1fr 200px auto' }, alignItems: 'flex-start' }}>
        <TextField label="Hours available" type="number" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} error={!!error} helperText={error || ' '} inputProps={{ min: 1 }} />
        <FormControl>
          <InputLabel id="plan-genres">Genres (optional)</InputLabel>
          <Select
            labelId="plan-genres" multiple value={form.genres} onChange={(e) => setForm({ ...form, genres: e.target.value })}
            input={<OutlinedInput label="Genres (optional)" />}
            renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map((s) => <Chip key={s} size="small" label={genres.find((g) => g.slug === s)?.name || s} />)}</Box>}
          >
            {genres.map((g) => <MenuItem key={g.id} value={g.slug}>{g.name}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl>
          <InputLabel id="plan-platform">Platform</InputLabel>
          <Select labelId="plan-platform" label="Platform" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
            <MenuItem value="">Any</MenuItem>
            {platforms.map((p) => <MenuItem key={p.id} value={String(p.id)}>{p.name}</MenuItem>)}
          </Select>
        </FormControl>
        <Button type="submit" variant="contained" size="large" startIcon={<AutoAwesomeIcon />} disabled={plan.loading || options.loading} sx={{ height: 56 }}>
          Plan
        </Button>
      </Paper>
    </>
  );
}
