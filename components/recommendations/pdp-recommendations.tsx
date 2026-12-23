import { getCartItemsWithMetadata } from "@/lib/cart-actions";
import { defaultContext } from "@/lib/commerce-engine-config";
import { NextJsNavigatorContext } from "@/lib/navigator-context-provider";
import { buildPdpRecommendationDefinition } from "@/lib/pdp-recommendations";
import { recommendationSlots } from "@/lib/recommendations";
import { headers } from "next/headers";
import PdpRecommendationsClient from "./pdp-recommendations-client";

// Server component: fetches the slot seeded with the viewed product, so the carousel is in the HTML.
export default async function PdpRecommendations({ productId }: { productId: string }) {
  if (!recommendationSlots.recommendedForYou) return null;

  const definition = buildPdpRecommendationDefinition(productId);
  const navigatorContext = new NextJsNavigatorContext(headers());
  definition.recommendationEngineDefinition.setNavigatorContextProvider(() => navigatorContext);

  try {
    const staticState = await definition.recommendationEngineDefinition.fetchStaticState({
      controllers: {
        cart: { initialState: { items: await getCartItemsWithMetadata() } },
        pdpRecommendations: { enabled: true },
        context: {
          ...defaultContext,
          view: {
            url: new URL("/product", process.env.NEXT_PUBLIC_COVEO_VIEW_URL || "https://sports.barca.group").href,
          },
        },
      } as never,
    });
    return (
      <PdpRecommendationsClient
        productId={productId}
        staticState={staticState}
        navigatorContext={navigatorContext.marshal}
      />
    );
  } catch (error) {
    console.error("PDP recommendations failed:", error);
    return null;
  }
}
