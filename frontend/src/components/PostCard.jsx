import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useOptimistic, useState, useTransition } from 'react';
import { api, imageUrl } from '../lib/api.js';
import { personColor } from '../lib/personColor.js';
import Band from './Band.jsx';
import Byline from './Byline.jsx';
import Comments from './Comments.jsx';

// Short posts are set like a poster, longer ones at a size that's comfortable to read.
const LONG_TEXT = 140;
const shortText = {
  fontSize: { xs: 29, md: 42 },
  fontWeight: 600,
  letterSpacing: '-0.015em',
  lineHeight: 1.12,
  maxWidth: '21em',
};
const longText = { fontSize: { xs: 20, md: 25 }, lineHeight: 1.4, maxWidth: '34em' };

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
    <Band
      component="article"
      aside={<Byline username={post.username} time={post.createdAt} />}
      sx={personColor(post.username)}
    >
      {post.text && (
        <Typography
          sx={{
            ...(post.text.length > LONG_TEXT ? longText : shortText),
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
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
            mt: post.text ? 2 : 0.5,
            minHeight: 160,
            maxWidth: 1,
            maxHeight: 560,
            borderRadius: 1,
          }}
        />
      )}

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          mt: 2,
          ml: '-12px',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <Button
          color="inherit"
          startIcon={shown.liked ? <FavoriteRounded /> : <FavoriteBorderRounded />}
          aria-pressed={shown.liked}
          aria-label={`Like, ${shown.likeCount} so far`}
          onClick={toggleLike}
          sx={{ px: 1.5 }}
        >
          Like {shown.likeCount}
        </Button>
        <Button
          color="inherit"
          startIcon={<ChatBubbleOutlineRounded />}
          aria-expanded={isOpen}
          aria-label={`Comments, ${post.commentCount} so far`}
          onClick={() => setIsOpen(!isOpen)}
          sx={{ px: 1.5 }}
        >
          Comment {post.commentCount}
        </Button>
        {shown.likeCount > 0 && (
          <Typography sx={{ ml: 1.5, fontSize: 16 }}>{likedByText(shown)}</Typography>
        )}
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
    </Band>
  );
}
