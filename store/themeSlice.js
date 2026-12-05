import { createSlice } from '@reduxjs/toolkit';
import { readJSON, KEYS } from '../utils/storage';

const themeSlice = createSlice({
  name: 'theme',
  initialState: { mode: readJSON(KEYS.theme, 'dark', (v) => v === 'dark' || v === 'light') },
  reducers: {
    toggleTheme: (state) => { state.mode = state.mode === 'dark' ? 'light' : 'dark'; },
  },
});
export const { toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
