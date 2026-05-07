export function Spinner() {
  return (
    <div className="loader" aria-label="Loading">
      <div className="spinner" />
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton-img skeleton-line" style={{ height: 180 }} />
          <div className="skeleton-body">
            <div className="skeleton-line" style={{ height: 11, width: '38%', borderRadius: 99 }} />
            <div className="skeleton-line" style={{ height: 15, width: '92%', borderRadius: 6 }} />
            <div className="skeleton-line" style={{ height: 15, width: '68%', borderRadius: 6 }} />
            <div className="skeleton-line" style={{ height: 11, width: '28%', borderRadius: 99, marginTop: 2 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Loader() {
  return <Spinner />;
}
