import { useEffect, useState } from 'react';
import { Box, Button, LinearProgress, Paper, TextField, Typography } from '@mui/material';
import FormErrors from '../../../components/FormErrors';
import { useProfile } from '../context/ProfileContext';

export default function GoalForm() {
  const { goal, saveProfile, profile } = useProfile();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => { setValue(String(profile.data?.yearlyGoal || '')); }, [profile.data?.yearlyGoal]);

  const submit = async (e) => {
    e.preventDefault();
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 365) { setError('Enter a whole number from 1 to 365.'); return; }
    setError('');
    try {
      await saveProfile({ yearlyGoal: n });
      setSaved(true);
    } catch {
      setError('Could not save the goal.');
    }
  };

  const pct = goal.target ? Math.min(100, (goal.completed / goal.target) * 100) : 0;
  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6">Yearly goal {goal.year}</Typography>
      {goal.target > 0 ? (
        <Box sx={{ my: 1.5 }}>
          <Typography>{goal.completed} of {goal.target} games completed</Typography>
          <LinearProgress variant="determinate" value={pct} sx={{ height: 8, borderRadius: 4, mt: 1 }} />
        </Box>
      ) : (
        <Typography color="text.secondary" sx={{ my: 1 }}>Set how many games you want to finish this year.</Typography>
      )}
      <FormErrors errors={[error]} />
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <TextField size="small" label="Games this year" type="number" value={value} onChange={(e) => { setValue(e.target.value); setSaved(false); }} error={!!error} helperText={error || (saved ? 'Saved' : ' ')} inputProps={{ min: 1, max: 365 }} />
        <Button type="submit" variant="contained">Save goal</Button>
      </Box>
    </Paper>
  );
}
