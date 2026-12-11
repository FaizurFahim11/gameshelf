import { Typography } from '@mui/material';
import GameCard, { fromRawg } from '../../../components/GameCard';
import GameGrid from '../../../components/GameGrid';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useGameDetails } from '../context/GameDetailsContext';

function Section({ title, list }) {
  return (
    <>
      <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>{title}</Typography>
      {list.length === 0
        ? <Typography color="text.secondary">None listed</Typography>
        : <GameGrid>{list.map((g) => <GameCard key={g.id} game={fromRawg(g)} coverHeight={110} />)}</GameGrid>}
    </>
  );
}

export default function DlcList() {
  const { dlc } = useGameDetails();
  if (dlc.loading) return <Loader />;
  if (dlc.error) return <ErrorBox message={dlc.error} onRetry={dlc.reload} />;
  return (
    <>
      <Section title="DLC and editions" list={dlc.data?.additions || []} />
      <Section title="Other games in the series" list={dlc.data?.series || []} />
    </>
  );
}
