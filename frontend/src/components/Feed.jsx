import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';
import { useFeed } from '../hooks/useFeed.js';
import Composer from './Composer.jsx';
import FeedLoading from './FeedLoading.jsx';
import PostCard from './PostCard.jsx';

export default function Feed({ username, onAuth, onError }) {
  const { posts, status, hasMore, loadMore, addPost, updatePost } = useFeed();
  const endOfList = useRef(null);

  useEffect(() => {
    if (status !== 'ready' || !hasMore) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), {
      rootMargin: '600px',
    });
    observer.observe(endOfList.current);
    return () => observer.disconnect();
  }, [status, hasMore, loadMore]);

  return (
    <Container
      component="main"
      maxWidth="sm"
      sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      {username ? (
        <Composer username={username} onPosted={addPost} onError={onError} />
      ) : (
        <Paper
          sx={{
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Typography>Have a look around. Sign up to post, like and comment.</Typography>
          <Button variant="contained" onClick={() => onAuth('signup')} sx={{ flexShrink: 0 }}>
            Sign up
          </Button>
        </Paper>
      )}

      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          username={username}
          onChange={updatePost}
          onAuth={onAuth}
          onError={onError}
        />
      ))}

      {status === 'loading' && <FeedLoading />}
      {status === 'error' && (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography sx={{ mb: 1 }}>The feed didn&apos;t load</Typography>
          <Button onClick={loadMore}>Try again</Button>
        </Paper>
      )}
      {status === 'ready' && posts.length === 0 && (
        <Typography sx={{ color: 'text.secondary', py: 6, textAlign: 'center' }}>
          Nobody has posted yet. Yours could be the first
        </Typography>
      )}
      <Box ref={endOfList} />
    </Container>
  );
}
