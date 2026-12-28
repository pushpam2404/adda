import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useOptimistic, useState, useTransition } from 'react';
import { api, imageUrl } from '../lib/api.js';
import { timeAgo } from '../lib/timeAgo.js';
import Comments from './Comments.jsx';
import UserAvatar from './UserAvatar.jsx';

function likedByText({ likedBy, likeCount }) {
  const names = likedBy.slice(-2).toReversed();
  const others = likeCount - names.length;
  if (others > 0) {
    return `Liked by ${names.join(', ')} and ${others} more`;
  }
  return `Liked by ${names.join(' and ')}`;
}

export default function PostCard({ post, username, onChange, onAuth, onError }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, startSaving] = useTransition();
  // Shows the new like straight away and falls back to `post` if the request fails.
  const [shown, showLike] = useOptimistic(post);

  const toggleLike = () => {
    if (!username) {
      onAuth('login');
      return;
    }
    if (isSaving) {
      return;
    }
    startSaving(async () => {
      const others = post.likedBy.filter((name) => name !== username);
      showLike({
        ...post,
        liked: !post.liked,
        likeCount: post.likeCount + (post.liked ? -1 : 1),
        likedBy: post.liked ? others : [...others, username],
      });
      try {
        const { liked, likeCount, likedBy } = await api(`/posts/${post._id}/like`, {
          method: post.liked ? 'DELETE' : 'PUT',
        });
        onChange(post._id, () => ({ liked, likeCount, likedBy }));
      } catch (error) {
        onError(error.message);
      }
    });
  };

  return (
    <Paper component="article" sx={{ overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, pb: 1.5 }}>
        <UserAvatar username={post.username} />
        <Box>
          <Typography component="h2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
            {post.username}
          </Typography>
          <Typography
            component="time"
            dateTime={post.createdAt}
            sx={{ color: 'text.secondary', fontSize: 14 }}
          >
            {timeAgo(post.createdAt)}
          </Typography>
        </Box>
      </Box>

      {post.text && (
        <Typography sx={{ px: 2, pb: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {post.text}
        </Typography>
      )}
      {post.hasImage && (
        <Box
          component="img"
          src={imageUrl(post._id)}
          alt={`Posted by ${post.username}`}
          loading="lazy"
          sx={{
            display: 'block',
            width: 1,
            aspectRatio: '4 / 3',
            objectFit: 'contain',
            bgcolor: '#f4f6fd',
          }}
        />
      )}

      {shown.likeCount > 0 && (
        <Typography sx={{ color: 'text.secondary', px: 2, pt: 1.5, fontSize: 14 }}>
          {likedByText(shown)}
        </Typography>
      )}
      <Box sx={{ display: 'flex', gap: 1, p: 1, fontVariantNumeric: 'tabular-nums' }}>
        <Button
          color={shown.liked ? 'secondary' : 'inherit'}
          startIcon={shown.liked ? <FavoriteRounded /> : <FavoriteBorderRounded />}
          aria-pressed={shown.liked}
          aria-label={`Like, ${shown.likeCount} so far`}
          onClick={toggleLike}
        >
          {shown.likeCount}
        </Button>
        <Button
          color="inherit"
          startIcon={<ChatBubbleOutlineRounded />}
          aria-expanded={isOpen}
          aria-label={`Comments, ${post.commentCount} so far`}
          onClick={() => setIsOpen(!isOpen)}
        >
          {post.commentCount}
        </Button>
      </Box>

      {isOpen && (
        <Comments
          postId={post._id}
          username={username}
          onCount={(step) =>
            onChange(post._id, ({ commentCount }) => ({ commentCount: commentCount + step }))
          }
          onAuth={onAuth}
          onError={onError}
        />
      )}
    </Paper>
  );
}
