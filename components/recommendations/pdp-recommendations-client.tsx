"use client";

import { buildPdpRecommendationDefinition } from "@/lib/pdp-recommendations";
import { buildProviderWithDefinition } from "@coveo/headless-react/ssr-commerce";
import { useMemo } from "react";
import { RecommendationCarouselView } from "./recommendation-carousel";

type Definition = ReturnType<typeof buildPdpRecommendationDefinition>;

function Carousel({ definition }: { definition: Definition }) {
  const { state, methods } = definition.controllers.usePdpRecommendations();
  return <RecommendationCarouselView headline={state.headline} products={state.products ?? []} methods={methods} />;
}

// Own recommendation engine, seeded with `productId`. Nested inside the page's StandaloneProvider,
// which keeps serving the cart hooks used by the cards' Add buttons.
export default function PdpRecommendationsClient({
  productId,
  staticState,
  navigatorContext,
}: {
  productId: string;
  staticState: Awaited<ReturnType<Definition["recommendationEngineDefinition"]["fetchStaticState"]>>;
  navigatorContext: Parameters<ReturnType<typeof buildProviderWithDefinition>>[0]["navigatorContext"];
}) {
  const { definition, Provider } = useMemo(() => {
    const definition = buildPdpRecommendationDefinition(productId);
    return { definition, Provider: buildProviderWithDefinition(definition.recommendationEngineDefinition) };
  }, [productId]);

  return (
    <Provider staticState={staticState} navigatorContext={navigatorContext}>
      <Carousel definition={definition} />
    </Provider>
  );
}
