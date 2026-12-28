import CloseRounded from '@mui/icons-material/CloseRounded';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { personColor } from '../lib/personColor.js';
import { shrinkImage } from '../lib/shrinkImage.js';
import Band from './Band.jsx';
import Byline from './Byline.jsx';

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
    <Band
      component="form"
      onSubmit={publish}
      aside={<Byline username={username} />}
      sx={personColor(username)}
    >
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
        sx={{
          p: 0,
          color: 'inherit',
          fontSize: { xs: 29, md: 42 },
          fontWeight: 600,
          letterSpacing: '-0.015em',
          lineHeight: 1.12,
          '& textarea': { scrollMarginTop: '120px' },
          '& textarea::placeholder': { opacity: 0.75 },
        }}
      />
      {photo && (
        <Box sx={{ position: 'relative', width: 'fit-content', maxWidth: 1, mt: 2 }}>
          <Box
            component="img"
            src={photo.preview}
            alt="Photo to post"
            sx={{ display: 'block', maxWidth: 1, maxHeight: 320, borderRadius: 1 }}
          />
          <IconButton
            aria-label="Remove photo"
            onClick={() => setPhoto(null)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'common.white',
              color: 'primary.main',
              '&:hover': { bgcolor: '#e6e6e6' },
            }}
          >
            <CloseRounded />
          </IconButton>
        </Box>
      )}
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button
          type="submit"
          variant="contained"
          disabled={!text.trim() && !photo}
          loading={isPosting}
          sx={{
            bgcolor: 'common.white',
            color: 'primary.main',
            '&:hover': { bgcolor: '#e6e6e6' },
            '&.Mui-disabled': {
              bgcolor: 'color-mix(in srgb, currentColor 18%, transparent)',
              color: 'inherit',
            },
          }}
        >
          Post
        </Button>
        <Button component="label" color="inherit" startIcon={<ImageOutlined />}>
          Photo
          <input type="file" accept="image/*" onChange={pickPhoto} hidden />
        </Button>
      </Box>
    </Band>
  );
}
