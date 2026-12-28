import { createTheme } from '@mui/material/styles';

// The top bar and every band share this, so their edges line up.
export const pageWidth = {
  width: { xs: 'calc(100% - 36px)', md: 'calc(100% - 80px)' },
  maxWidth: 1120,
  mx: 'auto',
};

export default createTheme({
  palette: {
    primary: { main: '#141414' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: '#141414', secondary: '#595959' },
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: "'Anek Latin Variable', sans-serif",
    fontSize: 15,
    button: { textTransform: 'none', fontWeight: 600, fontSize: 17 },
  },
  components: {
    MuiButtonBase: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 2 },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 16 } },
    },
  },
});
