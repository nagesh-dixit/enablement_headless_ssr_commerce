import { useParameterManager } from "@/lib/commerce-engine";

/** The query behind the current results, or "" on listing pages, which have none. */
export function useSearchedQuery(): string {
  const { parameters } = useParameterManager().state;
  return "q" in parameters && typeof parameters.q === "string" ? parameters.q.trim() : "";
}
