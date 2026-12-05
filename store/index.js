import { configureStore } from '@reduxjs/toolkit';
import user from './userSlice';
import favorites from './favoritesSlice';
import compare from './compareSlice';
import notifications from './notificationsSlice';
import social from './socialSlice';
import theme from './themeSlice';
import site from './siteSlice';
import { writeJSON, KEYS } from '../utils/storage';

export const store = configureStore({
  reducer: { user, favorites, compare, notifications, social, theme, site },
});

// Persist the slices that must survive a refresh.
// Step 1: compare each persisted value with the last one written; Step 2: write only what changed.
let prev = {};
store.subscribe(() => {
  const s = store.getState();
  if (s.user.session !== prev.session) writeJSON(KEYS.session, s.user.session);
  if (s.compare.items !== prev.compare) writeJSON(KEYS.compare, s.compare.items);
  if (s.theme.mode !== prev.theme) writeJSON(KEYS.theme, s.theme.mode);
  // Only guests keep favourites in the browser; users keep them in the database.
  if (!s.user.session && s.favorites.items !== prev.favorites) writeJSON(KEYS.favorites, s.favorites.items);
  prev = { session: s.user.session, compare: s.compare.items, theme: s.theme.mode, favorites: s.favorites.items };
});
