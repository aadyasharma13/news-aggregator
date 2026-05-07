import { timeAgo } from '../utils/timeAgo';
import { buildTwitterShare, buildWhatsAppShare } from '../utils/shareLinks';

function BookmarkIcon({ filled }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ShareXIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.737l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
    </svg>
  );
}

export default function ArticleCard({ article, isBookmarked, onToggleBookmark }) {
  const { title, link, source, publishedAt, description, category, imageUrl } = article;
  const cat = (category || 'general').toLowerCase();

  return (
    <article className="article-card">
      <div className="article-card-img-wrap">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="article-card-img" loading="lazy" />
        ) : (
          <div className="article-card-img-placeholder">{source || 'News'}</div>
        )}
      </div>
      <div className="article-card-body">
        <div className="article-card-meta">
          <span className={`chip ${cat}`}>{cat}</span>
          <span className="article-time">{timeAgo(publishedAt)}</span>
        </div>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="article-card-title"
        >
          {title}
        </a>
        {source && <span className="article-source">{source}</span>}
        {description && (
          <p className="article-desc">{description}</p>
        )}
        <div className="card-actions">
          <button
            onClick={onToggleBookmark}
            className={`icon-btn ${isBookmarked ? 'bookmarked' : ''}`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
          >
            <BookmarkIcon filled={isBookmarked} />
          </button>
          <a
            href={buildTwitterShare(link, title)}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            aria-label="Share on X"
            title="Share on X"
          >
            <ShareXIcon />
          </a>
          <a
            href={buildWhatsAppShare(link, title)}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            aria-label="Share on WhatsApp"
            title="Share on WhatsApp"
          >
            <WhatsAppIcon />
          </a>
          <span className="card-actions-spacer" />
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="read-link"
          >
            Read
          </a>
        </div>
      </div>
    </article>
  );
}
