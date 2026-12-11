import { Chip, Stack } from '@mui/material';
import { UpcomingProvider, useUpcoming } from './context/UpcomingContext';
import MonthSection, { monthLabel } from './components/MonthSection';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';
import EmptyState from '../../components/EmptyState';

function UpcomingPage() {
  const { releases, groups, visible, month, setMonth } = useUpcoming();
  return (
    <>
      <PageHeader title="Upcoming releases" subtitle="Games coming out in the next 90 days." />
      {releases.loading && <Loader />}
      {releases.error && <ErrorBox message={releases.error} onRetry={releases.reload} />}
      {!releases.loading && !releases.error && (
        <>
          <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', rowGap: 1 }}>
            <Chip label="All" color={!month ? 'primary' : 'default'} onClick={() => setMonth('')} />
            {groups.map((g) => (
              <Chip key={g.key} label={monthLabel(g.key)} color={month === g.key ? 'primary' : 'default'} onClick={() => setMonth(g.key)} />
            ))}
          </Stack>
          {visible.length === 0
            ? <EmptyState title="No releases found" message="Nothing is scheduled for this period yet." actionLabel="Show all months" onAction={() => setMonth('')} />
            : visible.map((g) => <MonthSection key={g.key} group={g} />)}
        </>
      )}
    </>
  );
}

export default function UpcomingManagerV1() {
  return (
    <UpcomingProvider>
      <UpcomingPage />
    </UpcomingProvider>
  );
}
