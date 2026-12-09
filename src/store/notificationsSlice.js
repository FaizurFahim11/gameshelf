import { createSlice } from '@reduxjs/toolkit';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { unread: 0 },
  reducers: {
    setUnread: (state, action) => { state.unread = Math.max(0, action.payload); },
    decrementUnread: (state) => { state.unread = Math.max(0, state.unread - 1); },
  },
});
export const { setUnread, decrementUnread } = notificationsSlice.actions;
export default notificationsSlice.reducer;
