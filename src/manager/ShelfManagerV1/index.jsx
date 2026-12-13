import { useParams } from 'react-router-dom';
import { ShelfProvider } from './context/ShelfContext';
import ShelfList from './components/ShelfList';
import ShelfDetail from './components/ShelfDetail';
import GameJournal from './components/GameJournal';

// view: "list" (/shelves) | "detail" (/shelves/:id) | "game" (/shelves/:id/games/:gameId)
export default function ShelfManagerV1({ view = 'list' }) {
  const { id, gameId } = useParams();
  return (
    <ShelfProvider view={view} key={`${view}-${id}-${gameId}`}>
      {view === 'list' && <ShelfList />}
      {view === 'detail' && <ShelfDetail />}
      {view === 'game' && <GameJournal />}
    </ShelfProvider>
  );
}
