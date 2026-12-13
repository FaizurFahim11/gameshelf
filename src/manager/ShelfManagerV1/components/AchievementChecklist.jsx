import { useState } from 'react';
import { Avatar, Box, Button, Checkbox, List, ListItem, ListItemAvatar, ListItemButton, ListItemIcon, ListItemText, Paper, Snackbar, Typography } from '@mui/material';
import ProgressBar from './ProgressBar';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useShelf } from '../context/ShelfContext';

export default function AchievementChecklist() {
  const { achievements, achState, loadMoreAchievements, journal, toggleAchievement } = useShelf();
  const [msg, setMsg] = useState('');
  const earnedIds = new Set(journal.data.earned.map((e) => Number(e.achievementId)));

  const toggle = async (id) => {
    try { await toggleAchievement(id); } catch { setMsg('Could not save. The tick was reverted.'); }
  };

  let body;
  if (achievements.error) body = <ErrorBox message={achievements.error} onRetry={achievements.reload} />;
  else if (achievements.loading && achState.items.length === 0) body = <Loader />;
  else if (achState.count === 0) body = <Typography color="text.secondary">No achievements listed for this game.</Typography>;
  else {
    const pct = Math.round((earnedIds.size / achState.count) * 100);
    body = (
      <>
        <ProgressBar value={earnedIds.size} max={achState.count} label={`${earnedIds.size} of ${achState.count} (${pct}%)`} />
        <List dense>
          {achState.items.map((a) => (
            <ListItem key={a.id} disablePadding divider>
              <ListItemButton onClick={() => toggle(a.id)}>
                <ListItemIcon><Checkbox edge="start" checked={earnedIds.has(Number(a.id))} tabIndex={-1} disableRipple inputProps={{ 'aria-label': a.name }} /></ListItemIcon>
                <ListItemAvatar><Avatar variant="rounded" src={a.image} alt="" /></ListItemAvatar>
                <ListItemText primary={a.name} secondary={a.description} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        {achState.next && <Button onClick={loadMoreAchievements} disabled={achievements.loading}>{achievements.loading ? 'Loading…' : 'Load more'}</Button>}
      </>
    );
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Achievements</Typography>
      <Box>{body}</Box>
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </Paper>
  );
}
