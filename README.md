# GameShelf v2

GameShelf is a gamer's companion built on the RAWG API. Guests browse, search, compare and keep favourites in the browser. Users track what they play: shelves of games, a play journal with hours and achievements, a wishlist with release alerts, a Play Next planner, reviews with helpful votes, follows and a feed. Admins manage users, moderate reviews and reports, curate the home page and read site analytics. User data lives in a local json-server.

**Stack:** React 18 + Vite · React Router v6 · Context (one Provider per feature) · Redux Toolkit (plain reducers) · MUI only (+ `@mui/x-charts`) · json-server 0.17 on port 5001 · concurrently.

## Prerequisites

- **Node.js 18 or newer** (tested on Node 22), which includes npm. Download the **LTS** installer from <https://nodejs.org>: the `.msi` on Windows, the `.pkg` on macOS. Run it with the default options.
- **Internet access.** Game data (covers, search, details) comes live from RAWG.
- **A RAWG API key**, only if your copy has no `.env` file (see step 2). It is free at <https://rawg.io/apidocs> (non-commercial, up to 20,000 requests a month; the RAWG backlink is in the footer).

To check Node is installed, open a terminal (Windows: **Command Prompt**; macOS: **Terminal**) and run `node -v`. It should print `v18` or higher.

## Setup

### 1. Get the project

- **From the submitted zip:** unzip it. You get a folder called `gameshelf`.
- **From GitHub:** run `git clone https://github.com/FaizurFahim11/gameshelf.git`, or on the GitHub page click **Code → Download ZIP** and unzip it.

### 2. Check the RAWG key (`.env`)

The app reads its settings from a file called `.env` in the `gameshelf` folder:

```
VITE_RAWG_KEY=your_rawg_key_here
VITE_API_URL=http://localhost:5001
```

- **The submitted zip already includes `.env` with a working key. Skip to step 3.** On macOS, Finder hides files that start with a dot; press **Cmd + Shift + .** to show them.
- **A GitHub copy has no `.env`** (keys are never committed). Create it from the template, then put your key after `VITE_RAWG_KEY=`:
  - Windows (Command Prompt, inside the folder): `copy .env.example .env`, then `notepad .env`
  - macOS (Terminal, inside the folder): `cp .env.example .env`, then `open -e .env`

Without a key the app still starts: shelves, reviews, feed, stats and admin pages work, and the RAWG sections show "No RAWG API key yet" with a Retry button.

### 3. Install and start

**Windows**

- **Easiest:** double-click `start-gameshelf.bat` in the `gameshelf` folder. It runs `npm install` (the first run takes a few minutes), creates `.env` from `.env.example` if it is missing, opens the browser and starts the app.
- **Or by hand:** open **Command Prompt**, go to the folder and run:

  ```bat
  cd C:\path\to\gameshelf
  npm install
  npm start
  ```

  Tip: in File Explorer, open the `gameshelf` folder, click the address bar, type `cmd` and press Enter to open Command Prompt already inside it.

**macOS**

Open **Terminal** (Applications → Utilities → Terminal). Type `cd ` (with a space), drag the `gameshelf` folder onto the Terminal window, press Return, then run:

```bash
npm install
npm start
```

**Both:** `npm start` runs json-server on <http://localhost:5001> and the app on <http://localhost:5173> together. Open <http://localhost:5173> in your browser and log in with one of the demo accounts below. Keep the terminal window open while you use the app; press **Ctrl + C** in it to stop.

### Troubleshooting

- **`npm` / `node` is not recognized (Windows) or `command not found` (macOS):** Node.js is not installed, or the terminal was open before you installed it. Install Node.js, then open a new terminal.
- **"running scripts is disabled on this system" (Windows PowerShell):** use **Command Prompt** or `start-gameshelf.bat` instead of PowerShell.
- **Port 5173 or 5001 is already in use:** another copy is still running. Close that terminal window (or press Ctrl + C in it) and run `npm start` again.
- **Game sections show an error:** check your internet connection and the key in `.env`, then restart with `npm start`.

The seeded games already have cover images. Optional: with json-server stopped, `npm run seed:covers` (or `fill-covers.bat` on Windows) refreshes them from RAWG.

| Script | What it does |
|---|---|
| `npm start` | json-server and Vite together (concurrently) |
| `npm run server` | json-server only, port 5001 |
| `npm run dev` | Vite only |
| `npm run build` | Production build |
| `npm run seed:covers` | Fill seed cover images from RAWG |

## Features by tier

**B — Guest**
- Home: Game of the Week spotlight and featured list from json-server; trending and new-this-month rows from RAWG
- Search by name with platform, genre, year and sort; 20 results a page with next and previous; filters live in the URL
- Genre tiles; upcoming releases for the next 90 days, grouped by month
- Game page `/games/:id` with tabs: overview (scores, playtime, ESRB, description), media (screenshots in a lightbox, trailers), DLC & series, achievements (load more)
- Compare up to 3 games side by side at `/compare?ids=…`
- Favourites kept in localStorage; sign-up prompts on favourites, wishlist, shelves and reviews
- Responsive from 375 px to desktop; every page has loading, error (with Retry) and empty states

