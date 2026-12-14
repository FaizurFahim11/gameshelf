import { Avatar, Box, Card, CardContent, List, Paper, Stack, Typography, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ActivityItem from './ActivityItem';
import FollowButton from './FollowButton';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import { useSocial } from '../context/SocialContext';
import { useFollow } from '../../../hooks/useFollow';

function Suggestions() {
  const { suggestions } = useSocial();
  if (suggestions.loading || suggestions.error || !suggestions.data?.length) return null;
  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 1.5 }}>Players to follow</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
        {suggestions.data.map((u) => (
          <Card key={u.id}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar>{u.name[0]}</Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Link component={RouterLink} to={`/users/${u.id}`} fontWeight={600} underline="hover" noWrap display="block">{u.name}</Link>
                  <Typography variant="body2" color="text.secondary" noWrap>{u.bio || 'Player'}</Typography>
                </Box>
                <FollowButton userId={u.id} size="small" />
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}

export default function FeedList() {
  const { feed } = useSocial();
  const { followingIds } = useFollow();
  if (!followingIds.length) {
    return (
      <>
        <EmptyState title="Your feed is quiet" message="Follow players to see what they finish, review and shelve." />
        <Suggestions />
      </>
    );
  }
  if (feed.loading) return <Loader />;
  if (feed.error) return <ErrorBox message={feed.error} onRetry={feed.reload} />;
  return (
    <>
      {feed.data.length === 0
        ? <EmptyState title="No activity yet" message="The players you follow have not done anything yet." />
        : <Paper><List disablePadding>{feed.data.map((a) => <ActivityItem key={a.id} activity={a} />)}</List></Paper>}
      <Suggestions />
    </>
  );
}
