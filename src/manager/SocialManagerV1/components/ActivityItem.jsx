import { Avatar, Link, ListItem, ListItemAvatar, ListItemText } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import RateReviewIcon from '@mui/icons-material/RateReview';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import { Link as RouterLink } from 'react-router-dom';
import { timeAgo } from '../../../utils/format';

const VERBS = {
  finished: { text: 'finished', icon: <EmojiEventsIcon />, color: 'success.main' },
  reviewed: { text: 'reviewed', icon: <RateReviewIcon />, color: 'primary.main' },
  shelved: { text: 'added to a shelf', icon: <LibraryAddIcon />, color: 'secondary.main' },
};

export default function ActivityItem({ activity, showUser = true }) {
  const v = VERBS[activity.type] || VERBS.shelved;
  return (
    <ListItem divider>
      <ListItemAvatar><Avatar sx={{ bgcolor: v.color }}>{v.icon}</Avatar></ListItemAvatar>
      <ListItemText
        primary={
          <>
            {showUser && (
              <><Link component={RouterLink} to={`/users/${activity.userId}`} fontWeight={600} underline="hover">{activity.user?.name || 'A player'}</Link>{' '}</>
            )}
            {v.text}{' '}
            <Link component={RouterLink} to={`/games/${activity.gameId}`} underline="hover">{activity.title}</Link>
          </>
        }
        secondary={timeAgo(activity.createdAt)}
      />
    </ListItem>
  );
}
