import { useDispatch, useSelector } from 'react-redux';
import { addToCompare, removeFromCompare, clearCompare, clearCompareNotice, MAX_COMPARE } from '../store/compareSlice';

export function useCompare() {
  const { items, notice } = useSelector((s) => s.compare);
  const dispatch = useDispatch();
  const inCompare = (id) => items.some((i) => Number(i.gameId) === Number(id));
  return {
    items,
    notice,
    max: MAX_COMPARE,
    inCompare,
    toggle: (game) => dispatch(inCompare(game.gameId) ? removeFromCompare(game.gameId) : addToCompare(game)),
    remove: (id) => dispatch(removeFromCompare(id)),
    clear: () => dispatch(clearCompare()),
    clearNotice: () => dispatch(clearCompareNotice()),
  };
}
