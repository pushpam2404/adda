import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { personColor } from '../lib/personColor.js';
import { pageWidth } from '../theme.js';

// Phones have these actions in the bottom bar.
const laptopOnly = { display: { xs: 'none', md: 'inline-flex' } };

export default function TopBar({ username, onAuth, onNewPost, onLogOut }) {
  return (
    <Box
      component="header"
      sx={{ position: 'sticky', top: 0, zIndex: 'appBar', bgcolor: 'background.default' }}
    >
      <Box
        sx={{
          ...pageWidth,
          height: { xs: 64, md: 80 },
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Typography
          component="h1"
          sx={{
            mr: 'auto',
            fontSize: { xs: 36, md: 44 },
            fontWeight: 800,
            fontStretch: '125%',
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}
        >
          Adda
        </Typography>
        {username ? (
          <>
            <Button onClick={onLogOut} sx={laptopOnly}>
              Log out
            </Button>
            <Button variant="contained" onClick={onNewPost} sx={laptopOnly}>
              New post
            </Button>
            <Box
              sx={{
                ...personColor(username),
                px: 2,
                py: 1.25,
                borderRadius: 1,
                fontSize: 17,
                fontWeight: 700,
                lineHeight: '24px',
              }}
            >
              {username}
            </Box>
          </>
        ) : (
          <>
            <Button onClick={() => onAuth('login')} sx={laptopOnly}>
              Log in
            </Button>
            <Button variant="contained" onClick={() => onAuth('signup')}>
              Sign up
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}
