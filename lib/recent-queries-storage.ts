// Recent searches are kept in localStorage. The Headless controller only holds them in memory, and the header search
// box (standalone engine) redirects to /search instead of running the search itself, so it never records a query.
// We store each submitted query here and give the list back to the controller with updateRecentQueries().
// localStorage only exists in the browser, so this is read after hydration (never during server rendering).
const KEY = "coveo_recent_queries";
export const MAX_RECENT_QUERIES = 5;

export function readRecentQueries(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((q): q is string => typeof q === "string").slice(0, MAX_RECENT_QUERIES)
      : [];
  } catch {
    return [];
  }
}

// Newest first, no duplicates (the controller also lowercases and trims).
export function addRecentQuery(query: string): string[] {
  const clean = query.trim().toLowerCase();
  const current = readRecentQueries();
  if (!clean) return current;
  const next = [clean, ...current.filter((q) => q !== clean)].slice(0, MAX_RECENT_QUERIES);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage may be full or blocked (private mode): the list then only lives for this page view.
  }
  return next;
}

export function clearRecentQueries() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
