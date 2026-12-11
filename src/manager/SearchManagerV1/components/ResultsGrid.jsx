import { Button, Chip, Typography } from '@mui/material';
import GameCard from '../../../components/GameCard';
import GameGrid from '../../../components/GameGrid';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import { useSearch } from '../context/SearchContext';

export default function ResultsGrid() {
  const { query, results, games, count, rawCount, view, page, pages, setParams } = useSearch();
  if (!query) {
    return view === 'advanced'
      ? <EmptyState title="Set your filters" message="Pick genres, platforms, scores, dates or a playtime limit, then press Apply." />
      : <EmptyState title="Find your next game" message="Search by name, or pick a platform, genre or year." actionLabel="Browse genres" actionTo="/genres" />;
  }
  if (results.loading) return <Loader />;
  if (results.error) return <ErrorBox message={results.error} onRetry={results.reload} />;
  if (count === 0) return <EmptyState title="No matches" message="Try a different spelling or fewer filters." />;
  if (games.length === 0 && rawCount > 0) {
    return (
      <EmptyState
        title="Nothing on this page fits your playtime limit"
        message="RAWG returned games, but none had a known playtime under your limit. Try the next page or raise the limit."
        actionLabel={page < pages ? 'Next page' : undefined}
        onAction={() => setParams({ page: String(page + 1) }, { keepPage: true })}
      />
    );
  }
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {count.toLocaleString()} results · page {page}
        {view === 'advanced' && games.length !== rawCount && <Chip size="small" sx={{ ml: 1 }} label={`${games.length} of ${rawCount} fit playtime`} />}
      </Typography>
      <GameGrid>
        {games.map((g) => (
          <GameCard key={g.gameId} game={g} extra={g.playtime ? <Typography variant="caption" color="text.secondary">~{g.playtime} h</Typography> : null} />
        ))}
      </GameGrid>
      {view === 'advanced' && games.length < rawCount && page < pages && (
        <Button sx={{ mt: 2 }} onClick={() => setParams({ page: String(page + 1) }, { keepPage: true })}>Next page</Button>
      )}
    </>
  );
}
