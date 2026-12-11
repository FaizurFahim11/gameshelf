import { HomeProvider, useHome } from './context/HomeContext';
import SpotlightHero from './components/SpotlightHero';
import GameRow from './components/GameRow';

function HomePage() {
  const { featured, featuredRest, trending, fresh } = useHome();
  return (
    <>
      <SpotlightHero />
      <GameRow title="Featured" state={featured} games={featuredRest} />
      <GameRow title="Trending" state={trending} />
      <GameRow title="New this month" state={fresh} />
    </>
  );
}

export default function HomeManagerV1() {
  return (
    <HomeProvider>
      <HomePage />
    </HomeProvider>
  );
}
