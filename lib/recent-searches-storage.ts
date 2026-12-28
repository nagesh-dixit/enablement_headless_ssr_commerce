// The RecentQueriesList controller forgets its queries on every page load, so the browser keeps a copy.
const STORAGE_KEY = "barca.recentSearches";

export const MAX_RECENT_SEARCHES = 5;

export function loadRecentSearches(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored)
      ? stored.filter((query): query is string => typeof query === "string").slice(0, MAX_RECENT_SEARCHES)
      : [];
  } catch {
    return []; // Storage is blocked or holds something unexpected.
  }
}

function save(queries: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queries));
  } catch {
    // Private mode or full storage: recent searches are a convenience, so carry on without them.
  }
}

/** Puts the query first and drops an older copy of it. Headless lowercases queries, so do the same here. */
export function rememberSearch(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return;
  const others = loadRecentSearches().filter((previous) => previous !== normalized);
  save([normalized, ...others].slice(0, MAX_RECENT_SEARCHES));
}

export function forgetSearches() {
  save([]);
}
