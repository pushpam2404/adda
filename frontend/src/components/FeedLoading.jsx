import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import Band from './Band.jsx';

// Render's free tier sleeps when idle, so the first request can take about a minute.
const SLOW_AFTER_MS = 5000;

export default function FeedLoading() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Band
      role="status"
      aria-label="Loading posts"
      aside={<Skeleton width={120} height={28} />}
      sx={{ bgcolor: '#f1f1f1' }}
    >
      {isSlow && (
        <Typography sx={{ mb: 1, fontSize: 18 }}>
          The server was asleep. It can take a minute to wake up
        </Typography>
      )}
      <Skeleton width="90%" height={52} />
      <Skeleton width="60%" height={52} />
    </Band>
  );
}