**B+ — User accounts**
- Register (validated, duplicate email rejected), login, logout; the session `{ id, name, email, role }` survives refresh
- Protected routes: guests typing a user URL go to `/login`; each role lands on its own home (`homeFor(role)`)
- Profile with details, yearly goal, favourites and links to shelves
- Browser favourites merge into the database at login without duplicates
- Advanced search: several genres and platforms, Metacritic range, release dates, max playtime (filtered in the browser)
- Wishlist and release radar: at login, one notification per wishlisted game that releases within 7 days or is already out; bell with unread count

**A− — Shelves and planner**
- Shelves (public or private): create, rename, delete with confirmation; deleting a shelf deletes its items and their sessions
- Add games from any game page; set status (Not started, Playing, Completed, Abandoned) and platform; progress such as "1 of 4 completed"
- Play journal at `/shelves/:id/games/:gameId`: log sessions, hours against the average ("6.5 h of ~18 h"), achievement checklist with completion %
- Another user's private shelf or journal URL redirects
- Play Next planner at `/planner?hours=&genres=&platform=`: builds a 5-game plan from your unfinished games and parallel RAWG searches, then "Save as shelf"

**A — Reviews, social and admin**
- Reviews: 1–5 stars, text, spoiler flag, platform, hours (pre-filled from the journal); edit or delete your own; community average and rating chart next to RAWG scores
- Helpful votes and reports on other people's reviews
- Public profiles with shelves, reviews and badges; follow players; activity feed; stats page with charts, goal progress and badges
- Admin `/admin`: users (change role, delete with full cascade), all reviews (delete any), reports queue (dismiss or remove), featured list (add by RAWG id, reorder, Game of the Week, remove), announcements banner, analytics (players, favourites, shelves, reviews, hours, top genres, most-wishlisted upcoming, most-reviewed, highest-rated)

## Demo accounts

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@gameshelf.dev | admin123  |
| User  | maya@gameshelf.dev  | maya1234  |
| User  | leo@gameshelf.dev   | leo12345  |
| User  | sara@gameshelf.dev  | sara1234  |

## Demo instructions

1. **Guest:** open `/`, open a game, switch to the Media tab and refresh (the tab stays), add 3 games to compare, heart a game, then type `/shelves` (you are sent to `/login`).
2. **User (maya):** log in — the bell shows release alerts and a new follower, and the browser favourite has merged. Open a shelf game's journal, log a session, tick an achievement. Run the planner with 10 hours and save the plan as a shelf. Review a game, vote another review helpful, report one. Open `/stats`. Type `/shelves/2/games/…` of another user's private shelf (you are redirected).
3. **Admin:** open the Reports tab and remove the reported review; reorder featured games and set Game of the Week; post an announcement; delete a user and check `db.json` for orphans.
4. **Failure:** stop json-server, or set a wrong RAWG key — every page shows an error with Retry, never a blank screen.

## Architecture

```
src/
├── api/          client.js (the only fetch; throws on non-2xx), rawgApi.js (key + cache), one file per collection
├── store/        index.js + user, favorites, compare, notifications, social, theme, site slices (plain reducers)
├── hooks/        useSession, useFavorites, useCompare, useNotifications, useFollow, useReleaseRadar, useLoad
├── utils/        storage.js (try/catch reads), roles.js (getRole, homeFor, nav links), format.js, badges.js
├── components/   Navbar, NotificationBell, ProtectedRoute, OwnerRoute, ConfirmDialog, Stars, GameCard,
│                 Loader, ErrorBox, EmptyState, FormErrors, AnnouncementBanner, RawgCredit, …
├── routes/       AppRoutes.jsx — one Route per page with its allowed roles
├── manager/      13 feature managers, each: index.jsx (Wrapper), context/, components/
├── theme.js      buildTheme(mode)
├── App.jsx       theme + Navbar + AppRoutes
└── main.jsx      store Provider + BrowserRouter + App
```

State placement: values read by the Navbar or several features (session, favourites, compare tray, unread count, following, theme, announcement) are Redux slices; data used by one feature lives in that feature's Context; which game, shelf, tab, filter or page is open lives in the URL; form fields use `useState`.

## Known issues

- **json-server runs without `--watch`.** In watch mode, json-server reloads when its own writes change `db.json`. That cut the connection in the middle of a cascade delete during testing and left half-deleted data. Writes are still saved to `db.json`; restart the server after editing the file by hand.
- **Security is client-side only.** Route guards and hidden buttons are UX, not security: anyone can edit localStorage or call json-server directly. Plain-text passwords in `db.json` are acceptable only for this exercise. The session never stores the password.
- **The RAWG key is visible in the built bundle**, like any key used in browser code. In production the calls would go through our own server.
- **Seed covers come from RAWG.** They are already filled in `db.json`; run `npm run seed:covers` to refresh them. Games added through the app get covers automatically.
- RAWG has no playtime filter, so advanced search filters playtime in the browser and a page can come back shorter than 20 results (the page offers "Next page").
- `VITE_RAWG_URL` (optional) can point the app at another RAWG-compatible base URL, such as a local mock for offline testing.
