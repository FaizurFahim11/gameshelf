import { Box, Card, CardActionArea, CardActions, CardContent, Chip, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Cover from './Cover';
import FavoriteButton from './FavoriteButton';
import CompareButton from './CompareButton';
import { formatDate } from '../utils/format';

// game: { gameId, title, cover, released, metacritic?, tba? }
export default function GameCard({ game, extra, coverHeight = 150 }) {
  const mc = game.metacritic;
  const mcColor = mc >= 75 ? 'success' : mc >= 50 ? 'warning' : 'error';
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardActionArea component={RouterLink} to={`/games/${game.gameId}`} sx={{ flexGrow: 1, alignItems: 'stretch' }}>
        <Box sx={{ position: 'relative' }}>
          <Cover src={game.cover} alt={game.title} height={coverHeight} />
          {mc ? <Chip label={mc} size="small" color={mcColor} sx={{ position: 'absolute', top: 8, right: 8, fontWeight: 700 }} /> : null}
        </Box>
        <CardContent sx={{ pb: 1 }}>
          <Typography variant="subtitle1" fontWeight={600} lineHeight={1.25} sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {game.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">{game.tba ? 'TBA' : formatDate(game.released)}</Typography>
        </CardContent>
      </CardActionArea>
      <CardActions sx={{ pt: 0, justifyContent: 'space-between' }}>
        <Box>
          <FavoriteButton game={game} />
          <CompareButton game={game} />
        </Box>
        {extra}
      </CardActions>
    </Card>
  );
}

export const fromRawg = (g) => ({
  gameId: g.id, title: g.name, cover: g.background_image || null, released: g.released || null, metacritic: g.metacritic, tba: g.tba,
});
