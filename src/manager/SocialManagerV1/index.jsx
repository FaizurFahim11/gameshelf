import { useParams } from 'react-router-dom';
import { SocialProvider } from './context/SocialContext';
import FeedList from './components/FeedList';
import PublicProfile from './components/PublicProfile';
import PageHeader from '../../components/PageHeader';
import NotFound from '../../components/NotFound';

// view: "feed" (/feed) | "profile" (/users/:id)
export default function SocialManagerV1({ view = 'feed' }) {
  const { id } = useParams();
  if (view === 'profile' && !/^\d+$/.test(id)) return <NotFound what="player" />;
  return (
    <SocialProvider view={view} key={`${view}-${id}`}>
      {view === 'feed' && (
        <>
          <PageHeader title="Feed" subtitle="What the players you follow are finishing, reviewing and shelving." />
          <FeedList />
        </>
      )}
      {view === 'profile' && <PublicProfile />}
    </SocialProvider>
  );
}
