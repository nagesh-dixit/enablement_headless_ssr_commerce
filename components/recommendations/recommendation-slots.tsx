import { RecommendationProvider } from "@/components/providers/providers";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { isSlotConfigured, RecommendationSlot } from "@/lib/recommendations";
import RecommendationCarousel from "./recommendation-carousel";

// Server component: fetches the given slots and renders a carousel for each, in order.
// Pass `productId` for slots whose strategy depends on the product being viewed.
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
  const configuredSlots = slots.filter(isSlotConfigured);
  if (configuredSlots.length === 0) return null;

  const { staticState, navigatorContext } = await fetchCoveoStaticState("recommendationEngineDefinition", {
    recommendationsSlots: configuredSlots,
    recommendationsProductId: productId,
    url,
  });

  return (
    <RecommendationProvider staticState={staticState} navigatorContext={navigatorContext.marshal}>
      {configuredSlots.map((slot) => (
        <RecommendationCarousel key={slot} slot={slot} />
      ))}
    </RecommendationProvider>
  );
}
