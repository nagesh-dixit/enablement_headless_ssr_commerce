import { defineCart, defineCommerceEngine, defineRecommendations } from "@coveo/headless-react/ssr-commerce";
import engineConfig from "./commerce-engine-config";
import { recommendationSlots } from "./recommendations";

/**
 * Builds a recommendation engine definition whose slot is seeded with the product being viewed.
 * `productId` can only be set when the controller is declared, so the definition is built per product,
 * identically on the server (to fetch the static state) and in the browser (to hydrate it).
 */
export function buildPdpRecommendationDefinition(productId: string) {
  return defineCommerceEngine({
    configuration: engineConfig.configuration,
    controllers: {
      cart: defineCart(),
      pdpRecommendations: defineRecommendations({
        options: { slotId: recommendationSlots.recommendedForYou!, productId },
      }),
    },
  });
}
