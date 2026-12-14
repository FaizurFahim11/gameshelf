import { Avatar, Box, Card, CardActionArea, CardContent, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import FollowButton from './FollowButton';
import Stars from '../../../components/Stars';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import NotFound from '../../../components/NotFound';
import BadgeGrid from '../../StatsManagerV1/components/BadgeGrid';
import { useSocial } from '../context/SocialContext';
import { formatDate } from '../../../utils/format';

export default function PublicProfile() {
  const { profile, badges, session } = useSocial();
  if (profile.loading) return <Loader />;
  if (profile.status === 404) return <NotFound what="player" />;
  if (profile.error) return <ErrorBox message={profile.error} onRetry={profile.reload} />;
  const { user, shelves, items, reviews, followers, following, titles } = profile.data;
  const isMe = session && Number(session.id) === Number(user.id);

  return (
    <>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <Avatar sx={{ width: 72, height: 72, fontSize: 32, bgcolor: 'primary.main' }}>{user.name[0]}</Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" component="h1">{user.name}</Typography>
            <Typography color="text.secondary">Joined {formatDate(user.createdAt)}{user.role === 'admin' ? ' · Admin' : ''}</Typography>
            {user.bio && <Typography sx={{ mt: 1 }}>{user.bio}</Typography>}
            <Stack direction="row" spacing={3} sx={{ mt: 1.5 }}>
              <Typography><b>{followers.length}</b> followers</Typography>
              <Typography><b>{following.length}</b> following</Typography>
              <Typography><b>{items.filter((i) => i.status === 'Completed').length}</b> completed</Typography>
            </Stack>
          </Box>
          {isMe ? <Chip label="This is you" /> : <FollowButton userId={user.id} onChange={() => profile.reload()} />}
        </Stack>
      </Paper>

      {user.role === 'user' && (
        <>
          <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>Badges</Typography>
          <BadgeGrid badges={badges} compact />
        </>
      )}

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1.5 }}>Public shelves</Typography>
      {shelves.length === 0 ? (
        <Typography color="text.secondary">No public shelves.</Typography>
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' } }}>
          {shelves.map((s) => {
            const own = items.filter((i) => Number(i.shelfId) === Number(s.id));
            return (
              <Card key={s.id}>
                <CardActionArea component={RouterLink} to={`/shelves/${s.id}`}>
                  <CardContent>
                    <Typography variant="h6">{s.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {own.length} games · {own.filter((i) => i.status === 'Completed').length} completed
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            );
          })}
        </Box>
      )}

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1.5 }}>Reviews</Typography>
      {reviews.length === 0 ? (
        <Typography color="text.secondary">No reviews yet.</Typography>
      ) : (
        reviews.map((r) => {
          const title = titles[r.gameId];
          return (
            <Paper key={r.id} sx={{ p: 2, mb: 1.5 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                <Link component={RouterLink} to={`/games/${r.gameId}`} fontWeight={600} underline="hover" sx={{ flexGrow: 1 }}>{title || `Game #${r.gameId}`}</Link>
                <Stars value={r.rating} />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {r.spoiler ? 'Contains spoilers — open the game page to read.' : r.comment}
              </Typography>
              <Typography variant="caption" color="text.secondary">{formatDate(r.date)} · {(r.reviewVotes || []).length} helpful</Typography>
            </Paper>
          );
        })
      )}
    </>
  );
}
