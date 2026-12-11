import { useState } from 'react';
import { Avatar, Box, Button, Chip, Link, Paper, Snackbar, Stack, Typography } from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import { Link as RouterLink } from 'react-router-dom';
import Stars from '../../../components/Stars';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ReportDialog from './ReportDialog';
import FollowButton from '../../SocialManagerV1/components/FollowButton';
import { useGameDetails } from '../context/GameDetailsContext';
import { formatDate } from '../../../utils/format';

export default function ReviewCard({ review }) {
  const { session, isUser, mine, toggleVote, report, removeReview } = useGameDetails();
  const [revealed, setRevealed] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const own = session && Number(session.id) === Number(review.userId);
  const votes = review.reviewVotes || [];
  const voted = session && votes.some((v) => Number(v.userId) === Number(session.id));
  const reported = (mine.data?.reportedIds || []).includes(Number(review.id));
  const isAdmin = session?.role === 'admin';
  const hidden = review.spoiler && !revealed;

  const onVote = async () => {
    setBusy(true);
    try { await toggleVote(review); } catch { setMsg('Could not save your vote.'); } finally { setBusy(false); }
  };

  const onAdminDelete = async () => {
    setBusy(true);
    try { await removeReview(review.id); } catch { setMsg('Could not delete the review.'); } finally { setBusy(false); setConfirm(false); }
  };

  const name = review.user?.name || 'Deleted user';
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap', rowGap: 1 }}>
        <Avatar sx={{ width: 32, height: 32 }}>{name[0]}</Avatar>
        <Box sx={{ flexGrow: 1 }}>
          <Link component={RouterLink} to={`/users/${review.userId}`} fontWeight={600} underline="hover">{name}</Link>
          <Typography variant="caption" color="text.secondary" display="block">
            {formatDate(review.date)}{review.platform ? ` · ${review.platform}` : ''}{review.hoursPlayed != null ? ` · ${review.hoursPlayed} h played` : ''}
          </Typography>
        </Box>
        {isUser && !own && <FollowButton userId={review.userId} size="small" />}
        <Stars value={review.rating} />
      </Stack>
      {review.spoiler && <Chip size="small" color="warning" label="Spoiler" sx={{ mb: 1 }} />}
      <Box sx={{ position: 'relative' }}>
        <Typography sx={{ whiteSpace: 'pre-wrap', filter: hidden ? 'blur(6px)' : 'none', userSelect: hidden ? 'none' : 'auto' }} aria-hidden={hidden}>
          {review.comment}
        </Typography>
        {hidden && (
          <Button size="small" variant="contained" color="warning" onClick={() => setRevealed(true)} sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}>
            Show spoiler
          </Button>
        )}
      </Box>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
        {isUser && !own ? (
          <Button size="small" onClick={onVote} disabled={busy} startIcon={voted ? <ThumbUpIcon /> : <ThumbUpOutlinedIcon />} color={voted ? 'primary' : 'inherit'}>
            Helpful · {votes.length}
          </Button>
        ) : (
          <Typography variant="body2" color="text.secondary">{votes.length} found this helpful</Typography>
        )}
        {isUser && !own && (reported
          ? <Typography variant="body2" color="text.secondary">You reported this</Typography>
          : <Button size="small" color="inherit" startIcon={<FlagOutlinedIcon />} onClick={() => setReportOpen(true)}>Report</Button>)}
        {isAdmin && <Button size="small" color="error" onClick={() => setConfirm(true)}>Delete</Button>}
      </Stack>
      <ReportDialog open={reportOpen} onClose={() => setReportOpen(false)} onSubmit={(reason) => report(review.id, reason)} />
      <ConfirmDialog open={confirm} busy={busy} title="Delete this review?" message="Its votes and reports are deleted too." onConfirm={onAdminDelete} onClose={() => setConfirm(false)} />
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </Paper>
  );
}
