import { createTheme } from '@mui/material/styles';

// buildTheme(mode): one MUI theme for light and dark; all styling goes through sx and this theme.
export const buildTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: mode === 'dark' ? '#8b9cff' : '#4353d6' },
      secondary: { main: mode === 'dark' ? '#5ee0b5' : '#13866a' },
      background: mode === 'dark' ? { default: '#0f1117', paper: '#181b24' } : { default: '#f5f6fa', paper: '#ffffff' },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: '"Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiPaper: { defaultProps: { variant: 'outlined' } },
      MuiAppBar: { defaultProps: { elevation: 0 } },
    },
  });
