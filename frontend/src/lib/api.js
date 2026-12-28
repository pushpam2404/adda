const BASE = `${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api`;
const SESSION_KEY = 'adda.session';
export const SESSION_EXPIRED = 'adda:session-expired';

const storedSession = () => JSON.parse(localStorage.getItem(SESSION_KEY));

function isExpired(token) {
  const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
  return JSON.parse(atob(payload)).exp * 1000 <= Date.now();
}

export function loadSession() {
  const session = storedSession();
  if (session && isExpired(session.token)) {
    saveSession(null);
    return null;
  }
  return session;
}

export function saveSession(session) {
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export const imageUrl = (postId) => `${BASE}/posts/${postId}/image`;

export async function api(path, { method = 'GET', json, form } = {}) {
  const headers = {};
  const token = storedSession()?.token;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (json) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: json ? JSON.stringify(json) : form,
  }).catch(() => {
    throw new Error("Can't reach the server. Check your connection and try again");
  });
  // Only a request that carried a token can have an expired login; a wrong password is also a 401.
  if (res.status === 401 && token) {
    window.dispatchEvent(new Event(SESSION_EXPIRED));
    throw new Error('Your login expired. Log in again');
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message);
  }
  return data;
}
