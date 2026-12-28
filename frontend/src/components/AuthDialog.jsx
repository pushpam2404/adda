import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useActionState } from 'react';
import { api } from '../lib/api.js';
import { STRIPES } from '../lib/personColor.js';

const COPY = {
  login: {
    title: 'Log in to Adda',
    button: 'Log in',
    switchText: 'New here?',
    switchTo: 'signup',
    switchLabel: 'Create an account',
  },
  signup: {
    title: 'Create your account',
    button: 'Sign up',
    switchText: 'Already have an account?',
    switchTo: 'login',
    switchLabel: 'Log in',
  },
};

export default function AuthDialog({ mode, onModeChange, onSuccess, onClose }) {
  const copy = COPY[mode];
  const isSignup = mode === 'signup';

  const [failed, submit, isPending] = useActionState(async (_previous, formData) => {
    const values = Object.fromEntries(formData);
    try {
      onSuccess(await api(`/auth/${mode}`, { method: 'POST', json: values }));
      return null;
    } catch (error) {
      return { mode, values, message: error.message };
    }
  }, null);
  const message = failed?.mode === mode && failed.message;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="auth-title">
      <Box aria-hidden sx={{ display: 'flex', height: 24 }}>
        {STRIPES.map((color) => (
          <Box key={color} sx={{ flex: 1, bgcolor: color }} />
        ))}
      </Box>
      <Box
        component="form"
        action={submit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 3 }}
      >
        <Typography
          id="auth-title"
          component="h2"
          sx={{ fontSize: 32, fontWeight: 700, lineHeight: 1.1 }}
        >
          {copy.title}
        </Typography>
        {message && <Alert severity="error">{message}</Alert>}
        {isSignup && (
          <TextField
            name="username"
            label="Username"
            autoComplete="username"
            autoFocus
            required
            defaultValue={failed?.values.username}
            helperText="3-20 letters, numbers or underscores"
            slotProps={{ htmlInput: { pattern: '[A-Za-z0-9_]{3,20}', autoCapitalize: 'none' } }}
          />
        )}
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus={!isSignup}
          required
          defaultValue={failed?.values.email}
        />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          required
          helperText={isSignup && 'At least 8 characters'}
          slotProps={{ htmlInput: { minLength: isSignup ? 8 : undefined } }}
        />
        <Button type="submit" variant="contained" size="large" loading={isPending}>
          {copy.button}
        </Button>
        <Typography sx={{ color: 'text.secondary' }}>
          {copy.switchText}{' '}
          <Link
            component="button"
            type="button"
            variant="body1"
            sx={{ verticalAlign: 'baseline' }}
            onClick={() => onModeChange(copy.switchTo)}
          >
            {copy.switchLabel}
          </Link>
        </Typography>
      </Box>
    </Dialog>
  );
}
