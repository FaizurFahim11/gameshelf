import { Box, Pagination } from '@mui/material';
import { useSearch } from '../context/SearchContext';

export default function Pager() {
  const { page, pages, setParams } = useSearch();
  if (pages <= 1) return null;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
      <Pagination
        count={Math.min(pages, 500)}
        page={page}
        color="primary"
        onChange={(_, value) => { setParams({ page: String(value) }, { keepPage: true }); window.scrollTo(0, 0); }}
      />
    </Box>
  );
}
