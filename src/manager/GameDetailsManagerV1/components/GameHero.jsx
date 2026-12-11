import { Box, Chip, Stack, Typography } from '@mui/material';
import Cover from '../../../components/Cover';
import FavoriteButton from '../../../components/FavoriteButton';
import CompareButton from '../../../components/CompareButton';
import WishlistButton from '../../UpcomingManagerV1/components/WishlistButton';
import AddToShelfMenu from './AddToShelfMenu';
import { useGameDetails } from '../context/GameDetailsContext';
import { formatDate } from '../../../utils/format';

export default function GameHero() {
  const { game, mine } = useGameDetails();
  const g = game.data;
  const listGame = { gameId: g.id, title: g.name, cover: g.background_image || null, released: g.released || null };
  return (
    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '360px 1fr' }, mb: 3 }}>
      <Cover src={g.background_image} alt={g.name} height={220} sx={{ borderRadius: 2 }} />
      <Box>
        <Typography variant="h4" component="h1">{g.name}</Typography>
        <Typography color="text.secondary" sx={{ mb: 1 }}>
          {g.tba ? 'Release date TBA' : `Released ${formatDate(g.released)}`}
          {g.developers?.length ? ` · ${g.developers.map((d) => d.name).join(', ')}` : ''}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1, mb: 2 }}>
          {(g.genres || []).map((x) => <Chip key={x.id} label={x.name} size="small" />)}
          {(g.parent_platforms || []).map((p) => <Chip key={p.platform.id} label={p.platform.name} size="small" variant="outlined" />)}
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 1 }}>
          <FavoriteButton game={listGame} size="medium" />
          <CompareButton game={listGame} size="medium" />
          <WishlistButton
            game={listGame}
            size="medium"
            row={mine.data?.wishlistRow || null}
            onChange={(row) => mine.setData((m) => ({ ...m, wishlistRow: row }))}
          />
          <AddToShelfMenu />
        </Stack>
      </Box>
    </Box>
  );
}
