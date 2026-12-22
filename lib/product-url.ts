import { Product } from "@coveo/headless-react/ssr-commerce";

// Product names can contain "&" or "#", so every value must be encoded.
// `name` is only a search hint for the product page: nothing from the URL is displayed there.
export function productUrl(product: Product): string {
  const params = new URLSearchParams({
    id: product.ec_product_id ?? "",
    name: product.ec_name ?? "",
  });
  return `/product?${params.toString()}`;
}
