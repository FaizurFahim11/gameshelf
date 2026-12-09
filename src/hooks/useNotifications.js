import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUnread } from '../api/notificationsApi';
import { setUnread, decrementUnread } from '../store/notificationsSlice';

export function useNotifications() {
  const unread = useSelector((s) => s.notifications.unread);
  const dispatch = useDispatch();
  const refresh = useCallback(async (userId) => {
    const rows = await getUnread(userId);
    dispatch(setUnread(rows.length));
  }, [dispatch]);
  return {
    unread,
    refresh,
    decrement: () => dispatch(decrementUnread()),
    reset: () => dispatch(setUnread(0)),
  };
}
