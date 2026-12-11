import { createContext, useContext } from 'react';
import { useSelector } from 'react-redux';
import { useLoad } from '../../../hooks/useLoad';
import { getNotifications, markRead, markAllRead } from '../../../api/notificationsApi';
import { useNotifications } from '../../../hooks/useNotifications';
import { useReleaseRadar } from '../../../hooks/useReleaseRadar';

const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
  const session = useSelector((s) => s.user.session);
  const list = useLoad(() => getNotifications(session.id), [session.id]);
  const { decrement, reset } = useNotifications();
  const runRadar = useReleaseRadar();

  const read = async (n) => {
    if (n.read) return;
    await markRead(n.id);
    list.setData((rows) => rows.map((r) => (r.id === n.id ? { ...r, read: true } : r)));
    decrement();
  };
  const readAll = async () => {
    await markAllRead(session.id);
    list.setData((rows) => rows.map((r) => ({ ...r, read: true })));
    reset();
  };
  const checkReleases = async () => {
    await runRadar(session.id);
    list.reload();
  };

  return (
    <NotificationsContext.Provider value={{ list, read, readAll, checkReleases }}>
      {children}
    </NotificationsContext.Provider>
  );
}
export const useNotificationsPage = () => useContext(NotificationsContext);
