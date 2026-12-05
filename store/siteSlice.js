import { createSlice } from '@reduxjs/toolkit';

const siteSlice = createSlice({
  name: 'site',
  initialState: { announcement: null, dismissedId: null },
  reducers: {
    setAnnouncement: (state, action) => { state.announcement = action.payload; },
    dismissAnnouncement: (state) => { state.dismissedId = state.announcement?.id ?? null; },
  },
});
export const { setAnnouncement, dismissAnnouncement } = siteSlice.actions;
export default siteSlice.reducer;
