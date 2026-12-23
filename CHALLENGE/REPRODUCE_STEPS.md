# Reproduce the homework work, step by step

Starting point: the storefront as it is in the first commit (Next.js 14, `@coveo/headless-react` SSR commerce).
Every step names the file to create or change and how to check it.

## 0. Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in **your own** Coveo organization:
   ```
   NEXT_PUBLIC_COVEO_ORGANIZATION_ID=<your org>
   NEXT_PUBLIC_COVEO_ACCESS_TOKEN=<your API key>
   NEXT_PUBLIC_COVEO_TRACKING_ID=<your tracking id>
   NEXT_PUBLIC_COVEO_VIEW_URL=https://sports.barca.group/
   NEXT_PUBLIC_COVEO_SLOT_ID_ALSO_BOUGHT_CART=<slot id>
   NEXT_PUBLIC_COVEO_SLOT_ID_MOST_PURCHASED_HOME=<slot id>
   NEXT_PUBLIC_COVEO_SLOT_ID_RECOMMENDED_FOR_YOU=<slot id, see Task 2>
   NEXT_PUBLIC_COVEO_LANGUAGE=en
   NEXT_PUBLIC_COVEO_COUNTRY=CA
   NEXT_PUBLIC_COVEO_CURRENCY=CAD
   ```
3. `npm run dev`, then open the URL it prints (port 3000, or the next free one).
   Restart after any `.env` change: `NEXT_PUBLIC_*` values are inlined at build time.

**Check:** the home page shows "Welcome to our commerce store", a recommendations row, a Brand facet on the left,
"All products", **"Showing 1–30 of 1064 products"** and a "Sort by: Relevance" dropdown.

## Task 1: Product page (`/product`)

Data comes from a Coveo search on the server (the same call the search page uses), not from the URL.

1. **Create `lib/fetch-product.ts`** (`"use server"`). `fetchProduct(productId, nameHint)` calls
   `fetchCoveoStaticState("searchEngineDefinition", { urlParameters: { q }, url: ".../search" })`, reads
   `staticState.controllers.productList.state.products`, and returns the product whose `ec_product_id`
   (or `permanentid`) equals the id. It tries the name first, then the id.
2. **Create `lib/html-to-text.ts`**: removes HTML tags, keeps paragraph and list breaks, decodes entities.
3. **Create `components/product-details.tsx`** (client): breadcrumb (Home, then `ec_category`), image, name, brand,
   price (promo price with the regular price struck through when `ec_promo_price < ec_price`), description
   (through `htmlToText`), a details list (Product ID, Color, Gender, Brand, Category, Rating, Availability,
   Item group; empty fields are hidden), and `AddToCartButton size="large"`. It renders `ProductView` to send the
   product-view event once.
4. **Edit `components/cart/add-to-cart-button.tsx`**: add an optional `size?: "default" | "large"` prop. Cards keep
   the default look.
5. **Edit `components/product-view.tsx`**: type the props locally (`productId`, `name`, `price`).
6. **Replace `app/product/page.tsx`**: read `id` and `name`, call `fetchProduct`, show "Product not found" with a
   link to `/` when it returns null, otherwise render `<StandaloneProvider><ProductDetails/></StandaloneProvider>`.
   Add `export const dynamic = "force-dynamic"`.
7. **Edit `components/product-button-with-image.tsx`**: build the link with `URLSearchParams` so `&` and `#` in names
   are encoded.

**Check**
- Click a product card, then view page source: name, price, "Add to cart" and the Home breadcrumb are in the HTML.
- `/product?id=zzz&name=nothing` shows "Product not found" and a link back to the store.
- Add to cart increases the header cart count.

## Task 2: PDP recommendations

1. In the Merchandising Hub, create a recommendation slot with a strategy that uses the current product
   (for example "Frequently viewed together"). Publish it and copy the slot ID into `.env` as
   `NEXT_PUBLIC_COVEO_SLOT_ID_RECOMMENDED_FOR_YOU`. Add the variable name to `.env.example`.
2. **Edit `lib/recommendations.ts`**: add `recommendedForYou: process.env.NEXT_PUBLIC_COVEO_SLOT_ID_RECOMMENDED_FOR_YOU`.
   Also add `isSlotConfigured` and skip unset slots in `lib/commerce-engine-config.ts` and
   `components/recommendations/recommendation-slots.tsx`, so a missing slot ID does not crash the app.
3. **Create `lib/pdp-recommendations.ts`**: `buildPdpRecommendationDefinition(productId)` returns
   `defineCommerceEngine({ configuration, controllers: { cart: defineCart(), pdpRecommendations: defineRecommendations({ options: { slotId, productId } }) } })`.
   `productId` can only be set when the controller is declared, so one definition is built per viewed product.
