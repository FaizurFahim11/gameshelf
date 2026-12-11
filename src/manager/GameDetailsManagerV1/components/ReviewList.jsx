import { useState } from 'react';
import { Box, Button, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import EmptyState from '../../../components/EmptyState';
import SignUpPrompt from '../../../components/SignUpPrompt';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import { useGameDetails } from '../context/GameDetailsContext';

export default function ReviewList() {
  const { reviews, session, isUser } = useGameDetails();
  const [sort, setSort] = useState('newest');
  const [prompt, setPrompt] = useState(false);

  const list = [...(reviews.data || [])].sort((a, b) => {
    if (sort === 'helpful') return (b.reviewVotes?.length || 0) - (a.reviewVotes?.length || 0);
    if (sort === 'highest') return b.rating - a.rating;
    return b.date.localeCompare(a.date);
  });

  return (
    <Box component="section" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography variant="h5" component="h2" sx={{ flexGrow: 1 }}>Reviews</Typography>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="review-sort">Sort</InputLabel>
          <Select labelId="review-sort" label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <MenuItem value="newest">Newest</MenuItem>
            <MenuItem value="helpful">Most helpful</MenuItem>
            <MenuItem value="highest">Highest rated</MenuItem>
          </Select>
        </FormControl>
      </Box>
      {isUser && <ReviewForm />}
      {!session && (
        <Button variant="outlined" sx={{ mb: 2 }} onClick={() => setPrompt(true)}>Write a review</Button>
      )}
      <SignUpPrompt open={prompt} onClose={() => setPrompt(false)} message="Create an account to review games and vote on reviews." />
      {reviews.loading && <Loader />}
      {reviews.error && <ErrorBox message={`Reviews: ${reviews.error}`} onRetry={reviews.reload} />}
      {!reviews.loading && !reviews.error && list.length === 0 && (
        <EmptyState title="No reviews yet" message={isUser ? 'Be the first to review this game.' : 'Players have not reviewed this game yet.'} />
      )}
      {list.map((r) => <ReviewCard key={r.id} review={r} />)}
    </Box>
  );
}
