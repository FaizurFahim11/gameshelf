import { Alert, Avatar, Box, Chip, Link, List, ListItem, ListItemAvatar, ListItemText, Paper, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { usePlanner } from '../context/PlannerContext';

export default function PlanList() {
  const { plan } = usePlanner();
  const { picks, genres, derived, failed, total } = plan.data;
  const hours = picks.reduce((s, p) => s + p.hours, 0);
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 1 }}>
        {derived ? 'Your top genres' : 'Genres'}: {genres.join(', ')} · about {Math.round(hours)} h in total
      </Typography>
      {failed > 0 && <Alert severity="warning" sx={{ mb: 2 }}>{failed} of {total} genre searches failed, so the plan uses the rest.</Alert>}
      <Paper>
        <List>
          {picks.map((p, i) => (
            <ListItem key={p.gameId} divider>
              <Typography variant="h6" sx={{ width: 32, color: 'text.secondary' }}>{i + 1}</Typography>
              <ListItemAvatar><Avatar variant="rounded" src={p.cover || undefined} alt="" sx={{ width: 64, height: 40, mr: 2 }} /></ListItemAvatar>
              <ListItemText
                primary={<Link component={RouterLink} to={`/games/${p.gameId}`} underline="hover" fontWeight={600}>{p.title}</Link>}
                secondary={p.reason}
              />
              <Box sx={{ ml: 1 }}>
                <Chip size="small" label={p.source === 'shelf' ? 'On your shelf' : 'New pick'} color={p.source === 'shelf' ? 'secondary' : 'primary'} variant="outlined" />
              </Box>
            </ListItem>
          ))}
        </List>
      </Paper>
    </>
  );
}
