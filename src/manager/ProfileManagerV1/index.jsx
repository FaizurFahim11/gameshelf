import { ProfileProvider, useProfile } from './context/ProfileContext';
import ProfileCard from './components/ProfileCard';
import GoalForm from './components/GoalForm';
import FavoritesList from './components/FavoritesList';
import WishlistList from './components/WishlistList';
import PageHeader from '../../components/PageHeader';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';

function ProfilePage() {
  const { profile, isUser } = useProfile();
  if (profile.loading) return <Loader />;
  if (profile.error) return <ErrorBox message={profile.error} onRetry={profile.reload} />;
  return (
    <>
      <ProfileCard />
      {isUser && <GoalForm />}
      <FavoritesList title="Favourites" />
    </>
  );
}

// view: "profile" | "favorites" | "wishlist"
export default function ProfileManagerV1({ view = 'profile' }) {
  return (
    <ProfileProvider view={view} key={view}>
      {view === 'profile' && <ProfilePage />}
      {view === 'favorites' && (<><PageHeader title="Favourites" /><FavoritesList /></>)}
      {view === 'wishlist' && (<><PageHeader title="Wishlist" subtitle="You'll get a notification when a wishlisted game is within 7 days of release." /><WishlistList /></>)}
    </ProfileProvider>
  );
}
