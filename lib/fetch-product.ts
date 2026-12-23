"use server";

import type { Product } from "@coveo/headless-react/ssr-commerce";
import { fetchCoveoStaticState } from "./fetch-coveo-static-state";

async function searchFor(query: string): Promise<Product[]> {
  const { staticState } = await fetchCoveoStaticState("searchEngineDefinition", {
    urlParameters: { q: query },
    url: "https://sports.barca.group/search",
  });
  return staticState.controllers.productList.state.products;
}

/** Finds a product through a Coveo search (same call as the PLP) and keeps the one whose ec_product_id matches. */
export async function fetchProduct(productId: string, nameHint: string): Promise<Product | null> {
  const matches = (p: Product) => p.ec_product_id === productId || p.permanentid === productId;
  for (const query of [nameHint, productId]) {
    if (!query) continue;
    try {
      const found = (await searchFor(query)).find(matches);
      if (found) return found;
    } catch (error) {
      console.error("Product search failed:", error);
    }
  }
  return null;
}
