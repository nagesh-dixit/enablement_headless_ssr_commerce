import { RecommendationProvider } from "@/components/providers/providers";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { RecommendationSlot, recommendationSlots } from "@/lib/recommendations";
import RecommendationCarousel from "./recommendation-carousel";

// Server component: fetches the given slots and renders a carousel for each, in order.
// Usage: <RecommendationSlots slots={["alsoBoughtCart"]} url="/cart" />
export default async function RecommendationSlots({
  slots,
  url,
  productId,
}: {
  slots: RecommendationSlot[];
  url?: string;
  productId?: string;
}) {
  const configured = slots.filter((slot) => recommendationSlots[slot]);
  if (configured.length === 0) return null;

  const { staticState, navigatorContext } = await fetchCoveoStaticState("recommendationEngineDefinition", {
    recommendationsSlots: configured,
    url,
    productId,
  });

  return (
    <RecommendationProvider key={productId} staticState={staticState} navigatorContext={navigatorContext.marshal}>
      {configured.map((slot) => (
        <RecommendationCarousel key={slot} slot={slot} />
      ))}
    </RecommendationProvider>
  );
}
