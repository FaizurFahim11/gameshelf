import { useEffect, useState } from 'react';
import { Box, Button, TextField } from '@mui/material';
import FormErrors from '../../../components/FormErrors';
import SearchIcon from '@mui/icons-material/Search';
import { useSearch } from '../context/SearchContext';

// Searches on submit, never per keystroke, to protect the RAWG request budget.
export default function SearchBar() {
  const { params, setParams } = useSearch();
  const [text, setText] = useState(params.q || '');
  const [error, setError] = useState('');
  useEffect(() => { setText(params.q || ''); }, [params.q]);

  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 3) { setError('Type at least 3 characters.'); return; }
    setError('');
    setParams({ q: text.trim() });
  };

  return (
    <>
      <FormErrors errors={[error]} />
      <Box component="form" onSubmit={submit} noValidate sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', mb: 2 }}>
        <TextField
          fullWidth
          label="Search games"
          value={text}
          onChange={(e) => setText(e.target.value)}
          error={!!error}
          helperText={error || ' '}
          inputProps={{ 'aria-label': 'search games' }}
        />
        <Button type="submit" variant="contained" size="large" startIcon={<SearchIcon />} sx={{ height: 56 }}>Search</Button>
      </Box>
    </>
  );
}
