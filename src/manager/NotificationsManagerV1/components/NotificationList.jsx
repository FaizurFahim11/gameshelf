import { List, Paper } from '@mui/material';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import NotificationItem from './NotificationItem';
import { useNotificationsPage } from '../context/NotificationsContext';

export default function NotificationList() {
  const { list } = useNotificationsPage();
  if (list.loading) return <Loader />;
  if (list.error) return <ErrorBox message={list.error} onRetry={list.reload} />;
  if (!list.data.length) {
    return <EmptyState title="No notifications" message="Wishlist upcoming games to get release alerts." actionLabel="See upcoming" actionTo="/upcoming" />;
  }
  return (
    <Paper>
      <List disablePadding>{list.data.map((n) => <NotificationItem key={n.id} n={n} />)}</List>
    </Paper>
  );
}
