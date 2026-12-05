import { createSlice } from '@reduxjs/toolkit';
import { readJSON, KEYS, isGameList } from '../utils/storage';

export const MAX_COMPARE = 3;
const valid = (v) => isGameList(v) && v.length <= MAX_COMPARE;

const compareSlice = createSlice({
  name: 'compare',
  initialState: { items: readJSON(KEYS.compare, [], valid), notice: '' },
  reducers: {
    addToCompare: (state, action) => {
      const g = action.payload;
      if (state.items.some((i) => Number(i.gameId) === Number(g.gameId))) return;
      if (state.items.length >= MAX_COMPARE) { state.notice = `Max ${MAX_COMPARE} games in the compare tray.`; return; }
      state.items.push({ gameId: g.gameId, title: g.title, cover: g.cover ?? null });
    },
    removeFromCompare: (state, action) => {
      state.items = state.items.filter((i) => Number(i.gameId) !== Number(action.payload));
    },
    clearCompare: (state) => { state.items = []; },
    clearCompareNotice: (state) => { state.notice = ''; },
  },
});
export const { addToCompare, removeFromCompare, clearCompare, clearCompareNotice } = compareSlice.actions;
export default compareSlice.reducer;
