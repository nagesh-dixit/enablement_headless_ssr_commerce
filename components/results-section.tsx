"use client";

import { useBreadcrumbManager, useSummary } from "@/lib/commerce-engine";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Wraps the sort, product grid and pagination of a search or listing page (or the home grid).
 * Shows a result summary above them, or, instead of them, an error or a "no results" message.
 * Must be rendered inside a Search or Listing provider.
 */
export default function ResultsSection({ children }: { children: ReactNode }) {
  const { state } = useSummary();
  const { state: breadcrumbs, methods: breadcrumbMethods } = useBreadcrumbManager();
  // Only the search summary carries a query; listing pages have none.
  const query = "query" in state && typeof state.query === "string" ? state.query.trim() : "";

  if (state.hasError) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        <h3 className="mb-1 text-lg font-semibold">Something went wrong</h3>
        <p className="mb-3 text-sm">We couldn&apos;t load the products. Please try again in a moment.</p>
        <Link href="/" className="text-sm text-blue-700 underline">
          Back to the home page
        </Link>
      </div>
    );
  }

  if (state.firstRequestExecuted && !state.isLoading && !state.hasProducts) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <h3 className="mb-2 text-xl font-semibold text-gray-900">
          {query ? (
            <>
              No results for <span className="font-bold">&ldquo;{query}&rdquo;</span>
            </>
          ) : (
            "No products found"
          )}
        </h3>
        <p className="mb-2 text-gray-700">Here is what you can try:</p>
        <ul className="mb-4 list-disc pl-6 text-gray-700">
          <li>Check the spelling</li>
          <li>Use fewer or more general words</li>
          {breadcrumbs.hasBreadcrumbs && <li>Remove some of the selected filters</li>}
        </ul>
        <div className="flex flex-wrap items-center gap-4">
          {breadcrumbs.hasBreadcrumbs && (
            <button
              type="button"
              onClick={() => breadcrumbMethods?.deselectAll()}
              disabled={!breadcrumbMethods}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              Clear filters
            </button>
          )}
          <Link href="/" className="text-blue-700 underline">
            Back to the home page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {state.hasProducts && (
        <p className="text-sm text-gray-700" aria-live="polite">
          Showing {state.firstProduct}&ndash;{state.lastProduct} of {state.totalNumberOfProducts}{" "}
          {query ? (
            <>
              results for <strong>{query}</strong>
            </>
          ) : (
            "products"
          )}
        </p>
      )}
      {children}
    </div>
  );
}
