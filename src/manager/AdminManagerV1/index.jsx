import { Tab, Tabs } from '@mui/material';
import { AdminProvider, useAdmin } from './context/AdminContext';
import UsersTable from './components/UsersTable';
import ReportsQueue from './components/ReportsQueue';
import ReviewsTable from './components/ReviewsTable';
import FeaturedEditor from './components/FeaturedEditor';
import AnnouncementForm from './components/AnnouncementForm';
import AnalyticsCards from './components/AnalyticsCards';
import AnalyticsCharts from './components/AnalyticsCharts';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';

function AdminPage() {
  const { tab, setTab, analyticsRaw, analytics } = useAdmin();
  return (
    <>
      <PageHeader title="Admin" subtitle="Manage players, moderate reviews, curate the home page and watch the numbers." />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tab value="users" label="Users" />
        <Tab value="reviews" label="Reviews" />
        <Tab value="reports" label="Reports" />
        <Tab value="featured" label="Featured" />
        <Tab value="announcements" label="Announcements" />
        <Tab value="analytics" label="Analytics" />
      </Tabs>
      {tab === 'users' && <UsersTable />}
      {tab === 'reviews' && <ReviewsTable />}
      {tab === 'reports' && <ReportsQueue />}
      {tab === 'featured' && <FeaturedEditor />}
      {tab === 'announcements' && <AnnouncementForm />}
      {tab === 'analytics' && (
        <>
          {analyticsRaw.loading && <Loader />}
          {analyticsRaw.error && <ErrorBox message={analyticsRaw.error} onRetry={analyticsRaw.reload} />}
          {analytics && (<><AnalyticsCards /><AnalyticsCharts /></>)}
        </>
      )}
    </>
  );
}

export default function AdminManagerV1() {
  return (
    <AdminProvider>
      <AdminPage />
    </AdminProvider>
  );
}
