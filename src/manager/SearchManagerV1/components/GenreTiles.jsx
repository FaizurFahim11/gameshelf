import { Box, Card, CardActionArea, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import Cover from '../../../components/Cover';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useSearch } from '../context/SearchContext';

export default function GenreTiles() {
  const { genres } = useSearch();
  if (genres.loading) return <Loader />;
  if (genres.error) return <ErrorBox message={genres.error} onRetry={genres.reload} />;
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(auto-fill, minmax(220px, 1fr))' } }}>
      {genres.data.map((g) => (
        <Card key={g.id}>
          <CardActionArea component={RouterLink} to={`/search?genres=${g.slug}&ordering=-added`} sx={{ position: 'relative' }}>
            <Cover src={g.image_background} alt={g.name} height={120} />
            <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,.45)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', p: 1.5, color: '#fff' }}>
              <Typography variant="h6">{g.name}</Typography>
              <Typography variant="caption">{g.games_count.toLocaleString()} games</Typography>
            </Box>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}
