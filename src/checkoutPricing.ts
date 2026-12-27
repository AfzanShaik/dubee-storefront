import { offerOptions } from './offers'

export type PaymentMethod = 'upi' | 'card' | 'cod'
type Selection = { method: PaymentMethod, useCoupon: boolean }

export function checkoutPricing(subtotal: number, selection?: Selection) {
  const options = offerOptions(subtotal)
  const coupon = options.find(offer => offer.id === 'welcome')
  const card = options.find(offer => offer.id === 'card')
  const upi = options.find(offer => offer.id === 'upi')
  // Options are already sorted by total. The coupon alone may beat UPI if they cannot combine.
  const bestUpi = options.find(offer =>
    offer.id === 'upi' || offer.id === 'welcome' || (offer.id === 'combined' && offer.payment.id === 'upi'))

  const choices: Record<PaymentMethod, { saving: number, canUseCoupon: boolean }> = {
    upi: { saving: bestUpi?.saving ?? 0, canUseCoupon: !!coupon },
    card: { saving: card?.saving ?? 0, canUseCoupon: false },
    cod: { saving: coupon?.saving ?? 0, canUseCoupon: !!coupon },
  }
  const method = selection?.method ?? (options[0]?.id === 'card' ? 'card' : 'upi')
  const useCoupon = selection?.useCoupon ?? true
  const selected = {
    upi: useCoupon ? bestUpi : upi,
    card,
    cod: useCoupon ? coupon : undefined,
  }[method]

  const appliedCoupon = selected?.id === 'combined' ? selected.coupon : selected?.id === 'welcome' ? selected : undefined
  const payment = selected?.id === 'combined' ? selected.payment : selected?.id === 'welcome' ? undefined : selected
  return {
    method,
    couponApplied: !!appliedCoupon,
    couponSaving: appliedCoupon?.saving ?? 0,
    paymentSaving: payment?.saving ?? 0,
    total: selected?.total ?? subtotal,
    choices,
  }
}
