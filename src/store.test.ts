import { expect, describe, it } from 'vitest'
import { buyerFrom, buyerUrl, selectProducts, calcLine, readBasket, draft, money, related } from './store'
import type { Product } from './types'

const audio: Product = {
  handle: 'sony-wh-1000xm5', title: 'Sony WH-1000XM5', brand: 'Sony', category: 'Audio',
  price: 22990, compareAt: 34990, rating: 4.7, reviewCount: 91,
  color: 'Black', images: [], description: 'Wireless over-ear headphones.', specs: { Driver: '30 mm' },
}
const buds: Product = { ...audio, handle: 'buds', title: 'AirPods', brand: 'Apple', price: 9999, rating: 4.4 }
const phone: Product = { ...audio, handle: 'phone', title: 'Galaxy S24', brand: 'Samsung', category: 'Mobiles', price: 62000, compareAt: 64000, description: '' }
const products = [audio, phone, buds]

it('shows both paise digits only when a price has a fractional part', () => {
  expect(money(5500.5)).toBe('₹5,500.50')
  expect(money(2500.05)).toBe('₹2,500.05')
  expect(money(149900)).toBe('₹1,49,900')
})

describe('buyer-specific navigation', () => {
  it('opens in Retail by default, including for unknown modes', () => {
    expect(buyerFrom('')).toBe('personal')
    expect(buyerFrom('?buyer=bad')).toBe('personal')
    expect(buyerFrom('?buyer=institution')).toBe('institution')
  })
  it('retains the search context and uses clean Retail links', () => {
    expect(buyerUrl('/search?q=air', 'business')).toBe('/search?q=air&buyer=business')
    expect(buyerUrl('/search?q=air&buyer=business', 'personal')).toBe('/search?q=air')
  })
})

describe('product discovery', () => {
  const results = (query: string) => selectProducts(products, new URLSearchParams(query))
  it('ignores punctuation and word order when matching model or product type', () => {
    expect(results('q=WH1000xm5+SONY')).toEqual([audio])
    expect(results('q=headphones&sort=low')).toEqual([buds, audio])
    expect(results('q=smartphone')).toEqual([phone])
    expect(results('q=air&brand=Sony')).toEqual([])
  })
  it('handles multiple filters and sorting without mutating the catalog', () => {
    expect(results('brand=Sony&brand=Apple&sort=rating')).toEqual([audio, buds])
    expect(results('max=20000&category=Audio')).toEqual([buds])
    expect(results('category=Audio&stars=4.5')).toEqual([audio])
    expect(results('sort=high')[0]).toBe(phone)
    expect(products[0]).toBe(audio)
  })
  it('selects other products from the same department first', () => {
    expect(related(products, audio)[0]).toBe(buds)
    expect(related(products, audio)).not.toContain(audio)
  })
})

describe('volume pricing and draft orders', () => {
  it.each([[1,0], [2,5], [4,5], [5,10], [9,10], [10,15]])('prices %i business units at %i percent off', (count, rate) => {
    expect(calcLine(buds, count, 'business')).toMatchObject({ rate, total: (9999 * count * (100 - rate)) / 100 })
  })
  it.each([2, 5, 10, 999])('keeps the listed Retail price for all %i units', quantity => {
    expect(calcLine(buds, quantity, buyerFrom(''))).toMatchObject({
      rate: 0, saving: 0, total: buds.price * quantity,
    })
  })
  it('keeps business discounts out of institutional shortlists', () => {
    expect(calcLine(audio, 10, 'institution')).toMatchObject({rate: 0, saving: 0})
  })
  it('only reads known, valid quantities from storage', () => {
    expect(readBasket('broken', products)).toEqual({})
    expect(readBasket('{"phone":0,"bad":4,"buds":3.1,"sony-wh-1000xm5":2}', products)).toEqual({ 'sony-wh-1000xm5': 2 })
  })
  it('includes estimates for businesses and leaves prices out of RFQs', () => {
    const estimate = draft('business', 'Dubee', [calcLine(audio, 2, 'business')])
    expect(estimate).toContain('Bulk order estimate')
    expect(estimate).toContain('5% bulk discount')
    expect(estimate).toContain('₹43,681')
    expect(draft('business', 'Dubee', [calcLine(audio, 1, 'business')])).not.toContain('0%')
    const rfq = draft('institution', 'School', [calcLine(audio, 2, 'institution')])
    expect(rfq).toContain('Request for quotation (RFQ)')
    expect(rfq).toContain('Sony WH-1000XM5')
    expect(rfq).not.toContain('₹')
  })
})
