import ProductDetails from "@/components/product-details";
import PdpRecommendations from "@/components/recommendations/pdp-recommendations";
import { StandaloneProvider } from "@/components/providers/providers";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { fetchProduct } from "@/lib/fetch-product";
import Link from "next/link";

export default async function ProductPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const productId = searchParams.id?.toString() || "";
  const nameHint = searchParams.name?.toString() || "";

  const product = productId ? await fetchProduct(productId, nameHint) : null;

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-2 text-2xl font-bold">Product not found</h1>
        <Link href="/" className="text-blue-700 underline">
          Back to the store
        </Link>
      </div>
    );
  }

  const { navigatorContext, staticState } = await fetchCoveoStaticState("standaloneEngineDefinition");

  // Standalone provider: gives the details component the product-view event and the Headless cart.
  return (
    <StandaloneProvider navigatorContext={navigatorContext.marshal} staticState={staticState}>
      <ProductDetails product={product} />
      <div className="container mx-auto px-4 pb-8">
        <PdpRecommendations productId={String(product.ec_product_id ?? product.permanentid)} />
      </div>
    </StandaloneProvider>
  );
}

export const dynamic = "force-dynamic";
