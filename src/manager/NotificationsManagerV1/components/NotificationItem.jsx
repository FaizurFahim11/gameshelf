import { Avatar, ListItem, ListItemAvatar, ListItemButton, ListItemText } from '@mui/material';
import NewReleasesIcon from '@mui/icons-material/NewReleases';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useNavigate } from 'react-router-dom';
import { useNotificationsPage } from '../context/NotificationsContext';
import { timeAgo } from '../../../utils/format';

export default function NotificationItem({ n }) {
  const { read } = useNotificationsPage();
  const navigate = useNavigate();
  const to = n.type === 'release' ? `/games/${n.gameId}` : n.type === 'follow' ? `/users/${n.fromUserId}` : null;
  const open = async () => {
    try { await read(n); } catch { /* still navigate */ }
    if (to) navigate(to);
  };
  return (
    <ListItem disablePadding divider sx={{ bgcolor: n.read ? 'transparent' : 'action.hover' }}>
      <ListItemButton onClick={open}>
        <ListItemAvatar>
          <Avatar sx={{ bgcolor: n.type === 'release' ? 'secondary.main' : 'primary.main' }}>
            {n.type === 'release' ? <NewReleasesIcon /> : <PersonAddIcon />}
          </Avatar>
        </ListItemAvatar>
        <ListItemText
          primary={n.message}
          secondary={timeAgo(n.createdAt)}
          primaryTypographyProps={{ fontWeight: n.read ? 400 : 700 }}
        />
      </ListItemButton>
    </ListItem>
  );
}
