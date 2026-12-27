type PaymentId = 'card' | 'upi'
type CouponId = 'welcome'

type OfferRule = {
  id: PaymentId | CouponId
  rate: number
  cap: number
  minimum: number
}

export type SampleOffer = OfferRule & { saving: number, total: number }
export type OfferOption = SampleOffer | {
  id: 'combined'
  coupon: SampleOffer
  payment: SampleOffer
  saving: number
  total: number
}

// Sample terms in rupees. Stable sorting keeps card offers first on ties.
export const sampleRules: readonly OfferRule[] = [
  { id: 'card', rate: 10, cap: 3000, minimum: 5000 },
  { id: 'upi', rate: 5, cap: 500, minimum: 2000 },
  { id: 'welcome', rate: 0, cap: 750, minimum: 10000 },
]

// Only listed pairs can be combined. A pair can never have two payment methods.
const combinations: readonly { coupon: CouponId, payment: PaymentId }[] = [
  { coupon: 'welcome', payment: 'upi' },
]

const toPaise = (amount: number) => Math.round(amount * 100)

function applyOffer(rule: OfferRule, amount: number): SampleOffer | undefined {
  const paise = toPaise(amount)
  if (!Number.isSafeInteger(paise) || paise <= 0 || paise < toPaise(rule.minimum)) return
  const cap = Math.min(paise, toPaise(rule.cap))
  const saving = rule.rate ? Math.min(cap, Math.round(paise * rule.rate / 100)) : cap
  return { ...rule, saving: saving / 100, total: (paise - saving) / 100 }
}

export function sampleOffers(subtotal: number, rules = sampleRules): SampleOffer[] {
  return rules.map(rule => applyOffer(rule, subtotal))
    .filter(offer => offer !== undefined)
    .sort((a, b) => a.total - b.total)
}

export function offerOptions(subtotal: number, rules = sampleRules): OfferOption[] {
  const singles = sampleOffers(subtotal, rules)
  const options: OfferOption[] = [...singles]
  for (const pair of combinations) {
    const coupon = singles.find(offer => offer.id === pair.coupon)
    const rule = rules.find(offer => offer.id === pair.payment)
    if (!coupon || !rule) continue

    // Both the payment minimum and percentage apply to the post-coupon balance.
    const payment = applyOffer(rule, coupon.total)
    if (!payment) continue
    const saving = (toPaise(subtotal) - toPaise(payment.total)) / 100
    options.push({ id: 'combined', coupon, payment, saving, total: payment.total })
  }
  // Stable sorting puts single offers first for equal totals.
  return options.sort((a, b) => a.total - b.total)
}
