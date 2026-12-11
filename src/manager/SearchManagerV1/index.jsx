import { SearchProvider } from './context/SearchContext';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import ResultsGrid from './components/ResultsGrid';
import Pager from './components/Pager';
import AdvancedFilters from './components/AdvancedFilters';
import GenreTiles from './components/GenreTiles';
import PageHeader from '../../components/PageHeader';

// view: "search" | "advanced" | "genres"
export default function SearchManagerV1({ view = 'search' }) {
  return (
    <SearchProvider view={view} key={view}>
      {view === 'genres' && (
        <>
          <PageHeader title="Genres" subtitle="Pick a genre to see its most popular games." />
          <GenreTiles />
        </>
      )}
      {view === 'search' && (
        <>
          <PageHeader title="Search" />
          <SearchBar />
          <FilterBar />
          <ResultsGrid />
          <Pager />
        </>
      )}
      {view === 'advanced' && (
        <>
          <PageHeader title="Advanced search" subtitle="Combine genres, platforms, Metacritic range, dates and a playtime limit." />
          <AdvancedFilters />
          <ResultsGrid />
          <Pager />
        </>
      )}
    </SearchProvider>
  );
}
