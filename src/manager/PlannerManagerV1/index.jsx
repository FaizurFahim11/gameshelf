import { useState } from 'react';
import { Box, Button } from '@mui/material';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import PlannerForm from './components/PlannerForm';
import PlanList from './components/PlanList';
import SaveAsShelfDialog from './components/SaveAsShelfDialog';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';
import EmptyState from '../../components/EmptyState';

function PlannerPage() {
  const { plan, options, inputs, retry } = usePlanner();
  const [saving, setSaving] = useState(false);
  return (
    <>
      <PageHeader title="Play Next planner" subtitle="Tell us how much time you have. We'll mix games from your shelves with top-rated picks in your favourite genres." />
      {options.error && <ErrorBox message={options.error} onRetry={options.reload} />}
      <PlannerForm />
      {plan.loading && <Loader label="Building your plan" />}
      {plan.error && <ErrorBox message={plan.error} onRetry={retry} />}
      {!inputs.hours && !plan.loading && <EmptyState title="How much time do you have?" message="Enter your hours above and press Plan." />}
      {plan.data && plan.data.picks.length === 0 && (
        <EmptyState title="Nothing fits that budget" message="Try more hours, another genre or any platform." />
      )}
      {plan.data && plan.data.picks.length > 0 && (
        <>
          <PlanList />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button variant="contained" onClick={() => setSaving(true)}>Save as shelf</Button>
          </Box>
          <SaveAsShelfDialog open={saving} onClose={() => setSaving(false)} />
        </>
      )}
    </>
  );
}

export default function PlannerManagerV1() {
  return (
    <PlannerProvider>
      <PlannerPage />
    </PlannerProvider>
  );
}
