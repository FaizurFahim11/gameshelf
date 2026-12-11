import GameCard from '../../../components/GameCard';
import WishlistButton from './WishlistButton';
import { useUpcoming } from '../context/UpcomingContext';

export default function ReleaseCard({ game }) {
  const { wishlist } = useUpcoming();
  const row = (wishlist.data || []).find((w) => Number(w.gameId) === Number(game.gameId)) || null;
  const onChange = (newRow) =>
    wishlist.setData((list = []) => (newRow ? [...list, newRow] : list.filter((w) => Number(w.gameId) !== Number(game.gameId))));
  return <GameCard game={game} extra={<WishlistButton game={game} row={row} onChange={onChange} />} />;
}
