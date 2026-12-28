import { Product } from "@coveo/headless-react/ssr-commerce";

type PricedProduct = Pick<Product, "ec_price" | "ec_promo_price">;

/** The ID used everywhere in the store: links, cart and analytics events. */
export function getProductId(product: Pick<Product, "ec_product_id" | "permanentid">): string {
  return product.ec_product_id ?? product.permanentid;
}

/** True only when the promotional price is a real discount. */
export function isOnSale({ ec_price, ec_promo_price }: PricedProduct): boolean {
  return ec_price !== null && ec_promo_price !== null && ec_promo_price < ec_price;
}

/** What the shopper pays, so that the product page, the cart and the events always agree. */
export function getCurrentPrice(product: PricedProduct): number {
  return (isOnSale(product) ? product.ec_promo_price : product.ec_price) ?? 0;
}

/**
 * Link to a product page. URLSearchParams escapes characters such as "&" and "#" in product names.
 * `name` only helps the server find the product; nothing on the page is rendered from it.
 */
export function getProductHref(product: Pick<Product, "ec_product_id" | "permanentid" | "ec_name">): string {
  const params = new URLSearchParams({ id: getProductId(product) });
  if (product.ec_name) params.set("name", product.ec_name);
  return `/product?${params}`;
}

/**
 * Turns `ec_category` into breadcrumb labels. Coveo expects one entry per level
 * (["Boats", "Boats|Kayaks"]), so the deepest entry already holds the whole path.
 */
export function getCategoryTrail(categories: string[] | null | undefined): string[] {
  const paths = (categories ?? []).map((category) =>
    category
      .split(/[|>]/)
      .map((level) => level.trim())
      .filter(Boolean),
  );
  const deepest = paths.reduce<string[]>((longest, path) => (path.length > longest.length ? path : longest), []);

  // Some catalogs send plain levels (["Boats", "Kayaks"]) instead of paths.
  return deepest.length > 1 ? deepest : paths.flat();
}
