# Working on the storefront

[Project setup](../README.md) · [Copy and interface guidance](../AGENTS.md) · [Tests](../tests/README.md)

Start with the URL that reproduces the request. This React app reads the browser location directly. There is no route manifest or separate backend in this package.

## Where a page starts

1. [main.tsx](main.tsx) loads the [analytics console](admin/README.md) separately for `/admin-console` and `/admin-console/`. It never mounts the shopper header on that route.
2. [App.tsx](App.tsx) gives `/login` and `/signup` their own layout. Retail `/checkout` has its own header and shares the shopping session and panels. Business and Institutions get a return path to the store at that URL.
3. For ordinary pages, `page()` chooses the title and content. `ShoppingSession` wraps the shared header, page, footer and dialogs. Add a standard route here and test a direct load, a reload and navigation from the entry point. Invalid product, order or article identifiers should reach the existing missing-page state.

## Choose a starting file

| Journey | Source and relationships |
| --- | --- |
| Home, campaigns and launches | [Home.tsx](Home.tsx) assembles the page. [Launches.tsx](Launches.tsx) handles the two independent rails. [Assistant.tsx](Assistant.tsx) shows Rubee’s mode-specific advice and help links. |
| Search, collections and saved items | [Chrome.tsx](Chrome.tsx) owns the search input and suggestions. [Results.tsx](Results.tsx) handles `/search`, `/collections/<category>` and `/wishlist`. Both call `selectProducts` in [store.ts](store.ts). |
| Product details | [Detail.tsx](Detail.tsx) renders `/products/<handle>`. [Products.tsx](Products.tsx) supplies shared prices, product cards, quantity controls, favourites and shelves. Read the [catalogue guide](../docs/catalogue/README.md) before changing the data. |
| Cart, pricing and checkout | [Panels.tsx](Panels.tsx) owns cart edits and local estimate or RFQ downloads. [ProductOffers.tsx](ProductOffers.tsx) and [Checkout.tsx](Checkout.tsx) share the [pricing rules](../docs/pricing/README.md). |
| Account access | [Login.tsx](Login.tsx) handles registration, sign-in and profile switching. [demoProfile.ts](demoProfile.ts) holds fictional identities and logout behaviour. The account menu lives in [Panels.tsx](Panels.tsx). |
| Delivery and tracking | [orders.ts](orders.ts) supplies the sample timeline, filters and totals. [OrderViews.tsx](OrderViews.tsx) renders `/orders` and `/orders/<id>`. A shipped order may still be in transit. Keep fulfilment and delivery filters separate. |
| Support | [faq.ts](faq.ts) owns article slugs, answers, keywords and destinations. [Support.tsx](Support.tsx) displays `/support` and `/support/<slug>`. Test article links for guests and signed-in shoppers. |

## Keep shopping state predictable

[session.tsx](session.tsx) chooses the active demo profile before falling back to `buyerFrom(location.search)`. With no active profile, an absent or unknown buyer defaults to Shop. The internal key `personal` is never needed in shopper copy.

| Shopper | Guest URL | Basket | Pricing |
| --- | --- | --- | --- |
| Shop | `/` | Cart | Retail unit price and sample checkout offers |
| Business | `/?buyer=business` | Estimate | Bulk tiers for each product |
| Institutions | `/?buyer=institution` | Shortlist | Unpriced request for quotation |

- Use `href`, `productLink` and `departmentLink` to carry the buyer through ordinary links. Use `buyerUrl` for an explicit change. Guest sign-in and registration intentionally start on the standard customer path. Organisation paths are opt-in.
- Guests use `localStorage` per mode. Demo profiles use `sessionStorage` in the current tab. Switching or logging out clears that profile’s basket, wishlist, recent products and delivery PIN. The demo identity stays available to sign back in. Leave guest items intact.
- An empty search shows recently viewed items when available. Typing replaces them with suggestions. The home page can also show history. Keep it out of the account menu. Test Escape, arrow keys and Enter.
- Results use `q`, repeated `brand` and `category` keys, `max`, `stars` and `sort`. Preserve the current query and buyer when changing filters. Use a fresh guest context to test direct links because a signed-in profile takes precedence.

### Known issue with saved price filters

As a guest, open `/collections/all`, choose **Up to ₹10,000**, reload the filtered page and switch to **Institutions**. The resulting URL can retain `max=10000`. The price selector disappears, but the filter chip and restricted results remain. Compare with `/collections/all?buyer=institution`. When working on this flow, check both the displayed controls and which parameters reach `selectProducts`. Hiding the selector alone leaves the filter active.

## Layout and accessibility

[styles.css](styles.css) imports [merchandising](merch.css), [shopping](shopping.css), [product insights](insights.css), [orders](orders.css) and [discovery](discovery.css). Sign-in and checkout import [login.css](login.css) and [checkout.css](checkout.css) directly. These selectors are global. Scope changes to the feature and check adjacent pages before changing shared styles.

Use [Dialog.tsx](Dialog.tsx) for modal focus and dismissal, [Icon.tsx](Icon.tsx) for the outline icon set and an accessible name on icon-only controls. Verify dismissal with Escape and that focus returns to the opener. Keep the gold primary action easy to find. Compare short and long labels at 320 or 390 pixels and at desktop width.
