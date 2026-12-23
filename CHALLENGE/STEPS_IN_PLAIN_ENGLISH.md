# How to run the store and try every feature (plain-English guide)

No coding needed. You only copy, paste and click.

---

## Part 1: Start the store

**1. Open a terminal** in the project folder (`enablement_headless_ssr_commerce`).

**2. Install the parts the store needs.** Type this and press Enter:

```
npm install
```

**3. Add your Coveo details.**
- Find the file named `.env.example` and make a copy named `.env`.
- Open `.env` and type your values after each `=` sign:

| Setting | What to put |
| --- | --- |
| `NEXT_PUBLIC_COVEO_ORGANIZATION_ID` | Your Coveo organization ID |
| `NEXT_PUBLIC_COVEO_ACCESS_TOKEN` | Your Coveo API key |
| `NEXT_PUBLIC_COVEO_TRACKING_ID` | Your tracking ID |
| `NEXT_PUBLIC_COVEO_SLOT_ID_RECOMMENDED_FOR_YOU` | The ID of the "recommended for you" slot |

Leave the other lines as they are.

**4. Start the store.** Type this and press Enter:

```
npm run dev
```

**5. Open the address it shows**, usually `http://localhost:3000`.

> If you change `.env` later, stop the store (press `Ctrl + C`) and run `npm run dev` again.

**You should see:** a page titled "Welcome to our commerce store", a row of products, a "Brand" filter on the left, and the words "Showing 1–30 of 1064 products".

---

## Part 2: Try each feature

### Feature 1: The product page

1. On the home page, click any product picture.
2. A new page opens with the big picture, name, brand, price, description and a list of details such as the product ID.
3. Click **Add to cart**. The number on the cart icon at the top right goes up by one.
4. To see the "not found" message, type this in the address bar:
   `http://localhost:3000/product?id=zzz&name=nothing`
   You should see "Product not found" and a link back to the store.

**Not tested:** a sale price with the old price crossed out. It only shows when a product has one.

### Feature 2: Recommended products on the product page

1. Open any product page and scroll down.
2. Under the product you should see a row of suggested products.
3. Click one. It opens that product's page.

**Known problem:** two different products showed the same suggestions. That is decided by the slot's settings inside Coveo's Merchandising Hub, not by this app.

### Feature 3: Recent searches

1. Click the search box at the top. It is empty and nothing shows. That is normal the first time.
2. Search for a few words, such as `kayak`, `paddle` and `ski`. Press Enter each time.
3. Click the empty search box again. A list called **Recent searches** appears, with the newest on top and at most five.
4. Click one of them. It runs that search.
5. Refresh the page and click the box again. The list is still there.
6. Start typing a letter. The list is replaced by normal suggestions.
7. Click **Clear**. The list is emptied.

### Feature 4: Result counts and "no results"

1. In the search box, search for `kayak`. Above the products you should see **"Showing 1–30 of 400 results for kayak"**.
2. Click **Paddleboards** at the top. You should see **"Showing 1–30 of 420 products"**.
3. Search for a nonsense word such as `zzzxqj`. The products disappear and you see **"No results for zzzxqj"**, with tips and a link back to the home page.
4. On a search, tick a filter on the left that leaves no products. A **Clear filters** button appears. Click it and the products come back.

**Not tested:** the error message shown when Coveo can't be reached.

### Feature 5: The Backpacks page

1. Click **Backpacks** at the top.
2. You should see 24 backpacks and the line "Showing 1–24 of 24 products".

**Not finished:** putting a particular backpack first, boosting snowboarding backpacks and putting ergonomic ones last. That is set up inside Coveo's Merchandising Hub, and I haven't confirmed it.

### Extra: The top menu

The logo, menu links, search box and cart sit side by side without overlapping. If you make the browser window narrower, the search box shrinks to make room.

---

## Part 3: See that tracking events are sent

Coveo records what visitors do (clicks, product views, add to cart). To see it happen:

1. In Chrome, press `F12` to open the developer tools and click the **Network** tab.
2. Tick **Preserve log**, set the filter to **All**, and type `events` in the filter box.
3. Click a product, then press **Add to cart**.
4. Requests with the word `events` in the address appear. Click one and look for **Status 200**.

If you see nothing, try a Private (Incognito) window. Ad blockers can hide these requests.

---

## Part 4: Check that nothing is broken

Type these one at a time and press Enter. No error messages means all is well:

```
npx tsc --noEmit
npm run lint
npm run build
```

I ran the first two and they passed. I haven't run `npm run build`.

---

## Quick problem fixes

| Problem | What to do |
| --- | --- |
| Page says "Application error" | Stop the store (`Ctrl + C`), run `npm run dev` again, and refresh the page |
| Nothing shows after you changed `.env` | Stop and start the store again |
| "Port 3000 is already in use" | The store starts on the next free port. Use the address it prints |
| Recommended products don't show | Check that the slot ID is filled in `.env` |
