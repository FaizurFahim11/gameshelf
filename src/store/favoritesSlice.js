import { createSlice } from '@reduxjs/toolkit';
import { readJSON, KEYS, isGameList } from '../utils/storage';

// For guests the list lives in localStorage; for users it mirrors the database rows (with ids).
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: { items: readJSON(KEYS.session, null) ? [] : readJSON(KEYS.favorites, [], isGameList) },
  reducers: {
    setFavorites: (state, action) => { state.items = action.payload; },
    addFavoriteLocal: (state, action) => {
      if (!state.items.some((g) => Number(g.gameId) === Number(action.payload.gameId))) state.items.push(action.payload);
    },
    removeFavoriteLocal: (state, action) => {
      state.items = state.items.filter((g) => Number(g.gameId) !== Number(action.payload));
    },
  },
});
export const { setFavorites, addFavoriteLocal, removeFavoriteLocal } = favoritesSlice.actions;
export default favoritesSlice.reducer;
