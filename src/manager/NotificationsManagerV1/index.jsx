import { useState } from 'react';
import { Button, Snackbar, Stack } from '@mui/material';
import { NotificationsProvider, useNotificationsPage } from './context/NotificationsContext';
import NotificationList from './components/NotificationList';
import PageHeader from '../../components/PageHeader';

function NotificationsPage() {
  const { list, readAll, checkReleases } = useNotificationsPage();
  const [msg, setMsg] = useState('');
  const unread = (list.data || []).filter((n) => !n.read).length;
  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={`${unread} unread`}
        action={
          <Stack direction="row" spacing={1}>
            <Button onClick={() => checkReleases().catch(() => setMsg('Could not check releases.'))}>Check releases</Button>
            <Button variant="contained" disabled={!unread} onClick={() => readAll().catch(() => setMsg('Could not mark all as read.'))}>Mark all read</Button>
          </Stack>
        }
      />
      <NotificationList />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}

export default function NotificationsManagerV1() {
  return (
    <NotificationsProvider>
      <NotificationsPage />
    </NotificationsProvider>
  );
}
