"use client";

import { ClockIcon } from "@heroicons/react/24/outline";

interface RecentSearchesProps {
  queries: string[];
  onSelect: (query: string) => void;
  onClear: () => void;
}

export default function RecentSearches({ queries, onSelect, onClear }: RecentSearchesProps) {
  return (
    <div
      className="absolute top-full right-0 left-0 z-10 mt-2 rounded-lg border border-gray-200 bg-white p-3 shadow-xl"
      // Keeps the focus in the input, so its blur handler doesn't close the list before the click lands.
      onMouseDown={(event) => event.preventDefault()}
    >
      <div className="mb-1 flex items-center justify-between px-2">
        <h3 className="text-sm font-medium text-gray-900">Recent searches</h3>
        <button type="button" onClick={onClear} className="cursor-pointer text-sm text-blue-600 hover:underline">
          Clear
        </button>
      </div>
      <ul>
        {queries.map((query) => (
          <li key={query}>
            <button
              type="button"
              onClick={() => onSelect(query)}
              className="flex w-full cursor-pointer items-center gap-2 rounded p-2 text-left text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              <ClockIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {query}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
