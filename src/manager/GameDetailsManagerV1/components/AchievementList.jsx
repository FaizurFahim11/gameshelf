import { Avatar, Box, Button, List, ListItem, ListItemAvatar, ListItemText, Typography } from '@mui/material';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useGameDetails } from '../context/GameDetailsContext';

export default function AchievementList() {
  const { achievements, achList, loadMoreAchievements } = useGameDetails();
  if (achievements.error) return <ErrorBox message={achievements.error} onRetry={achievements.reload} />;
  if (achievements.loading && achList.items.length === 0) return <Loader />;
  if (achList.items.length === 0) return <Typography color="text.secondary">None listed</Typography>;
  return (
    <Box>
      <Typography color="text.secondary">{achList.count} achievements</Typography>
      <List dense>
        {achList.items.map((a) => (
          <ListItem key={a.id} divider>
            <ListItemAvatar><Avatar variant="rounded" src={a.image} alt="" /></ListItemAvatar>
            <ListItemText primary={a.name} secondary={`${a.description} · ${a.percent}% of players`} />
          </ListItem>
        ))}
      </List>
      {achList.next && (
        <Button onClick={loadMoreAchievements} disabled={achievements.loading}>
          {achievements.loading ? 'Loading…' : 'Load more'}
        </Button>
      )}
    </Box>
  );
}
