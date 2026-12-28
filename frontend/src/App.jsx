import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import { useEffect, useState } from 'react';
import AuthDialog from './components/AuthDialog.jsx';
import BottomBar from './components/BottomBar.jsx';
import Feed from './components/Feed.jsx';
import TopBar from './components/TopBar.jsx';
import { loadSession, saveSession, SESSION_EXPIRED } from './lib/api.js';

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [authMode, setAuthMode] = useState(null);
  const [notice, setNotice] = useState('');
  const username = session?.username;

  const changeSession = (next) => {
    saveSession(next);
    setSession(next);
    setAuthMode(null);
  };
  const logOut = () => changeSession(null);
  const startPost = () => {
    if (username) {
      document.getElementById('composer-text').focus();
    } else {
      setAuthMode('login');
    }
  };

  useEffect(() => {
    const dropSession = () => {
      saveSession(null);
      setSession(null);
    };
    window.addEventListener(SESSION_EXPIRED, dropSession);
    return () => window.removeEventListener(SESSION_EXPIRED, dropSession);
  }, []);

  return (
    <Box sx={{ minHeight: '100dvh', pb: { xs: 12, md: 6 } }}>
      <TopBar username={username} onAuth={setAuthMode} onNewPost={startPost} onLogOut={logOut} />
      {/* Remounting on login or logout refetches the feed with the right "liked" flags. */}
      <Feed key={username} username={username} onAuth={setAuthMode} onError={setNotice} />
      <BottomBar username={username} onAuth={setAuthMode} onNewPost={startPost} onLogOut={logOut} />
      {authMode && (
        <AuthDialog
          mode={authMode}
          onModeChange={setAuthMode}
          onSuccess={changeSession}
          onClose={() => setAuthMode(null)}
        />
      )}
      <Snackbar
        open={notice !== ''}
        message={notice}
        autoHideDuration={5000}
        onClose={() => setNotice('')}
        sx={{ bottom: { xs: 104, md: 24 } }}
      />
    </Box>
  );
}
