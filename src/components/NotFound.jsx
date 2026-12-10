import EmptyState from './EmptyState';
import SearchOffIcon from '@mui/icons-material/SearchOff';

export default function NotFound({ what = 'page' }) {
  return (
    <EmptyState
      icon={<SearchOffIcon fontSize="inherit" />}
      title={`404 — ${what} not found`}
      message={`The ${what} you are looking for does not exist or was removed.`}
      actionLabel="Go home"
      actionTo="/"
    />
  );
}
