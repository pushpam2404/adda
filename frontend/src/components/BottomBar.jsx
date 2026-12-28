import AddRounded from '@mui/icons-material/AddRounded';
import HomeRounded from '@mui/icons-material/HomeRounded';
import LoginRounded from '@mui/icons-material/LoginRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import ButtonBase from '@mui/material/ButtonBase';
import Fab from '@mui/material/Fab';
import Paper from '@mui/material/Paper';

const tabStyle = {
  flexDirection: 'column',
  flex: 1,
  typography: 'button',
  fontSize: 12,
  fontWeight: 600,
};

export default function BottomBar({ username, onAuth, onLogOut }) {
  const startPost = () => {
    if (username) {
      document.getElementById('composer-text').focus();
    } else {
      onAuth('login');
    }
  };

  return (
    <Paper
      component="nav"
      square
      sx={{
        display: { xs: 'flex', sm: 'none' },
        position: 'fixed',
        inset: 'auto 0 0',
        zIndex: 'appBar',
        minHeight: 64,
        pb: 'env(safe-area-inset-bottom)',
        bgcolor: 'primary.main',
        color: 'common.white',
      }}
    >
      <ButtonBase sx={tabStyle} onClick={() => window.scrollTo({ top: 0 })}>
        <HomeRounded />
        Feed
      </ButtonBase>
      <Fab
        aria-label="New post"
        color="secondary"
        onClick={startPost}
        sx={{
          mt: '-24px',
          border: '4px solid',
          borderColor: 'background.default',
          boxShadow: 0,
          width: 64,
          height: 64,
        }}
      >
        <AddRounded />
      </Fab>
      <ButtonBase sx={tabStyle} onClick={username ? onLogOut : () => onAuth('login')}>
        {username ? <LogoutRounded /> : <LoginRounded />}
        {username ? 'Log out' : 'Log in'}
      </ButtonBase>
    </Paper>
  );
}
