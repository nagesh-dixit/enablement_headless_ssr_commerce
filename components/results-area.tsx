"use client";

import { useBreadcrumbManager, useParameterManager, useSummary } from "@/lib/commerce-engine";
import { CommerceSearchParameters } from "@coveo/headless-react/ssr-commerce";
import Link from "next/link";
import { ReactNode } from "react";

const FILTER_KEYS = ["f", "fExcluded", "lf", "cf", "nf", "nfExcluded", "mnf", "mnfExcluded", "df", "dfExcluded"];

// Shows the result summary above its children, or replaces them with an error or "no results" message.
export default function ResultsArea({ children }: { children: ReactNode }) {
  const summary = useSummary();
  const breadcrumbs = useBreadcrumbManager();
  const parameterManager = useParameterManager();

  const { firstProduct, lastProduct, totalNumberOfProducts, hasProducts, isLoading, hasError } = summary.state;
  const parameters = parameterManager.state.parameters as CommerceSearchParameters;
  const query = parameters.q;
  // With no results the response can lack facet values, so the URL filters are checked too.
  const hasFilters = breadcrumbs.state.hasBreadcrumbs || FILTER_KEYS.some((key) => key in parameters);

  const clearFilters = () => {
    if (breadcrumbs.state.hasBreadcrumbs) {
      breadcrumbs.methods?.deselectAll();
    } else {
      parameterManager.methods?.synchronize(query ? { q: query } : {});
    }
  };

  if (hasError) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        Something went wrong while loading products. Please check your connection and reload the page.
      </div>
    );
  }

  if (!hasProducts && !isLoading) {
    return (
      <div className="py-12 text-center space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">
          No results{query ? <> for &quot;{query}&quot;</> : null}
        </h2>
        <ul className="text-gray-600">
          <li>Check the spelling.</li>
          <li>Use fewer words.</li>
          <li>Remove filters.</li>
        </ul>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            disabled={!breadcrumbs.methods}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            Clear filters
          </button>
        )}
        <p>
          <Link href="/" className="text-blue-600 hover:underline">
            Back to the home page
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      {hasProducts && (
        <p className="mb-3 text-sm text-gray-600" aria-live="polite">
          Showing {firstProduct}–{lastProduct} of {totalNumberOfProducts} {query ? "results for " : "products"}
          {query && <strong>{query}</strong>}
        </p>
      )}
      {children}
    </>
  );
}
