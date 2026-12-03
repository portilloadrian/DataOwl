import { saveSearch } from "../lib/history.js";

export function PersistentSiteNav({ onNavigate }) {
  function submit(event) {
    const query = event.currentTarget.value.trim();
    if (event.key !== "Enter" || !query) return;
    saveSearch(query);
    onNavigate(`/search?q=${encodeURIComponent(query)}`);
  }
  return (
    <nav className="persistent-site-nav" aria-label="Site navigation">
      <a
        className="tooltip"
        href="/discover"
        onClick={(event) => {
          event.preventDefault();
          onNavigate("/discover");
        }}
      >
        Discover
        <span className="tooltip-text">Discover Stories</span>
      </a>
      <label className="persistent-search">
        <svg
          className="search-icon"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          placeholder="Search datasets, people, or posts..."
          aria-label="Search"
          onKeyDown={submit}
        />
      </label>
    </nav>
  );
}
