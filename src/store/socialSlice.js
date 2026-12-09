import { createSlice } from '@reduxjs/toolkit';

// following: [{ id (follow record id), followingId }]
const socialSlice = createSlice({
  name: 'social',
  initialState: { following: [] },
  reducers: {
    setFollowing: (state, action) => { state.following = action.payload; },
    addFollowing: (state, action) => { state.following.push(action.payload); },
    removeFollowing: (state, action) => {
      state.following = state.following.filter((f) => Number(f.followingId) !== Number(action.payload));
    },
  },
});
export const { setFollowing, addFollowing, removeFollowing } = socialSlice.actions;
export default socialSlice.reducer;
