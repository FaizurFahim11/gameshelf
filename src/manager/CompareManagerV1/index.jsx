import { CompareProvider, useCompareView } from './context/CompareContext';
import CompareTable from './components/CompareTable';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';

function ComparePage() {
  const { ids } = useCompareView();
  return (
    <>
      <PageHeader title="Compare" subtitle="Up to 3 games side by side. Share the link to share the comparison." />
      {ids.length === 0
        ? <EmptyState title="Nothing to compare" message="Use the compare button on any game card to add up to 3 games." actionLabel="Find games" actionTo="/search" />
        : <CompareTable />}
    </>
  );
}

export default function CompareManagerV1() {
  return (
    <CompareProvider>
      <ComparePage />
    </CompareProvider>
  );
}
