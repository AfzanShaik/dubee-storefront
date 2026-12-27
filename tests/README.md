# Verifying Dubee changes

Run commands from the [storefront root](../README.md), beside [package.json](../package.json). Use Node 24 as pinned in [.node-version](../.node-version). For a fresh checkout, install the locked dependencies with `npm ci`.

## Pick the smallest useful check

Vitest discovers `*.test.ts` within `src`. Playwright exercises `*.spec.ts` in this directory against a production build. Start with a failing case for the new behaviour. Keep rules in unit tests and use browser checks to verify what a shopper actually sees.

| Change | Vitest files under `src` | Browser coverage |
| --- | --- | --- |
| Product records, images, search and filters | [catalog](../src/catalog.test.ts), [store](../src/store.test.ts) | [Browse](browse.spec.ts), [Product](product.spec.ts) |
| Launches, Rubee and support | [faq](../src/faq.test.ts), [activity](../src/activity.test.ts) | [Discovery](discovery.spec.ts) |
| Purchase counts, price history and touch charts | [activity](../src/activity.test.ts) | [Insights](insights.spec.ts) |
| Promotions, coupons and checkout | [offers](../src/offers.test.ts), [checkout pricing](../src/checkoutPricing.test.ts) | [Offers](offers.spec.ts), [Checkout](checkout.spec.ts) |
| Basket, retail quantities, business tiers and RFQ files | [store](../src/store.test.ts) | [Product](product.spec.ts), [Checkout](checkout.spec.ts) |
| Guest data, demo sign-in and logout | [store](../src/store.test.ts) covers buyer URLs | [Login](login.spec.ts), [Browse](browse.spec.ts) |
| Fulfilment, delivery filters and tracking | [orders](../src/orders.test.ts) | [Orders](orders.spec.ts) |
| Console metrics, charts and exports | [report](../src/admin/report.test.ts), [demo](../src/admin/demo.test.ts), [export](../src/admin/export.test.ts) | [Admin](admin.spec.ts) |

## Run a focused case

For example, when changing the price shown on a product and at checkout, use these checks.

```sh
npx vitest run src/offers.test.ts src/checkoutPricing.test.ts
npm run test:e2e -- tests/offers.spec.ts tests/checkout.spec.ts
```

For a subset of unit tests, call Vitest directly. The package’s `npm test` script already passes `src`, so appending file names to it still selects the entire source tree.

The browser suite needs Chromium. Install it once with `npx playwright install chromium` or point `DUBEE_BROWSER_EXECUTABLE` to a local Chrome executable. For a typical Windows installation, set the variable in the current PowerShell session.

```powershell
$env:DUBEE_BROWSER_EXECUTABLE = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
```

## Run the full suite

```sh
npm test
npm run test:e2e
```

[The scripts](../package.json) run TypeScript and Vite before Playwright. When no browser checks are needed, `npm run build` runs that build by itself. Calling `npx playwright test` directly assumes an up-to-date `dist/`.

[Playwright configuration](../playwright.config.ts) uses `http://127.0.0.1:4180` and can reuse an existing server outside CI. Make sure that address serves **this** checkout. If a stale page passes or a new control is missing, verify the server and rebuild before debugging the selector. A failed test retains a trace. Open it with `npx playwright show-trace <path-to-trace.zip>` using the path printed by the runner.

## Review a feature before handoff

- For a rule change, check an ordinary case, a boundary and a disallowed case. Derive expected amounts independently. The [pricing examples](../docs/pricing/README.md) show when the cheapest option changes with quantity.
- For a UI change, exercise the real action by accessible name. Prefer role, name or label selectors. Check one direct URL and the path from the preceding screen. Use a clean context when comparing guest and demo profiles.
- Inspect the affected area at desktop size and at 320 or 390 pixels. Verify long names, Indian currency formatting, visible tap targets, no sideways scrolling and no overlapping floating controls. Check keyboard focus and Escape for dialogs. For animated controls, exercise reduced motion.
- For shared components, compare Shop, Business and Institutions. Inspect preview files for the same audience rules as the page. No live order or payment should leave the sample checkout.
- For documentation changes, resolve relative links, check commands against the package scripts and keep internal Markdown out of `public/` and `dist/`. No Cloudflare deployment is needed to make repository documentation available to contributors.
