import SendRounded from '@mui/icons-material/SendRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { timeAgo } from '../lib/timeAgo.js';
import UserAvatar from './UserAvatar.jsx';

export default function Comments({ postId, username, onCount, onAuth, onError }) {
  const [comments, setComments] = useState(null);
  const [text, setText] = useState('');

  useEffect(() => {
    api(`/posts/${postId}/comments`)
      .then(setComments)
      .catch((error) => onError(error.message));
  }, [postId, onError]);

  const send = async (event) => {
    event.preventDefault();
    const draft = { _id: crypto.randomUUID(), username, text: text.trim(), createdAt: new Date() };
    setComments((current) => [...current, draft]);
    onCount(1);
    setText('');

    try {
      await api(`/posts/${postId}/comments`, { method: 'POST', json: { text: draft.text } });
    } catch (error) {
      setComments((current) => current.filter((comment) => comment !== draft));
      onCount(-1);
      setText(draft.text);
      onError(error.message);
    }
  };

  return (
    <Box sx={{ borderTop: 1, borderColor: 'divider', p: 2 }}>
      {comments?.map((comment) => (
        <Box key={comment._id} sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
          <UserAvatar username={comment.username} size={32} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
              {comment.username}{' '}
              <Typography component="span" sx={{ color: 'text.secondary', fontSize: 14 }}>
                {timeAgo(comment.createdAt)}
              </Typography>
            </Typography>
            <Typography sx={{ overflowWrap: 'anywhere' }}>{comment.text}</Typography>
          </Box>
        </Box>
      ))}
      {username ? (
        <Box
          component="form"
          onSubmit={send}
          sx={{
            display: 'flex',
            bgcolor: 'background.default',
            borderRadius: 1,
            pl: 2,
            pr: 0.5,
            py: 0.5,
          }}
        >
          <InputBase
            fullWidth
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a comment"
            slotProps={{ input: { 'aria-label': 'Comment', maxLength: 500 } }}
          />
          <IconButton
            type="submit"
            color="primary"
            aria-label="Send comment"
            disabled={!comments || !text.trim()}
          >
            <SendRounded />
          </IconButton>
        </Box>
      ) : (
        <Button onClick={() => onAuth('login')}>Log in to comment</Button>
      )}
    </Box>
  );
}
