# Catalogue, launches and images

[Source map](../../src/README.md) · [Testing](../../tests/README.md)

Choose the right dataset before editing. A product has a permanent detail URL and can enter a basket. A launch preview only describes an upcoming item. A campaign is artwork linking to an existing product or collection.

## Add a purchasable item

1. Start with a failing case in [catalog.test.ts](../../src/catalog.test.ts). Check a realistic shopper query, the expected handle and a plausible false match. The existing per-product checks run once the item is in the catalogue.
2. Follow the [Product type](../../src/types.ts). Put the record beside its peers in [devices.ts](../../src/devices.ts), [wearables.ts](../../src/wearables.ts) or [gear.ts](../../src/gear.ts). Keep source links near the record. [catalog.ts](../../src/catalog.ts) combines these collections with the featured Sony product.
3. Use a unique lowercase, hyphenated handle. Keep it stable through title changes. Product URLs, browser baskets, wishlists, recently viewed items, orders, reviews and launch selections can all reference it. Search for the old handle across the repository before renaming it.
4. Use a positive whole-rupee price and a comparison price at least as high. Provide the brand, title, colour, description, rating from 1 to 5, non-negative whole review count and at least four named specifications. Put the three most useful specifications first. [Detail.tsx](../../src/Detail.tsx) shows those next to the purchase controls.
5. Add distinct local gallery photos and two fictional review texts in [reviews.ts](../../src/reviews.ts) under the exact handle. The detail view maps the review array directly. A missing key can break that page even when a listing renders.
6. Add [sampleActivity.ts](../../src/sampleActivity.ts) only when buyer activity or price history belongs on the page. Counts cover 30 days for Shop and seven days for Business and Institutions. Keep historical changes in order from oldest to newest. Include an opening value at least 364 days ago for a full year. [activity.ts](../../src/activity.ts) fills each calendar day and uses the catalogue price for yesterday and today.
7. Check the detail URL, filtered results, wishlist, similar products and the intended purchase flow. For a new department, update the category list in [types.ts](../../src/types.ts), search aliases in [store.ts](../../src/store.ts) and any relevant navigation. Provide at least two items. The first matching item supplies the category image.

## Image treatment

| Placement | File and behaviour |
| --- | --- |
| Product gallery | Store at least two different WebPs under [public/products](../../public/products). Use paths such as `/products/sony-dualsense-white.webp` and `/products/sony-dualsense-white-2.webp`. The first image also appears in cards and order summaries. |
| Home campaign | [Home.tsx](../../src/Home.tsx) uses separate cutouts such as [dualsense-campaign.webp](../../public/dualsense-campaign.webp). Preserve the original gallery image. Give the campaign image transparent edges and normal blending so a coloured banner cannot tint a white product. |
| Upcoming launch | Add a local WebP under [public/launches](../../public/launches) and a record in [upcoming.ts](../../src/upcoming.ts). Keep the preview outside product search and purchasing. |
| New arrival | Reference an existing handle in [Launches.tsx](../../src/Launches.tsx). Check the preview or product link, manual controls, reduced motion and the selected shopping mode. |

Use approved images. Keep attribution and maintenance notes outside `public/`. Check the alpha channel, real product colour, gallery zoom, portrait and landscape crops and any missing images. A white rectangle around an image often means the source itself has an opaque background.

## Search checks

[selectProducts](../../src/store.ts) considers title, brand, colour, category and keywords before description and specifications. Add spelling variants to `keywords`. Use department aliases carefully because they also exclude other categories. Verify both suggestions in [Chrome.tsx](../../src/Chrome.tsx) and results in [Results.tsx](../../src/Results.tsx).

From the project root, run the relevant tests after [browser setup](../../tests/README.md).

```sh
npx vitest run src/catalog.test.ts src/activity.test.ts
npm run test:e2e -- tests/product.spec.ts tests/browse.spec.ts tests/discovery.spec.ts tests/insights.spec.ts
```
