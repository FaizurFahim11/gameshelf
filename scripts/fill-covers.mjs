// Optional: fills the `cover` field of seeded records from RAWG so lists show real art.
// Usage: stop json-server, then `npm run seed:covers` (reads VITE_RAWG_KEY from .env).
import { readFileSync, writeFileSync } from 'node:fs';
import https from 'node:https';

// Node helper (not app code): GET a URL and parse JSON. The app itself only calls the network from src/api/.
const getJSON = (url) => new Promise((resolve, reject) => {
  https.get(url, (res) => {
    let body = '';
    res.on('data', (c) => { body += c; });
    res.on('end', () => (res.statusCode === 200 ? resolve(JSON.parse(body)) : reject(new Error(`HTTP ${res.statusCode}`))));
  }).on('error', reject);
});

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split('\n').filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);
const key = env.VITE_RAWG_KEY;
if (!key || key === 'your_rawg_key_here') {
  console.error('Set VITE_RAWG_KEY in .env first.');
  process.exit(1);
}
const dbUrl = new URL('../db.json', import.meta.url);
const db = JSON.parse(readFileSync(dbUrl, 'utf8'));
const collections = ['favorites', 'wishlist', 'shelfItems', 'featured'];
const ids = new Set(collections.flatMap((c) => db[c].map((r) => r.gameId)));
const covers = {};
for (const id of ids) {
  let g;
  try { g = await getJSON(`https://api.rawg.io/api/games/${id}?key=${key}`); }
  catch (err) { console.warn(`Game ${id}: ${err.message}`); continue; }
  covers[id] = g.background_image || null;
  console.log(`✔ ${g.name}`);
}
for (const c of collections) for (const r of db[c]) if (covers[r.gameId]) r.cover = covers[r.gameId];
writeFileSync(dbUrl, JSON.stringify(db, null, 2));
console.log(`Updated covers for ${Object.keys(covers).length} games.`);
