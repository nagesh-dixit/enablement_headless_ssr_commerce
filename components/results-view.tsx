"use client";

import { useBreadcrumbManager, useSummary } from "@/lib/commerce-engine";
import Link from "next/link";
import type { ReactNode } from "react";

// Shown above the product grid: "Showing 31–60 of 420 products" (with the query on the search page).
export function ResultSummary() {
  const { state } = useSummary();
  // Search summaries have a `query`; listing summaries don't.
  const query = "query" in state ? state.query : "";

  if (!state.hasProducts) return null;

  return (
    <p className="text-sm text-gray-700" aria-live="polite">
      Showing {state.firstProduct}–{state.lastProduct} of {state.totalNumberOfProducts}{" "}
      {query ? (
        <>
          results for <strong>{query}</strong>
        </>
      ) : (
        "products"
      )}
    </p>
  );
}

function NoResults({ query }: { query: string }) {
  const { state, methods } = useBreadcrumbManager();

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center" role="status">
      <h2 className="mb-2 text-xl font-semibold text-gray-900">
        {query ? (
          <>
            No results for <strong>{query}</strong>
          </>
        ) : (
          "No products found"
        )}
      </h2>
      <p className="mb-2 text-gray-600">Try one of these:</p>
      <ul className="mb-6 list-inside list-disc text-gray-600">
        <li>Check the spelling</li>
        <li>Use fewer words</li>
        <li>Remove filters</li>
      </ul>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {state.hasBreadcrumbs && (
          <button
            type="button"
            onClick={() => methods?.deselectAll()}
            disabled={!methods}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Clear filters
          </button>
        )}
        <Link href="/" className="text-blue-600 hover:underline">
          Back to the home page
        </Link>
      </div>
    </div>
  );
}

function ErrorMessage() {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center" role="alert">
      <h2 className="mb-2 text-xl font-semibold text-red-800">Something went wrong</h2>
      <p className="mb-4 text-red-700">We couldn&apos;t load the products. Please try again in a moment.</p>
      <Link href="/" className="text-blue-600 hover:underline">
        Back to the home page
      </Link>
    </div>
  );
}

// Wraps the sort, product grid and pagination. Replaces them with an error or a "no results" message when needed.
export default function ResultsView({ children }: { children: ReactNode }) {
  const { state } = useSummary();
  const query = "query" in state ? state.query : "";

  // When the API is unreachable the request throws, so Headless never sets `hasError`: the state just stays at its
  // initial values (first request never completed). Treat that as an error too, instead of showing an empty page.
  if (state.hasError || (!state.firstRequestExecuted && !state.isLoading)) return <ErrorMessage />;
  if (state.firstRequestExecuted && !state.isLoading && !state.hasProducts) return <NoResults query={query} />;

  return (
    <>
      <ResultSummary />
      {children}
    </>
  );
}
