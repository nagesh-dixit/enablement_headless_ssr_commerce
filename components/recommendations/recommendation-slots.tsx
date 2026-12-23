import { RecommendationProvider } from "@/components/providers/providers";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { RecommendationSlot, isSlotConfigured } from "@/lib/recommendations";
import RecommendationCarousel from "./recommendation-carousel";

// Server component: fetches the given slots and renders a carousel for each, in order.
// Usage: <RecommendationSlots slots={["alsoBoughtCart"]} url="/cart" />
export default async function RecommendationSlots({
  slots: requestedSlots,
  url,
}: {
  slots: RecommendationSlot[];
  url?: string;
}) {
  const slots = requestedSlots.filter(isSlotConfigured);
  if (slots.length === 0) return null;

  const { staticState, navigatorContext } = await fetchCoveoStaticState("recommendationEngineDefinition", {
    recommendationsSlots: slots,
    url,
  });

  return (
    <RecommendationProvider staticState={staticState} navigatorContext={navigatorContext.marshal}>
      {slots.map((slot) => (
        <RecommendationCarousel key={slot} slot={slot} />
      ))}
    </RecommendationProvider>
  );
}
