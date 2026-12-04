// Every localStorage read goes through here: try/catch with a fallback,
// so a corrupted or hand-edited key never crashes the app.
export function readJSON(key, fallback, validate = () => true) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return validate(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore */
  }
}

export const KEYS = {
  session: 'gs_session',
  favorites: 'gs_favorites',
  compare: 'gs_compare',
  theme: 'gs_theme',
  dismissed: 'gs_dismissed_announcement',
};

export const isGameList = (v) =>
  Array.isArray(v) && v.every((g) => g && (typeof g.gameId === 'number' || typeof g.gameId === 'string'));
