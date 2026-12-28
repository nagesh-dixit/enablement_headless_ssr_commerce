"use client";

import Pagination from "@/components/pagination";
import ProductList from "@/components/product-list";
import Sort from "@/components/sort";
import { useSummary } from "@/lib/commerce-engine";
import { hasRequestFailed } from "@/lib/request-status";
import NoResults from "./no-results";
import ResultSummary from "./result-summary";

// Everything to the right of the facets on the home, search and listing pages.
// Must be rendered inside a SearchProvider or a ListingProvider.
export default function ProductResults({ title }: { title?: string }) {
  const { state: summary } = useSummary();
  const { firstProduct, hasProducts, isLoading, totalNumberOfProducts } = summary;
  // `hasProducts` only looks at the total, so an old link to a page past the end needs its own check.
  const isPageEmpty = !hasProducts || firstProduct > totalNumberOfProducts;
  const heading = title && <h3 className="text-2xl font-semibold text-gray-900">{title}</h3>;

  if (hasRequestFailed(summary)) {
    return (
      <div className="space-y-4">
        {heading}
        <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-12 text-center" role="alert">
          <h2 className="text-xl font-semibold text-red-900">We couldn&apos;t load the products</h2>
          <p className="mt-2 text-red-800">Check your connection, then try again.</p>
          <button
            type="button"
            className="mt-6 cursor-pointer rounded-md bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (isPageEmpty && !isLoading) {
    return (
      <div className="space-y-4">
        {heading}
        <NoResults />
      </div>
    );
  }

  return (
    <div className="space-y-4" aria-busy={isLoading}>
      {heading}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ResultSummary />
        <Sort />
      </div>
      <ProductList />
      <div className="flex justify-end">
        <Pagination />
      </div>
    </div>
  );
}
