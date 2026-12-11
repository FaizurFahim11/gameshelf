import { Box, Tab, Tabs, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { GameDetailsProvider, useGameDetails } from './context/GameDetailsContext';
import GameHero from './components/GameHero';
import ScoresPanel from './components/ScoresPanel';
import RatingDistribution from './components/RatingDistribution';
import MediaGallery from './components/MediaGallery';
import DlcList from './components/DlcList';
import AchievementList from './components/AchievementList';
import ReviewList from './components/ReviewList';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';
import NotFound from '../../components/NotFound';

function GamePage() {
  const { game, tab, setTab } = useGameDetails();
  if (game.status === 404) return <NotFound what="game" />;
  return (
    <>
      {game.loading && <Loader />}
      {game.error && <ErrorBox message={`Game details: ${game.error}`} onRetry={game.reload} />}
      {game.data && (
        <>
          <GameHero />
          <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tab value="overview" label="Overview" />
            <Tab value="media" label="Media" />
            <Tab value="dlc" label="DLC & series" />
            <Tab value="achievements" label="Achievements" />
          </Tabs>
          {tab === 'overview' && (
            <>
              <ScoresPanel />
              <Typography sx={{ whiteSpace: 'pre-line', mb: 3 }}>{game.data.description_raw || 'No description available.'}</Typography>
              <RatingDistribution />
            </>
          )}
          {tab === 'media' && <MediaGallery />}
          {tab === 'dlc' && <DlcList />}
          {tab === 'achievements' && <AchievementList />}
        </>
      )}
      {/* Reviews come from json-server and still load if RAWG is down. */}
      <Box><ReviewList /></Box>
    </>
  );
}

export default function GameDetailsManagerV1() {
  const { id } = useParams();
  if (!/^\d+$/.test(id)) return <NotFound what="game" />;
  return (
    <GameDetailsProvider key={id}>
      <GamePage />
    </GameDetailsProvider>
  );
}
