import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export function useFeed() {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [status, setStatus] = useState('loading');

  const loadPage = useCallback(async (before) => {
    try {
      const page = await api(before ? `/posts?before=${before}` : '/posts');
      setPosts((current) => (before ? [...current, ...page.posts] : page.posts));
      setCursor(page.nextCursor);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- state is only set after the fetch
    void loadPage();
  }, [loadPage]);

  const loadMore = useCallback(() => {
    setStatus('loading');
    void loadPage(cursor);
  }, [loadPage, cursor]);

  const addPost = (post) => setPosts((current) => [post, ...current]);

  const updatePost = (id, change) =>
    setPosts((current) =>
      current.map((post) => (post._id === id ? { ...post, ...change(post) } : post)),
    );

  return { posts, status, hasMore: cursor !== null, loadMore, addPost, updatePost };
}
