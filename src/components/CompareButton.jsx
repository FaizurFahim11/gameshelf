import { IconButton, Tooltip } from '@mui/material';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { useCompare } from '../hooks/useCompare';

export default function CompareButton({ game, size = 'small' }) {
  const { inCompare, toggle } = useCompare();
  const active = inCompare(game.gameId);
  return (
    <Tooltip title={active ? 'Remove from compare' : 'Add to compare'}>
      <IconButton
        size={size}
        aria-pressed={active}
        aria-label="compare"
        color={active ? 'primary' : 'default'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(game); }}
      >
        <CompareArrowsIcon fontSize="inherit" />
      </IconButton>
    </Tooltip>
  );
}
