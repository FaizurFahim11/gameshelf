import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Container, CssBaseline, ThemeProvider } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { buildTheme } from './theme';
import Navbar from './components/Navbar';
import AnnouncementBanner from './components/AnnouncementBanner';
import RawgCredit from './components/RawgCredit';
import RouteNotice from './components/RouteNotice';
import AppRoutes from './routes/AppRoutes';
import CompareTray from './manager/CompareManagerV1/components/CompareTray';
import { setAnnouncement } from './store/siteSlice';
import { setFavorites } from './store/favoritesSlice';
import { setFollowing } from './store/socialSlice';
import { getActive } from './api/announcementsApi';
import { getFavorites } from './api/favoritesApi';
import { getFollowing } from './api/followsApi';
import { getUser } from './api/usersApi';
import { useSession } from './hooks/useSession';
import { useNotifications } from './hooks/useNotifications';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// App = theme + Navbar + AppRoutes (the router and store are provided in main.jsx).

// Reloads the database-backed parts of the session after a refresh.
function useBootstrap() {
  const dispatch = useDispatch();
  const { session, logout } = useSession();
  const { refresh } = useNotifications();
  const sessionId = session?.id;
  const role = session?.role;

  useEffect(() => {
    getActive().then((a) => dispatch(setAnnouncement(a))).catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    if (!sessionId) return;
    let alive = true;
    (async () => {
      try {
        await getUser(sessionId); // the account may have been deleted by an admin
      } catch (err) {
        if (alive && err.status === 404) logout();
        return;
      }
      getFavorites(sessionId).then((rows) => alive && dispatch(setFavorites(rows))).catch(() => {});
      if (role === 'user') {
        getFollowing(sessionId)
          .then((rows) => alive && dispatch(setFollowing(rows.map(({ id, followingId }) => ({ id, followingId })))))
          .catch(() => {});
        refresh(sessionId).catch(() => {});
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, role]);
}

function Shell() {
  useBootstrap();
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <Navbar />
      <AnnouncementBanner />
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2, md: 4 }, flexGrow: 1 }}>
        <AppRoutes />
      </Container>
      <CompareTray />
      <RouteNotice />
      <RawgCredit />
    </Box>
  );
}

export default function App() {
  const mode = useSelector((s) => s.theme.mode);
  const theme = useMemo(() => buildTheme(mode), [mode]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Shell />
    </ThemeProvider>
  );
}
