export default function CategoryTabs({ categories, active, onChange }) {
  return (
    <div className="category-tabs" role="tablist">
      {categories.map((cat) => (
        <button
          key={cat}
          role="tab"
          aria-selected={active === cat}
          className={`tab ${active === cat ? 'active' : ''}`}
          onClick={() => onChange(cat)}
        >
          {cat === 'my feed' ? 'My Feed' : cat.charAt(0).toUpperCase() + cat.slice(1)}
        </button>
      ))}
    </div>
  );
}
