import ProductDetails from "@/components/product-details";
import ProductView from "@/components/product-view";
import RecommendationSlots from "@/components/recommendations/recommendation-slots";
import { StandaloneProvider } from "@/components/providers/providers";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { Product } from "@coveo/headless-react/ssr-commerce";
import Link from "next/link";

export const dynamic = "force-dynamic";

// There is no product database in this demo, so look the product up with a Coveo search on the server
// and keep the result whose ec_product_id matches.
async function findProduct(id: string, fallbackQuery?: string): Promise<Product | undefined> {
  const queries = [id, ...(fallbackQuery ? [fallbackQuery] : [])];
  for (const q of queries) {
    try {
      const { staticState } = await fetchCoveoStaticState("searchEngineDefinition", {
        urlParameters: { q },
        url: "https://sports.barca.group/search",
      });
      const products = staticState.controllers.productList.state.products;
      const match = products.find((p) => p.ec_product_id === id || p.permanentid === id);
      if (match) return match;
    } catch (error) {
      console.error("Product lookup failed:", error);
    }
  }
  return undefined;
}

export default async function ProductPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const id = searchParams.id?.toString().trim() || "";
  // The name is only a search hint if searching by ID finds nothing; it's never displayed.
  const nameHint = searchParams.name?.toString().trim() || undefined;

  const product = id ? await findProduct(id, nameHint) : undefined;

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-2">Product not found</h1>
        <p className="text-gray-600 mb-6">We couldn&apos;t find the product you are looking for.</p>
        <Link href="/" className="text-blue-600 hover:underline">
          Back to the store
        </Link>
      </div>
    );
  }

  const { navigatorContext, staticState } = await fetchCoveoStaticState("standaloneEngineDefinition");

  return (
    <>
      <StandaloneProvider navigatorContext={navigatorContext.marshal} staticState={staticState}>
        <ProductDetails product={product} />
        <ProductView productId={id} name={product.ec_name ?? ""} price={product.ec_price ?? 0} />
      </StandaloneProvider>
      {/* Own provider: recommendation controllers only work with the recommendation engine. The slot is
          seeded with the current product on the server; the carousel renders nothing if it returns no products. */}
      <div className="container mx-auto px-4 pb-8">
        <RecommendationSlots slots={["pdpViewedTogether"]} url="/product" productId={product.ec_product_id ?? id} />
      </div>
    </>
  );
}
