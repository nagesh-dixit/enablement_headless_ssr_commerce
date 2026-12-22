# Homework submission

## Design notes

**Providers**

- Product page: the Add to Cart button and product-view event are inside `StandaloneProvider` (cart and product view need no result list). The carousel is inside `RecommendationProvider`, the only one that supports recommendation slots.
- Recent searches: `StandaloneProvider` (the header search box).
- Summary, breadcrumb manager and no-results state: `SearchProvider` and `ListingProvider`.

**Task 1:** the product is found by a server-side Coveo search for its ID, then for the name in the link, keeping only an exact `ec_product_id` match. Trade-off: a link with only `id` works only if the ID is searchable in the index. A promotional price, when lower, is also the price added to the cart.

**Task 2 write-up:** `defineRecommendations` declares the slot, and the product ID is passed per request as that controller's prop: `{ enabled: true, productId }` in `fetchStaticState`. The provider passes it again at hydration. This keeps one slot definition and renders on the server. The alternative, fetching only in the browser with a separately built controller, would lose server rendering. Trade-offs: the product page makes extra server requests (product lookup, then recommendations), and the provider is keyed by product ID so it remounts when the product changes.

**Task 3:** `localStorage` rather than a cookie: the list is only shown after a click, so the server never needs it, and it is not sent with every request. Recent searches are submitted through the standalone search box, because `executeRecentQuery()` does not redirect. Searches are recorded from the header box only, not from a typed `/search?q=` URL.

**Task 5:** merchandising rules apply to the default sort; choosing another sort replaces that order.

## Merchandising Hub rules for Backpacks

| Rule      | Products (`ec_product_id`)                                                     |
| --------- | ------------------------------------------------------------------------------ |
| Include   | `ec_category` contains `Skis & Boards\|Parts & Accessories\|Backpack`          |
| Pin first | `CBBP_53EE_BK` (AdventurePro Backpack; not "Adventure Pro Backpack")           |
| Boost     | `OVBP_DFF6_BL`, `OVBP_DFF6_WH`, `DKBP_BAD9_BL`, `DKBP_82C9_WH`                 |
| Bury      | `BUBP_3585_RD`, `TLBP_1F6F_GY`, `TLBP_1F6F_BK`, `CBBP_7599_GN`, `CBBP_3013_GN` |

## Checklist

### Setup

- [ ] `.env` uses my own organization ID, access token and tracking ID (Network tab: run a search and check the request URL and events)
- [ ] `ndixit@coveo.com` invited as `Administrator`
- [ ] Listing page and recommendation slot published, IDs in `.env.example`
- [ ] `npm run lint` and `npm run build` pass

### Features

- [ ] **Task 1: product page**
  1. On the home page, click a product. Expect image, name, brand, price, description, breadcrumb from Home and Add to cart.
  2. Reload and open View page source: name and price are in the HTML.
  3. Find a product with a promo price: the regular price is struck through.
  4. Open `/product?id=nope` and `/product`: "Product not found" with a link to the store.
  5. In the Network tab, reload: exactly one product-view event is sent.
  6. Click Add to cart twice: `/cart` shows quantity 2.
  7. Narrow the window: one column. Widen it: two columns.
- [ ] **Task 2: PDP recommendations**
  1. Open a product and scroll down: a carousel shows below the details.
  2. Open a different product: the recommendations differ.
  3. Click a recommended product: a click event is sent and its page opens.
  4. A product with no recommendations shows no heading.
- [ ] **Task 3: recent searches**
  1. Search for six different terms from the header, repeating one.
  2. Click into the empty box: up to 5, newest first, no duplicates.
  3. Reload and change pages: the list is still there.
  4. Click an entry: the search page opens with it.
  5. Type: suggestions replace the list. Click Clear: the list empties.
  6. Reload with the console open: no hydration warnings.
- [ ] **Task 4: summary and no results**
  1. Home, `/listing/backpacks` and `/search?q=backpack` show "Showing x–y of N".
  2. Page 2 updates the numbers; the search page names the query.
  3. `/search?q=zzzzqqq`: the message, suggestions and home link show instead of grid, sort and pagination.
  4. Select facets that lead to no results, if possible: Clear filters restores them.
  5. View page source: the summary or message is in the HTML.
  6. In the Network tab, block the Coveo request URL and change page: an error message shows.
- [ ] **Task 5: Backpacks listing**
  1. Click Backpacks in the header: only backpacks on every page.
  2. AdventurePro Backpack is first, snowboard backpacks next, ergonomic ones last.
  3. View page source: the products are in the HTML.
  4. Change the sort and note how the order changes.
