import AddRounded from '@mui/icons-material/AddRounded';
import HomeRounded from '@mui/icons-material/HomeRounded';
import LoginRounded from '@mui/icons-material/LoginRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { personColor } from '../lib/personColor.js';

const tabStyle = {
  flexDirection: 'column',
  flex: 1,
  gap: 0.25,
  fontFamily: 'inherit',
  fontSize: 13,
  fontWeight: 600,
};

export default function BottomBar({ username, onAuth, onNewPost, onLogOut }) {
  const postColor = username
    ? personColor(username)
    : { bgcolor: 'primary.main', color: 'common.white' };

  return (
    <Box
      component="nav"
      sx={{
        display: { xs: 'flex', md: 'none' },
        position: 'fixed',
        inset: 'auto 0 0',
        zIndex: 'appBar',
        minHeight: 64,
        pb: 'env(safe-area-inset-bottom)',
        bgcolor: 'background.default',
        borderTop: '1px solid #dcdcdc',
      }}
    >
      <ButtonBase sx={tabStyle} onClick={() => window.scrollTo({ top: 0 })}>
        <HomeRounded />
        Feed
      </ButtonBase>
      <ButtonBase sx={{ ...tabStyle, ...postColor }} onClick={onNewPost}>
        <AddRounded />
        New post
      </ButtonBase>
      <ButtonBase sx={tabStyle} onClick={username ? onLogOut : () => onAuth('login')}>
        {username ? <LogoutRounded /> : <LoginRounded />}
        {username ? 'Log out' : 'Log in'}
      </ButtonBase>
    </Box>
  );
}
