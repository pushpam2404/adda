import Typography from '@mui/material/Typography';
import { timeAgo } from '../lib/timeAgo.js';

export default function Byline({ username, time }) {
  return (
    <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700, overflowWrap: 'anywhere' }}>
      {username}
      {time && (
        <Typography
          component="time"
          dateTime={time}
          sx={{ display: { md: 'block' }, ml: { xs: 1, md: 0 }, fontSize: 18 }}
        >
          {timeAgo(time)}
        </Typography>
      )}
    </Typography>
  );
}
