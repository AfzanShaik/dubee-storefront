# Dubee Electronics

A self-contained React and TypeScript storefront for frontend review. Shop is the default customer experience. Choose Business or Institutions at the top to change buying mode.

## Working on Dubee

Open the directory containing this file as the project root. In a larger workspace, `dubee-storefront` has its own Git history, dependencies and build. Run commands here.

| Task | Start here |
| --- | --- |
| Trace a page, buyer mode, account state or shared component | [Frontend source guide](src/README.md) |
| Add a product, change search terms or prepare an image | [Catalogue, launches and images](docs/catalogue/README.md) |
| Change discount eligibility, totals or checkout | [Pricing and checkout](docs/pricing/README.md) |
| Change dashboard metrics, filters or downloads | [Analytics console](src/admin/README.md) |
| Choose tests, reproduce an issue or inspect a trace | [Testing guide](tests/README.md) |
| Write shopper-facing copy | [Project guidance](AGENTS.md) |

The [Dubee frontend skill](.agents/skills/dubee-frontend/SKILL.md) guides new features and refinements. Start Codex in this repository or one of its source directories. To invoke it directly, use a request like the following.

> Use $dubee-frontend to refine the mobile offer comparison. Show how the winning price is calculated, keep the cart subtotal unchanged and verify the result at 320 pixels.

## Run locally

Use Node.js 24 and npm in this directory.

```sh
npm ci
npm run dev
```

