# Prices, offers and checkout

[Source map](../../src/README.md) · [Testing](../../tests/README.md)

A change to a price label can affect four different amounts. Identify which one the shopper is asking about before editing.

| Amount | Calculation and display |
| --- | --- |
| Catalogue price and markdown | [store.ts](../../src/store.ts) formats INR and computes the percentage against `compareAt`. [Products.tsx](../../src/Products.tsx) renders the unit price. A markdown is already reflected in `price`. |
| Lowest sample price | [ProductOffers.tsx](../../src/ProductOffers.tsx) passes the unit price times the selected quantity to `offerOptions` in [offers.ts](../../src/offers.ts). “As low as” is the lowest eligible total for that selection. The potential first-order saving is illustrative. |
| Retail cart and checkout | [Panels.tsx](../../src/Panels.tsx) shows the cart before payment discounts. [checkoutPricing.ts](../../src/checkoutPricing.ts) compares the full merchandise subtotal once. [Checkout.tsx](../../src/Checkout.tsx) adds delivery afterwards and uses the resulting total for the sample confirmation. |
| Business estimate and institutional shortlist | [store.ts](../../src/store.ts) applies volume tiers per product via `calcLine`. `draft` creates a priced Business estimate or an unpriced institutional RFQ. Neither path takes retail payment offers. |

## Work through the offer order

1. Evaluate each standalone promotion against the merchandise subtotal. Compare monetary values in paise. Apply a percentage to its eligible base, round the discount to paise and cap it once.
2. Only evaluate coupon and payment pairs listed in `combinations`. Credit card and UPI cannot be combined. Check the coupon minimum on the initial subtotal, subtract it, then check the payment minimum on the remaining balance. If the pair fails, retain the standalone choices.
3. Sort by payable amount. Prefer a single offer in a tie. The displayed count is the number of underlying offers. The comparison can include extra rows for valid combinations.
4. At checkout, respect an explicit payment choice and coupon removal. FIRST750 can accompany UPI or stand alone on cash on delivery. The credit card discount is exclusive. Standard delivery adds nothing and express adds ₹99 after discounts.

## Regression examples

The first four examples use the current fictional rules and free delivery. The last example deliberately changes a rule in a test. At the current ₹2,000 UPI minimum, FIRST750 always leaves enough for UPI because the coupon starts at ₹10,000.

| Selection | Expected result |
| --- | --- |
| JBL Flip 7 at ₹11,999 | FIRST750 leaves ₹11,249. UPI saves a capped ₹500. The ₹10,749 combination beats ₹10,799.10 by card. |
| MX Keys S at ₹10,490 | FIRST750 leaves ₹9,740. UPI saves ₹487. The result is ₹9,253. Computing 5% on the original price would be wrong. |
| Two DualSense controllers at ₹5,790 each | The ₹11,580 subtotal becomes ₹10,330 with FIRST750 and UPI. At three units the credit card wins at ₹15,633. |
| A ₹12,500 subtotal | Both paths save ₹1,250. The card appears first. |
| Test only · Set the UPI minimum to ₹10,000 on a ₹10,000 subtotal | FIRST750 leaves ₹9,250. The pair fails. The card wins at ₹9,000, while UPI alone remains eligible at ₹9,500. A minimum of exactly ₹9,250 would permit the pair. |

To investigate differing totals, first compare the same quantity in an otherwise empty cart, keep standard delivery and use the suggested payment method. Then vary the cart contents, method, coupon and delivery one at a time. A product’s best potential total and a shopper’s actual selection can legitimately differ.

## Change a rule safely

Start in [offers.test.ts](../../src/offers.test.ts) with a failing amount just below, at and just above the threshold. If a new offer changes available payment methods or how a coupon can be removed, extend [checkoutPricing.test.ts](../../src/checkoutPricing.test.ts). Check the quantity transition, mixed cart, tax wording and shipping amount in [offers.spec.ts](../../tests/offers.spec.ts) and [checkout.spec.ts](../../tests/checkout.spec.ts). Keep [help text](../../src/faq.ts) aligned with the actual outcome.

```sh
npx vitest run src/offers.test.ts src/checkoutPricing.test.ts src/store.test.ts
npm run test:e2e -- tests/offers.spec.ts tests/checkout.spec.ts tests/product.spec.ts
```

The preview does not verify first-order eligibility, submit orders or charge anyone. If live checkout is introduced, obtain the final price and confirmed eligibility from the commerce service.
