import { useState, useEffect } from 'react';
import client from '../api/client';
import ArticleCard from '../components/ArticleCard';
import { SkeletonGrid } from '../components/Loader';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/bookmarks')
      .then(({ data }) => setBookmarks(data.bookmarks || data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const remove = async (article) => {
    const id = article._id || article.id;
    await client.delete(`/api/bookmarks/${id}`);
    setBookmarks((prev) => prev.filter((b) => (b._id || b.id) !== id));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Bookmarks
          {!loading && (
            <span className="bookmarks-count">{bookmarks.length}</span>
          )}
        </h1>
        <p className="page-subtitle">Articles you saved for later</p>
      </div>

      {loading ? (
        <SkeletonGrid count={4} />
      ) : bookmarks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h3>No bookmarks yet</h3>
          <p>Bookmark articles from the feed to save them here.</p>
        </div>
      ) : (
        <div className="articles-grid">
          {bookmarks.map((a) => (
            <ArticleCard
              key={a._id || a.id}
              article={a}
              isBookmarked
              onToggleBookmark={() => remove(a)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
