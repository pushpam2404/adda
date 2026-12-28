import SendRounded from '@mui/icons-material/SendRounded';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { personColor } from '../lib/personColor.js';
import { timeAgo } from '../lib/timeAgo.js';

const outline = {
  border: '1px solid',
  borderColor: 'color-mix(in srgb, currentColor 45%, transparent)',
};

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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2, maxWidth: 640 }}>
      {comments?.map((comment) => (
        <Box
          key={comment._id}
          sx={{
            ...personColor(comment.username),
            ...outline,
            alignSelf: 'start',
            px: 2,
            py: 1.25,
            borderRadius: 1,
          }}
        >
          <Typography sx={{ fontWeight: 700 }}>
            {comment.username}{' '}
            <Typography component="span">{timeAgo(comment.createdAt)}</Typography>
          </Typography>
          <Typography sx={{ fontSize: 18, overflowWrap: 'anywhere' }}>{comment.text}</Typography>
        </Box>
      ))}
      {username ? (
        <Box
          component="form"
          onSubmit={send}
          sx={{
            ...outline,
            display: 'flex',
            borderRadius: 1,
            pl: 2,
            pr: 0.5,
            py: 0.5,
            '&:focus-within': { borderColor: 'currentColor' },
          }}
        >
          <InputBase
            fullWidth
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a comment"
            slotProps={{ input: { 'aria-label': 'Comment', maxLength: 500 } }}
            sx={{ color: 'inherit', fontSize: 18, '& input::placeholder': { opacity: 0.75 } }}
          />
          <IconButton
            type="submit"
            color="inherit"
            aria-label="Send comment"
            disabled={!comments || !text.trim()}
            sx={{ '&.Mui-disabled': { color: 'inherit', opacity: 0.5 } }}
          >
            <SendRounded />
          </IconButton>
        </Box>
      ) : (
        <Button
          color="inherit"
          variant="outlined"
          onClick={() => onAuth('login')}
          sx={{ alignSelf: 'start' }}
        >
          Log in to comment
        </Button>
      )}
    </Box>
  );
}
