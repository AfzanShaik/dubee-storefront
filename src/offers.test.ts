import { describe, expect, it } from 'vitest'
import { byHandle, sony } from './catalog'
import { offerOptions, sampleOffers, sampleRules } from './offers'

describe('Best sample price', () => {
  it.each([
    [1000, true], [9000, true], [9250, true], [9250.01, false], [10000, false],
  ] as const)('rechecks a ₹%s UPI minimum on the ₹9,250 balance', (minimum, allowed) => {
    const rules = sampleRules.map(rule => rule.id === 'upi' ? {...rule, minimum} : rule)
    const options = offerOptions(10000, rules)
    expect(options.some(option => option.id === 'combined')).toBe(allowed)
    expect(options[0].total).toBe(allowed ? 8787.50 : 9000)
    // When the combination fails, UPI alone still qualifies on the original price.
    expect(options.find(option => option.id === 'upi')?.total).toBe(9500)
    expect(options.find(option => option.id === 'welcome')?.total).toBe(9250)
  })

  it('checks the coupon against the original price and the payment against the balance', () => {
    const rules = sampleRules.map(rule => rule.id === 'welcome' ? {...rule, minimum:9000} : rule)
    expect(offerOptions(8999.99, rules).some(option => option.id === 'combined')).toBe(false)
    expect(offerOptions(9000, rules)[0]).toMatchObject({
      coupon: {total:8250}, payment: {saving:412.5}, total:7837.5,
    })
  })

  it('drops the UPI discount if a ₹750 coupon takes a ₹1,000 item below the ₹1,000 minimum', () => {
    const rules = sampleRules.map(rule => rule.id === 'card' ? rule : {...rule, minimum:1000})
    const options = offerOptions(1000, rules)
    expect(options.map(option => [option.id, option.total])).toEqual([['welcome', 250], ['upi', 950]])
  })

  it('applies the UPI percentage to the remaining balance and rounds to paise', () => {
    expect(offerOptions(10000)[0]).toMatchObject({
      coupon: {total:9250}, payment: {saving:462.5}, saving:1212.5, total:8787.5,
    })
    expect(offerOptions(10000.10)[0]).toMatchObject({saving:1212.51, total:8787.59})
    expect(offerOptions(byHandle('logitech-mx-keys-s')!.price)[0]).toMatchObject({
      payment: {saving:487}, saving:1237, total:9253,
    })
  })

  it('compares the permitted pair against each single offer, with no card pairing', () => {
    const options = offerOptions(byHandle('jbl-flip-7')!.price)
    expect(options.map(option => option.id)).toEqual(['combined', 'card', 'welcome', 'upi'])
    expect(options[0]).toMatchObject({
      coupon: {id:'welcome', saving:750}, payment: {id:'upi', saving:500},
      saving:1250, total:10749,
    })
    expect(options[1]).toMatchObject({saving:1199.9, total:10799.1})
  })

  it('does not combine UPI with a card when the coupon minimum is not met', () => {
    const options = offerOptions(9999.99)
    expect(options.map(option => option.id)).toEqual(['card', 'upi'])
    expect(options[0].total).toBe(8999.99)
  })

  it('compares the eligible totals again when the quantity changes', () => {
    const unit = byHandle('sony-dualsense-white')!.price
    expect(offerOptions(unit)[0]).toMatchObject({id:'card', total:5211})
    expect(offerOptions(unit * 2)[0]).toMatchObject({id:'combined', total:10330})
    expect(offerOptions(unit * 3)[0]).toMatchObject({id:'card', total:15633})
    expect(offerOptions(unit * 6)[0]).toMatchObject({id:'card', total:31740})
  })

  it('prefers a single discount on a tie and never invents an offer', () => {
    expect(offerOptions(12500).slice(0,2).map(option => option.id)).toEqual(['card','combined'])
    expect(offerOptions(1999.99)).toEqual([])
    expect(offerOptions(NaN)).toEqual([])
  })
})

describe('Sample retail offers', () => {
  it('compares independent discounts against the same catalogue price, largest saving first', () => {
    expect(sampleOffers(sony.price)).toEqual([
      { id: 'card', rate: 10, cap: 3000, minimum: 5000, saving: 2299, total: 20691 },
      { id: 'welcome', rate: 0, cap: 750, minimum: 10000, saving: 750, total: 22240 },
      { id: 'upi', rate: 5, cap: 500, minimum: 2000, saving: 500, total: 22490 },
    ])
  })

  it('checks each minimum against the selected subtotal', () => {
    const ids = (subtotal: number) => sampleOffers(subtotal).map(offer => offer.id)
    expect(ids(1999.99)).toEqual([])
    expect(ids(2000)).toEqual(['upi'])
    expect(ids(4999.99)).toEqual(['upi'])
    expect(ids(5000)).toEqual(['card', 'upi'])
    expect(ids(9999.99)).toEqual(['card', 'upi'])
    expect(ids(10000)).toEqual(['card', 'welcome', 'upi'])
  })

  it('recalculates savings and caps each offer once across multiple units', () => {
    const unit = byHandle('sony-dualsense-white')!.price
    const savings = (count: number) => sampleOffers(unit * count).map(offer => offer.saving)
    expect(savings(1)).toEqual([579, 289.5])
    expect(savings(2)).toEqual([1158, 750, 500])
    expect(savings(6)).toEqual([3000, 750, 500])
  })

  it('rounds the discount to the nearest paise before subtracting it', () => {
    expect(sampleOffers(5000.05)[0]).toMatchObject({ saving: 500.01, total: 4500.04 })
  })

  it.each([0, -1, NaN, Infinity, Number.MAX_VALUE])('rejects invalid subtotals such as %s', subtotal => {
    expect(sampleOffers(subtotal)).toEqual([])
  })
})
