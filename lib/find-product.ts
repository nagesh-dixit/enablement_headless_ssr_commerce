import { Product } from "@coveo/headless-react/ssr-commerce";
import { fetchCoveoStaticState } from "./fetch-coveo-static-state";
import { getProductId } from "./product";
import { hasRequestFailed } from "./request-status";

export type ProductLookup = { status: "found"; product: Product } | { status: "missing" } | { status: "failed" };

/**
 * Finds one product on the server. The demo has no product database, so this searches the Coveo catalog and keeps
 * the result whose ID matches exactly. The ID is tried first; the name is a fallback for catalogs where the ID field
 * isn't searchable.
 */
export async function findProduct(id: string, nameHint?: string): Promise<ProductLookup> {
  if (!id) return { status: "missing" };

  const queries = [id, nameHint].filter((query): query is string => Boolean(query));
  let failed = false;

  for (const q of queries) {
    try {
      const { staticState } = await fetchCoveoStaticState("searchEngineDefinition", {
        url: "/search",
        urlParameters: { q },
      });
      const { productList, summary } = staticState.controllers;
      const product = productList.state.products.find((candidate) => getProductId(candidate) === id);

      if (product) return { status: "found", product };
      failed = failed || hasRequestFailed(summary.state);
    } catch (error) {
      console.error(`Product lookup failed for "${q}":`, error);
      failed = true;
    }
  }

  return { status: failed ? "failed" : "missing" };
}
