// Search history and recently viewed stories, kept in this browser (localStorage).
export const recentSearchesKey = "dataowls-recent-searches";
export const recentlyViewedKey = "dataowls-recently-viewed";
// Set by "Clear all"; a new search has to remove it or the history stays hidden.
export const clearedKey = "dataowls-recent-cleared";

// Returns an empty list if nothing is saved or the stored data is invalid.
export function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveSearch(query) {
  const next = [query, ...readList(recentSearchesKey).filter((item) => item !== query)].slice(0, 5);
  localStorage.setItem(recentSearchesKey, JSON.stringify(next));
  localStorage.removeItem(clearedKey);
}

// Newest first, one row per title. A click without an id keeps the id already saved.
export function recordViewed(entry) {
  const list = readList(recentlyViewedKey);
  const old = list.find((item) => item.title === entry.title);
  const next = [{ ...old, ...entry }, ...list.filter((item) => item.title !== entry.title)].slice(0, 5);
  localStorage.setItem(recentlyViewedKey, JSON.stringify(next));
}
