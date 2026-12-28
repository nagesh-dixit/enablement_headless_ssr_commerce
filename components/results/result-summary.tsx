"use client";

import { useSummary } from "@/lib/commerce-engine";
import { useSearchedQuery } from "./use-searched-query";

const formatCount = (count: number) => count.toLocaleString("en-US");

export default function ResultSummary() {
  const { firstProduct, lastProduct, totalNumberOfProducts } = useSummary().state;
  const query = useSearchedQuery();

  return (
    <p className="text-sm text-gray-600" role="status">
      Showing {formatCount(firstProduct)}–{formatCount(lastProduct)} of {formatCount(totalNumberOfProducts)}{" "}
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
