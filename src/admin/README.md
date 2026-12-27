# Dubee analytics console

[main.tsx](../main.tsx) loads [Console.tsx](Console.tsx) directly for `/admin-console` and `/admin-console/`. Keep this route out of storefront navigation, search and account menus. Anyone with the URL can view and export the data. Demo profiles grant no administrative privileges. Keep the **Sample data** label and use fictional records until a server enforces access to real reports.

## Follow a number from source to screen

1. [model.ts](model.ts) defines sessions, accounts and orders. [demo.ts](demo.ts) generates 730 days from the [catalogue](../catalog.ts) so a full year can be compared with the previous year. A session can contain one order for one product with multiple units. Storefront visits, demo checkout, My orders and product buyer counts do not feed these reports.
2. [dates.ts](dates.ts) derives the calendar day in India Standard Time. The console captures today when it loads. Reload after midnight to advance the sample. The date picker accepts both endpoints within the latest 365 days. The comparison ends the day before the selection and spans the same number of days.
3. [report.ts](report.ts) builds each period separately. It looks back through the available history for registrations and first purchases before filtering sessions to the selected dates. Filtering the input first would misclassify returning buyers.
4. [Trend.tsx](Trend.tsx) uses `groupTrend` to recalculate each interval from sessions. Buckets of 1, 7 or 30 days start at the selected date and keep any shorter final bucket. A shopper who visits two days counts once in the period and once on each day. Never sum daily unique counts or average daily conversion rates to build a period total.

## Metric definitions

| Measure | Counting rule |
| --- | --- |
| Visits and visitors | Visits count sessions. Visitors count distinct visitor IDs, including guests. Product visits count sessions viewing at least one product. One session can contribute to several product rows. |
| Conversion | Orders divided by visits, expressed as a percentage. Each product uses visits that viewed its handle. Every funnel stage uses all visits as its denominator. |
| Users with no orders | Distinct users registered by the day of a visit who visited during the period and placed no order during it. A buyer from an earlier period can qualify. |
| Never ordered | Accounts registered by the end date with no order in the available history through that date. No visit during the period is required. Registrations use the account creation day. |
| First-time and returning buyers | Each buyer counts once. The first recorded order falls inside the period for a first-time buyer and before it for a returning buyer. |
| Sales and orders | Gross sales sum quantity times unit price in INR. Orders, units and gross sales include cancelled and returned purchases. Net sales remove both. Average order value rounds gross sales divided by orders to whole rupees. |
| Fulfilment | Group by placement date using the latest sample status. Cancellation rate divides cancellations by all orders. Return rate divides returns by shipped orders, including those in transit, delivered or returned. |

## Extend a report

- Start with a small fixture in [report.test.ts](report.test.ts). Include repeated visitors, an earlier order and an empty interval. Add source fields to the model and generator only when needed, then check [demo.test.ts](demo.test.ts).
- Calculate the measure in `metricsFor` for session metrics or `buildReport` for account snapshots. Register scorecards and formatting in [metrics.ts](metrics.ts). Update the guide in [Controls.tsx](Controls.tsx) and the relevant table or chart in [Breakdowns.tsx](Breakdowns.tsx) or [Trend.tsx](Trend.tsx). Scope layout changes in [console.css](console.css).
- [export.ts](export.ts) writes both summaries and the current period’s daily and segment rows. Product search, sorting and chart grouping do not narrow the export. Keep one header, numeric INR and percentage values, escaped titles and aggregate rows only. Leave unavailable measures blank and preserve measured zeroes. Check [export.test.ts](export.test.ts).

## Focused checks

From the [storefront root](../../README.md), after installing the project dependencies and setting up Chromium, run both checks.

```sh
npx vitest run src/admin
npm run test:e2e -- tests/admin.spec.ts
```

[Browser tests](../../tests/admin.spec.ts) cover direct access, the absence of storefront links, date validation, downloads, keyboard chart navigation, product search and narrow screens.
