import { createSlice } from '@reduxjs/toolkit';
import { readJSON, KEYS } from '../utils/storage';

const validSession = (s) => s && typeof s === 'object' && s.id && ['user', 'admin'].includes(s.role);
// Keep only { id, name, email, role } even if an older or hand-edited value has more.
const pick = (s) => (s ? { id: s.id, name: s.name, email: s.email, role: s.role } : null);

const userSlice = createSlice({
  name: 'user',
  initialState: { session: pick(readJSON(KEYS.session, null, validSession)) },
  reducers: {
    setSession: (state, action) => { state.session = action.payload; },
    updateSession: (state, action) => {
      if (state.session && action.payload.name) state.session.name = action.payload.name;
    },
    clearSession: (state) => { state.session = null; },
  },
});
export const { setSession, updateSession, clearSession } = userSlice.actions;
export default userSlice.reducer;
