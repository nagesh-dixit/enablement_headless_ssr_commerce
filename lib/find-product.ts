import { Product } from "@coveo/headless-react/ssr-commerce";
import { fetchCoveoStaticState } from "./fetch-coveo-static-state";

// There is no product database, so the product is looked up with a server-side Coveo search:
// first by ID, then by name (when the link provides one). Only an exact ID match is accepted.
export async function findProduct(
  productId: string,
  nameHint: string,
): Promise<{ product?: Product; hasError: boolean }> {
  for (const q of [productId, nameHint].filter(Boolean)) {
    const { staticState } = await fetchCoveoStaticState("searchEngineDefinition", {
      url: "/search",
      urlParameters: { q, perPage: 48 },
    });

    if (staticState.controllers.summary.state.hasError) {
      return { hasError: true };
    }

    const product = staticState.controllers.productList.state.products.find(
      (candidate) => candidate.ec_product_id === productId,
    );
    if (product) {
      return { product, hasError: false };
    }
  }

  return { hasError: false };
}
