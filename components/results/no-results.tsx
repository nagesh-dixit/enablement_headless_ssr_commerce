"use client";

import { useBreadcrumbManager, usePagination, useSummary } from "@/lib/commerce-engine";
import Link from "next/link";
import { useSearchedQuery } from "./use-searched-query";

const buttonClass = "rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 cursor-pointer";

export default function NoResults() {
  const query = useSearchedQuery();
  const filters = useBreadcrumbManager();
  const pagination = usePagination();
  const { totalNumberOfProducts } = useSummary().state;
  const isPastLastPage = totalNumberOfProducts > 0;

  return (
    <div className="rounded-lg border border-gray-200 px-6 py-12 text-center" role="status">
      <h2 className="text-xl font-semibold text-gray-900">
        {isPastLastPage ? "This page has no products" : query ? `No results for “${query}”` : "No products found"}
      </h2>

      {!isPastLastPage && (
        <ul className="mx-auto mt-4 inline-block list-disc pl-5 text-left text-gray-600">
          {query && <li>Check the spelling</li>}
          {query && <li>Use fewer or more general words</li>}
          {filters.state.hasBreadcrumbs && <li>Remove some filters</li>}
          {!query && !filters.state.hasBreadcrumbs && <li>Try the search box or another category</li>}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        {isPastLastPage && (
          <button type="button" className={buttonClass} onClick={() => pagination.methods?.selectPage(0)}>
            Go to the first page
          </button>
        )}
        {filters.state.hasBreadcrumbs && (
          <button type="button" className={buttonClass} onClick={() => filters.methods?.deselectAll()}>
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
