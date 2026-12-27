import { describe, expect, it } from 'vitest'
import { catalog } from '../catalog'
import { addDays } from './dates'
import { createDemo } from './demo'
import { channels, devices, statuses } from './model'

describe('store analytics sample', () => {
  const today = '2026-12-28'
  const { sessions, accounts } = createDemo(today)
  const joined = new Map(accounts.map(account => [account.visitor, account.joined]))
  const purchases = sessions.filter(session => session.order)

  it('covers two consecutive 365-day periods with a stable daily sample', () => {
    const days = Array.from(new Set(sessions.map(s => s.day)))
    expect(days).toEqual(Array.from({ length: 730 }, (_, i) => addDays(today, i - 729)))
    expect(sessions.slice(-100)).toEqual(createDemo(today).sessions.slice(-100))
    expect(purchases.some(s => s.day === today)).toBe(true)
    expect(purchases.some(s => s.day === addDays(today, -1))).toBe(true)
  })

  it('keeps visits, product views, carts, checkouts and orders consistent', () => {
    const products = new Map(catalog.map(p => [p.handle, p.price]))
    expect(sessions.some(s => !s.products.length)).toBe(true)
    expect(sessions.every(s =>
      s.views >= Math.max(1, s.products.length) &&
      s.products.length === new Set(s.products).size &&
      s.products.every(handle => products.has(handle)) &&
      (!s.cart || s.products.length > 0) &&
      (!s.checkout || s.cart) &&
      (!s.order || s.checkout)
    )).toBe(true)
    expect(purchases.every(({order, products: viewed}) =>
      order && viewed.includes(order.handle) && order.unitPrice === products.get(order.handle) &&
      Number.isInteger(order.quantity) && order.quantity > 0
    )).toBe(true)
  })

  it('includes guests, registered non-buyers and repeat buyers without duplicate registrations', () => {
    const buyers = new Set(purchases.map(s => s.visitor))
    expect(joined.size).toBe(accounts.length)
    expect(sessions.some(s => !joined.has(s.visitor))).toBe(true)
    expect(accounts.some(a => !buyers.has(a.visitor))).toBe(true)
    expect(buyers.size).toBeLessThan(purchases.length)
    expect(purchases.every(s => joined.has(s.visitor) && joined.get(s.visitor)! <= s.day)).toBe(true)
  })

  it('spans the reporting dimensions and keeps new orders out of historical returns', () => {
    expect(new Set(sessions.map(s => s.channel))).toEqual(new Set(channels))
    expect(new Set(sessions.map(s => s.device))).toEqual(new Set(devices))
    expect(new Set(purchases.map(s => s.order!.status))).toEqual(new Set(statuses))
    expect(purchases.filter(s => s.day === today).every(s =>
      ['Processing', 'Cancelled'].includes(s.order!.status)
    )).toBe(true)
  })
})
