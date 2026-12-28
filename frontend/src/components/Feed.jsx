import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useEffect, useRef } from 'react';
import { useFeed } from '../hooks/useFeed.js';
import Band from './Band.jsx';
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
    <main>
      {username ? (
        <Composer username={username} onPosted={addPost} onError={onError} />
      ) : (
        <Band sx={{ color: 'text.primary' }}>
          <Typography component="h2" sx={{ fontSize: { xs: 24, md: 32 }, lineHeight: 1.2 }}>
            Pull up a chair. Everyone here talks in colour. Sign up and see which one is yours
          </Typography>
        </Band>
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
        <Band>
          <Typography sx={{ mb: 2, fontSize: 24 }}>The feed didn&apos;t load</Typography>
          <Button variant="contained" onClick={loadMore}>
            Try again
          </Button>
        </Band>
      )}
      {status === 'ready' && posts.length === 0 && (
        <Band>
          <Typography sx={{ fontSize: 24 }}>
            Nobody has posted yet. Yours could be the first
          </Typography>
        </Band>
      )}
      <Box ref={endOfList} />
    </main>
  );
}
