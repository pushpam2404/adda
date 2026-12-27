const BASE = `${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api`;
const SESSION_KEY = 'adda.session';

export const loadSession = () => JSON.parse(localStorage.getItem(SESSION_KEY));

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
  const token = loadSession()?.token;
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
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message);
  }
  return data;
}
