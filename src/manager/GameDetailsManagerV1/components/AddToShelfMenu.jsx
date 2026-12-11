import { useState } from 'react';
import { Button, Divider, ListItemText, Menu, MenuItem, Snackbar } from '@mui/material';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import { Link as RouterLink } from 'react-router-dom';
import SignUpPrompt from '../../../components/SignUpPrompt';
import { useGameDetails } from '../context/GameDetailsContext';

export default function AddToShelfMenu() {
  const { isUser, session, mine, game, addToShelf } = useGameDetails();
  const [anchor, setAnchor] = useState(null);
  const [msg, setMsg] = useState('');
  const [prompt, setPrompt] = useState(false);
  if (!game.data) return null;
  // Guests see the button with a sign-up prompt; admins do not keep shelves.
  if (!session) {
    return (
      <>
        <Button variant="outlined" startIcon={<LibraryAddIcon />} onClick={() => setPrompt(true)}>Add to shelf</Button>
        <SignUpPrompt open={prompt} onClose={() => setPrompt(false)} message="An account adds shelves, play journals and the Play Next planner." />
      </>
    );
  }
  if (!isUser) return null;
  const shelves = mine.data?.shelves || [];
  const onShelf = (shelfId) => (mine.data?.items || []).find((i) => Number(i.shelfId) === Number(shelfId));

  const pick = async (shelf) => {
    setAnchor(null);
    try {
      await addToShelf(shelf);
      setMsg(`Added to "${shelf.name}" as Not started.`);
    } catch {
      setMsg('Could not add to shelf. Try again.');
    }
  };

  return (
    <>
      <Button variant="outlined" startIcon={<LibraryAddIcon />} onClick={(e) => setAnchor(e.currentTarget)} disabled={mine.loading}>
        Add to shelf
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        {shelves.map((s) => {
          const item = onShelf(s.id);
          return item ? (
            <MenuItem key={s.id} component={RouterLink} to={`/shelves/${s.id}/games/${item.gameId}`}>
              <ListItemText primary={s.name} secondary="On this shelf · open journal" />
            </MenuItem>
          ) : (
            <MenuItem key={s.id} onClick={() => pick(s)}>
              <ListItemText primary={s.name} secondary={s.isPublic ? 'Public' : 'Private'} />
            </MenuItem>
          );
        })}
        {shelves.length > 0 && <Divider />}
        <MenuItem component={RouterLink} to="/shelves">Create a shelf…</MenuItem>
      </Menu>
      <Snackbar open={!!msg} autoHideDuration={4000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
