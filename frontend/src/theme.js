import { createTheme } from '@mui/material/styles';

export default createTheme({
  palette: {
    primary: { main: '#2447d8' },
    secondary: { main: '#cf3f12' },
    background: { default: '#eaeffb', paper: '#ffffff' },
    text: { primary: '#17213f', secondary: '#56607e' },
    divider: '#dfe5f5',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "'Figtree Variable', sans-serif",
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { defaultProps: { elevation: 0 } },
  },
});
