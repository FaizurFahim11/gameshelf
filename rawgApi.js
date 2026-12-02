import { request } from './client';

const BASE = import.meta.env.VITE_RAWG_URL || 'https://api.rawg.io/api';
const KEY = import.meta.env.VITE_RAWG_KEY;

// Module-level cache: same URL → same promise, so repeat visits cost no requests.
const cache = new Map();

function buildUrl(path, params = {}) {
  const qs = new URLSearchParams({ key: KEY || '' });
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  return `${BASE}${path}?${qs.toString()}`;
}

const missingKey = !KEY || KEY === 'your_rawg_key_here';

function get(path, params) {
  // No key yet: say so plainly instead of making a request RAWG will reject.
  if (missingKey) {
    return Promise.reject(new Error('No RAWG API key yet. Put it in .env as VITE_RAWG_KEY and restart the app.'));
  }
  // Step 1: the full URL (key included) is the cache key
  const url = buildUrl(path, params);
  // Step 2: first request for this URL → start it and remember the promise
  if (!cache.has(url)) {
    const p = request(url).catch((err) => {
      cache.delete(url); // failed calls are not cached, so Retry really retries
      if (err.status === 401 || err.status === 403) err.message = 'RAWG rejected the API key. Check VITE_RAWG_KEY in .env.';
      else if (!err.status) err.message = 'Could not reach RAWG. Try again in a moment.';
      throw err;
    });
    cache.set(url, p);
  }
  // Step 3: every caller gets the same promise, so repeats cost no requests
  return cache.get(url);
}

const iso = (d) => d.toISOString().slice(0, 10);
export const PAGE_SIZE = 20;
export const pageCount = (count) => Math.ceil((Number(count) || 0) / PAGE_SIZE);

// params: { search, genres, parent_platforms, dates, ordering, metacritic, page, page_size }
export const searchGames = (params = {}) =>
  get('/games', { page_size: PAGE_SIZE, search_precise: params.search ? true : undefined, ...params });

export const getTrending = () => {
  const today = new Date();
  const from = new Date(today); from.setFullYear(today.getFullYear() - 1);
  return get('/games', { dates: `${iso(from)},${iso(today)}`, ordering: '-added', page_size: 12 });
};

export const getNewThisMonth = () => {
  const today = new Date();
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  return get('/games', { dates: `${iso(first)},${iso(today)}`, ordering: '-added', page_size: 12 });
};

export const getUpcoming = (from, to) =>
  get('/games', { dates: `${from},${to}`, ordering: 'released', page_size: 40 });

export const getGame = (id) => get(`/games/${id}`);
export const getScreenshots = (id) => get(`/games/${id}/screenshots`);
export const getTrailers = (id) => get(`/games/${id}/movies`);
export const getAdditions = (id) => get(`/games/${id}/additions`);
export const getSeries = (id) => get(`/games/${id}/game-series`);
export const getAchievements = (id, page = 1) => get(`/games/${id}/achievements`, { page });
export const getGenres = () => get('/genres', { page_size: 40 });
export const getPlatforms = () => get('/platforms/lists/parents');

// Small helpers shared by the UI
export const toListGame = (g) => ({
  gameId: g.id,
  title: g.name,
  cover: g.background_image || null,
  released: g.released || null,
});
