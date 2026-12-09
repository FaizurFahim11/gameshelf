import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import OwnerRoute from '../components/OwnerRoute';
import Loader from '../components/Loader';
import NotFound from '../components/NotFound';

const HomeManagerV1 = lazy(() => import('../manager/HomeManagerV1'));
const SearchManagerV1 = lazy(() => import('../manager/SearchManagerV1'));
const UpcomingManagerV1 = lazy(() => import('../manager/UpcomingManagerV1'));
const CompareManagerV1 = lazy(() => import('../manager/CompareManagerV1'));
const GameDetailsManagerV1 = lazy(() => import('../manager/GameDetailsManagerV1'));
const AuthManagerV1 = lazy(() => import('../manager/AuthManagerV1'));
const ProfileManagerV1 = lazy(() => import('../manager/ProfileManagerV1'));
const NotificationsManagerV1 = lazy(() => import('../manager/NotificationsManagerV1'));
const ShelfManagerV1 = lazy(() => import('../manager/ShelfManagerV1'));
const PlannerManagerV1 = lazy(() => import('../manager/PlannerManagerV1'));
const SocialManagerV1 = lazy(() => import('../manager/SocialManagerV1'));
const StatsManagerV1 = lazy(() => import('../manager/StatsManagerV1'));
const AdminManagerV1 = lazy(() => import('../manager/AdminManagerV1'));

const USER = ['user'];
const MEMBER = ['user', 'admin'];

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* B — everyone */}
        <Route path="/" element={<HomeManagerV1 />} />
        <Route path="/search" element={<SearchManagerV1 view="search" />} />
        <Route path="/genres" element={<SearchManagerV1 view="genres" />} />
        <Route path="/upcoming" element={<UpcomingManagerV1 />} />
        <Route path="/games/:id" element={<GameDetailsManagerV1 />} />
        <Route path="/compare" element={<CompareManagerV1 />} />
        <Route path="/favorites" element={<ProfileManagerV1 view="favorites" />} />

        {/* B+ — accounts */}
        <Route path="/login" element={<ProtectedRoute guestOnly><AuthManagerV1 mode="login" /></ProtectedRoute>} />
        <Route path="/register" element={<ProtectedRoute guestOnly><AuthManagerV1 mode="register" /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute allow={MEMBER}><ProfileManagerV1 view="profile" /></ProtectedRoute>} />
        <Route path="/advanced-search" element={<ProtectedRoute allow={MEMBER}><SearchManagerV1 view="advanced" /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute allow={USER}><ProfileManagerV1 view="wishlist" /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute allow={USER}><NotificationsManagerV1 /></ProtectedRoute>} />

        {/* A− — shelves and planner */}
        <Route path="/shelves" element={<ProtectedRoute allow={USER}><ShelfManagerV1 view="list" /></ProtectedRoute>} />
        <Route path="/shelves/:id" element={<OwnerRoute allowPublic><ShelfManagerV1 view="detail" /></OwnerRoute>} />
        <Route
          path="/shelves/:id/games/:gameId"
          element={<ProtectedRoute allow={USER}><OwnerRoute><ShelfManagerV1 view="game" /></OwnerRoute></ProtectedRoute>}
        />
        <Route path="/planner" element={<ProtectedRoute allow={USER}><PlannerManagerV1 /></ProtectedRoute>} />

        {/* A — social, stats, admin */}
        <Route path="/users/:id" element={<SocialManagerV1 view="profile" />} />
        <Route path="/feed" element={<ProtectedRoute allow={USER}><SocialManagerV1 view="feed" /></ProtectedRoute>} />
        <Route path="/stats" element={<ProtectedRoute allow={USER}><StatsManagerV1 /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allow={['admin']}><AdminManagerV1 /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