4. **Create `components/recommendations/pdp-recommendations.tsx`** (server): builds the definition, sets the navigator
   context, calls `fetchStaticState`, and renders the client component. Returns null when the slot is unset or the
   fetch fails.
5. **Create `components/recommendations/pdp-recommendations-client.tsx`** (client): rebuilds the same definition in the
   browser, wraps it in its own provider (`buildProviderWithDefinition`) and renders the carousel.
6. **Edit `components/recommendations/recommendation-carousel.tsx`**: split out a presentational
   `RecommendationCarouselView` (returns null when there are no products) so global slots and the PDP share it.
7. **Edit `app/product/page.tsx`**: render `<PdpRecommendations productId=... />` below `ProductDetails`.

**Check:** the carousel is in the page source of a product page. **Known gap:** with my slot, two different products
showed the same five items, so check the slot's strategy in the Merchandising Hub.

## Task 3: Recent searches (header search box)

1. **Edit `lib/commerce-engine-config.ts`**: import `defineRecentQueriesList` and add
   `recentQueriesList: defineRecentQueriesList({ options: { maxLength: 5 } })`.
2. **Edit `lib/commerce-engine.ts`**: export `useRecentQueriesList`.
3. **Edit `components/search-box.tsx`**:
   - store the list in `localStorage` under `coveo_recent_queries` (newest first, no duplicates, max 5);
   - after hydration, call `updateRecentQueries(stored)` **only when the stored list is not empty**
     (Headless throws on an empty array, which crashes the whole page);
   - save the query when the header search redirects to `/search`;
   - show "Recent searches" with a Clear link when the box is focused and empty; clicking an item does
     `router.push("/search?q=…")`;
   - add `min-w-0` to the input so it can shrink in the header.

**Check:** search for 7 different words. Click the empty box: the newest 5 show, newest first. Reload and open `/cart`:
the list stays. Type a letter: suggestions replace it. Clear empties it, also after a reload.

## Task 4: Result summary and "no results"

1. **Edit `lib/commerce-engine-config.ts` and `lib/commerce-engine.ts`**: add `breadcrumbManager: defineBreadcrumbManager()`
   and export `useBreadcrumbManager`. (`defineSummary` and `useSummary` already exist.)
2. **Create `components/results-section.tsx`** (client). It uses `useSummary` and `useBreadcrumbManager`:
   - error: a "Something went wrong" message with a link home when `state.hasError`;
   - no results (after the first request, not loading, no products): "No results for “query”" (or "No products found"),
     tips, a **Clear filters** button when breadcrumbs exist (`deselectAll`), and a link home;
   - otherwise: "Showing X–Y of N products", or "… of N results for **query**" on search, then the children.
3. **Wrap sort, grid and pagination** in `<ResultsSection>` in `app/search/page.tsx`,
   `app/listing/[slug]/page.tsx` and `app/page.tsx`.

**Check:** `/search?q=kayak` shows "Showing 1–30 of 400 results for kayak". `/search?q=zzzxqj` shows the no-results
message. The summary is in the page source.

## Task 5: Backpacks listing

1. In the Merchandising Hub, create a listing page for `https://sports.barca.group/backpacks` that selects only backpacks.
2. Add ranking rules there: pin **AdventurePro Backpack** first, boost snowboarding backpacks, bury ergonomic ones.
   Publish.
3. **Edit `lib/listings.ts`**: add `{ slug: "backpacks", label: "Backpacks" }`.

**Check:** the header shows **Backpacks**, `/listing/backpacks` returns 24 products in the page source.
**Not done:** the three ranking rules in the Merchandising Hub, so the order is not confirmed.

## Header layout (extra)

**Edit `app/layout.tsx`**: logo `shrink-0`; nav `flex-1 justify-center gap-3 lg:gap-8 whitespace-nowrap`; search box wrapper
`w-full max-w-xs shrink-0 md:w-44 lg:w-80`; cart `shrink-0`. Checked at 1300px and 900px wide.

## Final checks

```
npx tsc --noEmit
npm run lint
npm run build
```

`tsc` and `lint` passed when I ran them. I did not run `npm run build`.

## Events

Product click, product view and add to cart are sent by Headless (through `relay`) as `sendBeacon` pings to
`…analytics.org.coveo.com/rest/organizations/<org>/events/v1`. In DevTools > Network, set the filter to **All**,
tick **Preserve log**, and search for `events/v1`. Coveo answered `200 {"events":[{"accepted":true}]}`.
No purchase event is sent, because the app has no checkout.
