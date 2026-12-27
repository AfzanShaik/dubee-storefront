import { afterEach, describe, expect, it, vi } from 'vitest'
import { byHandle } from './catalog'
import { checkoutPricing } from './checkoutPricing'
import * as offers from './offers'

describe('Retail checkout pricing', () => {
  afterEach(() => { vi.restoreAllMocks() })

  it('defaults to UPI without inventing an offer below the first minimum', () => {
    expect(checkoutPricing(1999.99)).toEqual({
      method: 'upi', couponApplied: false, couponSaving: 0, paymentSaving: 0, total: 1999.99,
      choices: {
        upi: { saving: 0, canUseCoupon: false },
        card: { saving: 0, canUseCoupon: false },
        cod: { saving: 0, canUseCoupon: false },
      },
    })
  })

  it.each([
    [2000, 'upi', 1900], [4999.99, 'upi', 4749.99], [5000, 'card', 4500],
    [9999.99, 'card', 8999.99], [10000, 'upi', 8787.5], [12500, 'card', 11250],
  ] as const)('matches product pricing at ₹%s including the single-offer tie', (subtotal, method, total) => {
    expect(checkoutPricing(subtotal)).toMatchObject({ method, total })
  })

  it('splits the coupon and post-coupon UPI saving to the paise', () => {
    expect(checkoutPricing(10000.10)).toEqual({
      method: 'upi', couponApplied: true, couponSaving: 750, paymentSaving: 462.51, total: 8787.59,
      choices: {
        upi: { saving: 1212.51, canUseCoupon: true },
        card: { saving: 1000.01, canUseCoupon: false },
        cod: { saving: 750, canUseCoupon: true },
      },
    })
  })

  it('respects the selected method even when a different choice costs less', () => {
    expect(checkoutPricing(10490, { method: 'card', useCoupon: true })).toMatchObject({
      method: 'card', couponApplied: false, couponSaving: 0, paymentSaving: 1049, total: 9441,
    })
    expect(checkoutPricing(22990, { method: 'upi', useCoupon: true })).toMatchObject({
      method: 'upi', couponApplied: true, couponSaving: 750, paymentSaving: 500, total: 21740,
    })
  })

  it('recalculates UPI on the full amount when the coupon is removed', () => {
    expect(checkoutPricing(10490, { method: 'upi', useCoupon: false })).toMatchObject({
      method: 'upi', couponApplied: false, couponSaving: 0, paymentSaving: 500, total: 9990,
      choices: { upi: { saving: 1237, canUseCoupon: true } },
    })
  })

  it('supports a standalone welcome coupon for cash on delivery without a payment discount', () => {
    expect(checkoutPricing(10490, { method: 'cod', useCoupon: true })).toMatchObject({
      method: 'cod', couponApplied: true, couponSaving: 750, paymentSaving: 0, total: 9740,
    })
    expect(checkoutPricing(10490, { method: 'cod', useCoupon: false }).total).toBe(10490)
    expect(checkoutPricing(9999, { method: 'cod', useCoupon: true })).toMatchObject({
      couponApplied: false, total: 9999,
    })
  })

  it('changes the best method with quantity and caps each discount once across the basket', () => {
    const unit = byHandle('sony-dualsense-white')!.price
    expect(checkoutPricing(unit)).toMatchObject({ method: 'card', total: 5211 })
    expect(checkoutPricing(2 * unit)).toMatchObject({ method: 'upi', total: 10330 })
    expect(checkoutPricing(3 * unit)).toMatchObject({ method: 'card', total: 15633 })
    expect(checkoutPricing(2 * unit + 22990)).toMatchObject({
      method: 'card', total: 31570, choices: { upi: { saving: 1250 }, card: { saving: 3000 } },
    })
  })

  it('uses only the better single offer when the coupon takes UPI below its minimum', () => {
    const rules = offers.sampleRules.map(rule => rule.id === 'upi' ? { ...rule, minimum: 9500 } : rule)
    const options = offers.offerOptions(10000, rules)
    vi.spyOn(offers, 'offerOptions').mockReturnValue(options)
    expect(checkoutPricing(10000, { method: 'upi', useCoupon: true })).toMatchObject({
      couponApplied: true, couponSaving: 750, paymentSaving: 0, total: 9250,
      choices: { upi: { saving: 750, canUseCoupon: true } },
    })
    expect(checkoutPricing(10000, { method: 'upi', useCoupon: false }).total).toBe(9500)
  })
})