For the production preview at [127.0.0.1:4180](http://127.0.0.1:4180/), run the following.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4180
```

The Vite server handles direct links to products and collections. A static preview host needs a fallback to `index.html` for these paths.

## Explore

| Page | Local path |
| --- | --- |
| Retail shopping | `/` |
| Demo sign-in | `/login` |
| Business sign-in | `/login?buyer=business` |
| Demo registration | `/signup` |
| Business estimates | `/?buyer=business` |
| Institutional requests for quotation | `/?buyer=institution` |
| New and upcoming launches | `/#launches` |
| Support centre | `/support` |
| Order tracking FAQ | `/support/track-order` |
| Product gallery and reviews | `/products/sony-wh-1000xm5` |
| Search with filters | `/search?q=Apple` |
| Full collection | `/collections/all` |
| Wishlist | `/wishlist` |
| Sample retail checkout | `/checkout` |
| Order history | `/orders` |
| Awaiting delivery | `/orders?delivery=pending` |
| Out for delivery with Delhivery | `/orders/DB-1046` |
| In transit via Shiprocket | `/orders/DB-1045` |

Retail uses the displayed unit price at every quantity. Business quotes apply volume discounts per product, starting at 5% for 2 units, 10% for 5 units and 15% for 10 units. Institutions can prepare an unpriced request for quotation.

Retail product pages show the lowest sample total for the selected quantity. Each offer is tested on its own. Only the coupon and payment pairs listed in `src/offers.ts` can combine. A payment can use either UPI or a credit card. FIRST750 can be paired with UPI on a first order of ₹10,000 or more. The coupon comes off first, then the UPI minimum, percentage and cap apply to the remaining balance. An individual offer wins a tie.

The preview assumes first-order eligibility when showing a potential coupon price. It does not verify account or payment eligibility. The offer count includes each promotion once, and the comparison also shows valid combinations. These fictional discounts never change the cart or request payment details.

### Checkout demo

Open the retail cart and select **Proceed to checkout**. An empty `/checkout` offers **Add a sample item** to try the flow with a JBL Flip 7. Use **Edit cart** to change quantities. Checkout shows sample home and office destinations. If a PIN code was saved, the home option uses it for display only.

Checkout selects the lowest sample total across the merchandise subtotal. Each discount cap applies once per cart. UPI can combine with FIRST750, credit card discounts are exclusive, and cash on delivery can use FIRST750 alone. Standard delivery is free. Express adds ₹99 after discounts. Delivery charges do not count towards offer minimums.

**Confirm demo order** shows a local summary. It sends no order or payment, leaves the cart available and does not change My orders. Refreshing the page restarts the preview. No card number, UPI ID or other payment details are requested.

Each buyer mode keeps its own basket, wishlist, recent items and optional delivery PIN code in this browser. Business and institutional forms create local text files. Contact details are excluded from browser storage. Review previews last until the page reloads.

## Demo sign-in

Guests can open **My account → Sign in** to try a fictional shopper profile straight away. Both sign-in and registration start with the standard customer flow. Business and Institutions are optional links below the main action. **My account → Log out** always returns to the standard sign-in page. **Switch profile** lets shoppers review another profile before switching.

**Create account** lets you personalise one demo profile for each account type in the current tab. Use a fictional display name and, for Business or Institutions, a fictional organisation. The demo remembers these labels after logout for the next sign-in in this tab. It never requests an email address or password for account access.

The preview keeps the active profile and its shopping data in tab storage. Logging out or switching profiles clears that profile’s saved items and delivery PIN code. Existing guest data stays separate. This is a front-end demonstration with no credentials, live customer identity or access permissions. Business sign-in does not grant administrative access.

## Launches and support

The two home page carousels show sample arrivals at Dubee. New launches link to existing products. Upcoming launches have their own previews, with no prices, pre-orders or manufacturer release dates. See `src/upcoming.ts` for product and photo sources. Both carousels support touch, previous and next buttons and independent playback. Reduced motion starts them paused.

The support centre searches local questions and keywords in `src/faq.ts`. Each answer has a shareable URL and keeps the selected shopping mode.

### Rubee, Dubee’s shopping adviser

Rubee (pronounced ROO-bee) is a practical electronics adviser who helps shoppers decide what’s worth paying for. She speaks in plain Indian English, offers a specific next step and gives the shopper room to decide. For comparisons, she starts with the intended use and budget, explains one relevant trade-off and says when the less expensive option will do. She avoids sales pressure and never claims to have checked live prices, stock or an order.

The home page shows a written tip for the current shopping mode, followed by relevant support links. Rubee covers recent prices for shoppers, cost per unit and total spend for businesses, and comparable supplier quotes for institutions. AI chat is marked as coming soon. The preview has no chat input and sends no messages.

## Business reports

Enter `/admin-console` directly in the address bar. The storefront has no link to this public, read-only demo. Anyone who knows the URL can open it. Keep the reports on sample data until authenticated, server-side access controls are in place.

Choose Overview, Sales & orders, Traffic, Customers or Products. Select a metric to change the trend chart. Date presets and custom ranges cover the last 365 days in India Standard Time. The comparison period covers the same number of days immediately before the selected dates. **Export CSV** downloads aggregate reports, including a daily breakdown and both period summaries.

The dashboard generates fictional sessions for 730 days to support year-long comparisons. These figures are independent of the six example orders in My orders and the buyer counts on product pages. No analytics beacon or live data source is connected.

- **Users with no orders** counts registered users who visited during the selected period and placed no order during it. **Never ordered** on the Customers report includes all registered accounts without an order as of the end date, even if they did not visit during the period.
- **Conversion rate** counts visits with an order as a percentage of all visits. **Gross sales** includes all orders placed, while **Net sales** excludes the value of cancelled and returned orders.

## Orders and tracking

The Orders link and My account menu open the same six fictional orders in every shopping mode. Institutions see no prices. Search by product, order number, demo tracking ID or shipping partner. The Processing tab covers orders awaiting dispatch. Shipped includes both orders on the way and those already delivered. Use the delivery filter to narrow the list.

The demo models one shipment per order. All scan times use India Standard Time and roll with the preview date. Shipment stages stay fixed so each example is available for review. Carrier names illustrate sample handoffs, and tracking IDs beginning with `DEMO-` only work in this demo. There are no requests to carrier systems. Checkout does not create orders.

Every visitor can see these examples. Keep real customer data and credentials out of this public build. Live order history will need authenticated, customer-specific access to orders and shipment events.

## Product page sample data

Buyer counts and price history use illustrative records in `src/sampleActivity.ts`. Retail shows 30-day buyer counts, rounding counts of ten or more down to one significant digit. Business shows distinct retailers and Institutions shows distinct institutions over the last seven days. These samples do not reflect actual orders or Amazon prices. Count distinct buyers per product, excluding cancellations and returns, when connecting a real order feed.

The chart covers 30, 60, 90 or 365 calendar days in India. A sample price stays in effect until the next change. Yesterday and today use the current catalog price. The average weights each day equally. Business history uses the single-unit price before volume discounts. Institutions see no prices.

## Catalogue and Shopify

The 18 demonstration products use local images. Source links for photography and product information are in `src/catalog.ts`, `src/devices.ts`, `src/gear.ts` and `src/wearables.ts`. Confirm usage rights or substitute approved supplier assets before publishing. All prices, discounts, ratings and reviews are examples. Replace these before taking orders. The original Dubee wordmark and bee mark are in `public/dubee.svg` and `public/bee.svg`.

This is a standalone React frontend for a possible headless Shopify store. It contains no Liquid theme, live store connection, authentication, checkout integration, payment handling or AWS resources. Product handles drive page URLs. A future integration can replace the local catalog in `src/catalog.ts` and cart functions in `src/session.tsx` with live products, variants and Shopify cart operations. Use store-calculated totals and a real checkout link for purchases.

## Verify

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

Alternatively, set `DUBEE_BROWSER_EXECUTABLE` to the full path of an installed Chrome executable and skip the Chromium installation. The browser tests use port 4180, check mobile and desktop pages and exercise both draft downloads. See the [testing guide](tests/README.md) for focused commands and troubleshooting.
