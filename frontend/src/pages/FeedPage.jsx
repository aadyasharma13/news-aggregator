import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import CategoryTabs from '../components/CategoryTabs';
import ArticleCard from '../components/ArticleCard';
import { SkeletonGrid } from '../components/Loader';

const CATEGORIES = ['all', 'general', 'technology', 'business', 'sports'];

export default function FeedPage() {
  const { user } = useAuth();
  const allCats = user ? ['my feed', ...CATEGORIES] : CATEGORIES;
  const [active, setActive] = useState(allCats[0]);
  const [articles, setArticles] = useState([]);
  const [bookmarks, setBookmarks] = useState(new Set());
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    setPage(1);
    setArticles([]);
    setHasMore(true);
  }, [active]);

  useEffect(() => {
    if (page === 1) setLoading(true);
    else setLoadingMore(true);

    const params = { page, limit: 12 };
    let url = '/api/articles';
    if (active === 'my feed') url = '/api/articles/feed/personalized';
    else if (active !== 'all') params.category = active;

    client.get(url, { params })
      .then(({ data }) => {
        const list = data.items || [];
        setArticles((prev) => page === 1 ? list : [...prev, ...list]);
        setHasMore(page < (data.pages || 1));
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
        setLoadingMore(false);
      });
  }, [active, page]);

  useEffect(() => {
    if (!user) return;
    client.get('/api/bookmarks')
      .then(({ data }) => {
        const ids = (data.bookmarks || data).map((b) => b.articleId || b._id);
        setBookmarks(new Set(ids));
      })
      .catch(() => {});
  }, [user]);

  const toggleBookmark = async (article) => {
    if (!user) return;
    const id = article._id || article.id;
    if (bookmarks.has(id)) {
      await client.delete(`/api/bookmarks/${id}`);
      setBookmarks((prev) => { const s = new Set(prev); s.delete(id); return s; });
    } else {
      await client.post(`/api/bookmarks/${id}`);
      setBookmarks((prev) => new Set(prev).add(id));
    }
  };

  const label = active === 'all' ? 'All Stories' : active === 'my feed' ? 'My Feed' : `${active.charAt(0).toUpperCase()}${active.slice(1)}`;

  return (
    <div>
      <div className="feed-header">
        <div>
          <h1 className="page-title">{label}</h1>
          {articles.length > 0 && !loading && (
            <p className="feed-meta">{articles.length} article{articles.length !== 1 ? 's' : ''}</p>
          )}
        </div>
      </div>

      <CategoryTabs categories={allCats} active={active} onChange={setActive} />

      {loading ? (
        <SkeletonGrid count={6} />
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/>
              <path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>
            </svg>
          </div>
          <h3>No articles yet</h3>
          <p>Check back soon — new stories are fetched every 30 minutes.</p>
        </div>
      ) : (
        <>
          <div className="articles-grid">
            {articles.map((a) => (
              <ArticleCard
                key={a._id || a.id}
                article={a}
                isBookmarked={bookmarks.has(a._id || a.id)}
                onToggleBookmark={() => toggleBookmark(a)}
              />
            ))}
          </div>
          {hasMore && (
            <div className="load-more-wrap">
              <button
                className="btn-load-more"
                onClick={() => setPage((p) => p + 1)}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
