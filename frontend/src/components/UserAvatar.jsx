import Avatar from '@mui/material/Avatar';

const COLORS = ['#cf3f12', '#0b7a5c', '#8a5a00', '#7a3fb0', '#0f6fa8', '#b3265e'];

export default function UserAvatar({ username, size = 40 }) {
  const hash = [...username].reduce((sum, letter) => sum + letter.codePointAt(0), 0);
  return (
    <Avatar
      aria-hidden
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        fontWeight: 600,
        color: 'common.white',
        bgcolor: COLORS[hash % COLORS.length],
      }}
    >
      {username[0].toUpperCase()}
    </Avatar>
  );
}
