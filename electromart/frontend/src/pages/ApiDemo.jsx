// PRACTICAL 7: fetch data from a free PUBLIC API (JSONPlaceholder) with useEffect + fetch()
// This page is a DEMO. The real products come from our own Express + MongoDB backend.
import { useEffect, useState } from 'react';

export default function ApiDemo() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadArticles = async () => {
      try {
        const res = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=24');
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        const data = await res.json();
        setArticles(data);
      } catch (err) {
        setError('Could not load articles: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    loadArticles();
  }, []);

  const filtered = articles.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="container page">
      <h1>Latest articles</h1>
      <p className="alert alert-info">
        Demo content from the free JSONPlaceholder API (placeholder text, not real electrical advice).
        It is used only to practise API integration.
      </p>

      <div className="filters">
        <input type="search" placeholder="Search article titles" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search articles" />
      </div>

      {loading && <p className="loader">Loading...</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {!loading && !error && filtered.length === 0 && <p className="empty">No articles match “{search}”.</p>}

      <div className="article-grid">
        {filtered.map((a) => (
          <article className="article-card" key={a.id}>
            <span className="muted small">Article #{a.id} · Author {a.userId}</span>
            <h3>{a.title}</h3>
            <p>{a.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
