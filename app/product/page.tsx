import ProductDetails from "@/components/product/product-details";
import ProductUnavailable from "@/components/product/product-unavailable";
import { StandaloneProvider } from "@/components/providers/providers";
import RecommendationSlots from "@/components/recommendations/recommendation-slots";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { findProduct } from "@/lib/find-product";

type SearchParams = { [key: string]: string | string[] | undefined };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export default async function ProductPage({ searchParams }: { searchParams: SearchParams }) {
  const id = first(searchParams.id);
  const lookup = await findProduct(id, first(searchParams.name));

  if (lookup.status !== "found") {
    return <ProductUnavailable reason={lookup.status} />;
  }

  const { staticState, navigatorContext } = await fetchCoveoStaticState("standaloneEngineDefinition", {
    url: "/product",
  });

  // The key starts a fresh engine for each product, so going from one product page to another sends a new view event.
  return (
    <div key={id} className="space-y-12">
      <StandaloneProvider staticState={staticState} navigatorContext={navigatorContext.marshal}>
        <ProductDetails product={lookup.product} />
      </StandaloneProvider>
      <RecommendationSlots slots={["viewedTogetherPdp"]} url="/product" productId={id} />
    </div>
  );
}

export const dynamic = "force-dynamic";
