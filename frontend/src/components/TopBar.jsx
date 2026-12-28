import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import UserAvatar from './UserAvatar.jsx';

export default function TopBar({ username, onAuth, onLogOut }) {
  return (
    <Box
      component="header"
      sx={{
        bgcolor: 'primary.main',
        color: 'common.white',
        height: 176,
        mb: '-96px',
        // The page rises into the blue as a dome, as in TaskPlanet's own artwork.
        backgroundImage: 'radial-gradient(70% 72px at 50% 100%, #eaeffb 99%, transparent)',
      }}
    >
      <Container
        maxWidth="sm"
        sx={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Typography component="h1" sx={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
          Adda
        </Typography>
        {username ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <UserAvatar username={username} size={32} />
            <Typography sx={{ fontWeight: 600 }}>{username}</Typography>
            <Button
              color="inherit"
              onClick={onLogOut}
              sx={{ ml: 1, display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Log out
            </Button>
          </Box>
        ) : (
          <Button color="inherit" onClick={() => onAuth('login')}>
            Log in
          </Button>
        )}
      </Container>
    </Box>
  );
}
