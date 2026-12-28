import CloseRounded from '@mui/icons-material/CloseRounded';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Paper from '@mui/material/Paper';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { shrinkImage } from '../lib/shrinkImage.js';
import UserAvatar from './UserAvatar.jsx';

export default function Composer({ username, onPosted, onError }) {
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState(null);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => () => URL.revokeObjectURL(photo?.preview), [photo]);

  const pickPhoto = async (event) => {
    const [file] = event.target.files;
    // Clearing the input lets the same file be picked again after removing it.
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const blob = await shrinkImage(file);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
    } catch {
      onError("That file couldn't be opened as a photo");
    }
  };

  const publish = async (event) => {
    event.preventDefault();
    const form = new FormData();
    form.append('text', text);
    if (photo) {
      form.append('image', photo.blob);
    }

    setIsPosting(true);
    try {
      onPosted(await api('/posts', { method: 'POST', form }));
      setText('');
      setPhoto(null);
    } catch (error) {
      onError(error.message);
    }
    setIsPosting(false);
  };

  return (
    <Paper component="form" onSubmit={publish} sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        <UserAvatar username={username} />
        <InputBase
          id="composer-text"
          multiline
          fullWidth
          minRows={2}
          maxRows={10}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="What's going on?"
          slotProps={{ input: { 'aria-label': 'Post text', maxLength: 1000 } }}
          sx={{ pt: 1, fontSize: 17, lineHeight: 1.5 }}
        />
      </Box>
      {photo && (
        <Box sx={{ position: 'relative', mt: 1.5 }}>
          <Box
            component="img"
            src={photo.preview}
            alt="Photo to post"
            sx={{
              display: 'block',
              width: 1,
              maxHeight: 320,
              objectFit: 'contain',
              borderRadius: 1,
              bgcolor: 'background.default',
            }}
          />
          <IconButton
            aria-label="Remove photo"
            onClick={() => setPhoto(null)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'background.default' },
            }}
          >
            <CloseRounded />
          </IconButton>
        </Box>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5 }}>
        <Button component="label" startIcon={<ImageOutlined />}>
          Photo
          <input type="file" accept="image/*" onChange={pickPhoto} hidden />
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={!text.trim() && !photo}
          loading={isPosting}
        >
          Post
        </Button>
      </Box>
    </Paper>
  );
}
