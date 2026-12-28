import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

// Render's free tier sleeps when idle, so the first request can take about a minute.
const SLOW_AFTER_MS = 5000;

export default function FeedLoading() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Paper role="status" aria-label="Loading posts" sx={{ p: 2 }}>
      {isSlow && (
        <Typography sx={{ color: 'text.secondary', mb: 1 }}>
          The server was asleep. It can take a minute to wake up
        </Typography>
      )}
      <Skeleton width="30%" />
      <Skeleton width="90%" />
      <Skeleton variant="rounded" height={160} sx={{ mt: 1 }} />
    </Paper>
  );
}
