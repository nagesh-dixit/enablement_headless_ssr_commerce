// Recent searches kept in localStorage so they survive reloads. Browser only.
const STORAGE_KEY = "recent-searches";
export const MAX_RECENT_SEARCHES = 5;

export function loadRecentSearches(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((query): query is string => typeof query === "string" && query.trim() !== "")
      : [];
  } catch {
    return [];
  }
}

// Returns the new list, newest first and without duplicates.
export function saveRecentSearch(query: string): string[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return loadRecentSearches();

  const queries = [clean, ...loadRecentSearches().filter((saved) => saved !== clean)].slice(0, MAX_RECENT_SEARCHES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queries));
  } catch {
    // Storage can be blocked; the in-memory list still works.
  }
  return queries;
}

export function clearRecentSearches(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is blocked.
  }
}
