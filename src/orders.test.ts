import { describe, expect, it } from 'vitest'
import { byHandle } from './catalog'
import { demoOrders, filterOrders, orderTotal, orderStage, isFulfilled, orderDate, stageNames } from './orders'

const now = Date.parse('2026-12-31T18:47:00Z')
const orders = demoOrders(now)
const byId = (id: string) => orders.find(order => order.id === id)!

describe('order history', () => {
  it('shows orders on the way before completed deliveries', () => {
    expect(orders).toHaveLength(6)
    expect(new Set(orders.map(order => order.id)).size).toBe(6)
    expect(orders[0].id).toBe('DB-1046')
    expect(orders.slice(-2).every(order => orderStage(order) === 'delivered')).toBe(true)
  })
  it('distinguishes handoff from delivery, including when a courier is already assigned', () => {
    expect(filterOrders(orders, 'unfulfilled', 'all', '').map(o => o.id).sort()).toEqual(['DB-1047','DB-1048'])
    expect(filterOrders(orders, 'fulfilled', 'pending', '').map(o => o.id).sort()).toEqual(['DB-1045','DB-1046'])
    expect(filterOrders(orders, 'all', 'pending', '')).toHaveLength(4)
    expect(filterOrders(orders, 'all', 'delivered', '')).toHaveLength(2)
    expect(isFulfilled(byId('DB-1047'))).toBe(false)
    expect(byId('DB-1047').courier).toBeTruthy()
    expect(byId('DB-1048').courier).toBeUndefined()
  })
  it('combines filters with partial product, carrier, order or shipment searches', () => {
    const lookup = (search: string) => filterOrders(orders, 'all', 'all', search)
    expect(lookup(' #db-1046 ')).toEqual([byId('DB-1046')])
    expect(lookup('sony wh1000xm5')).toContain(byId('DB-1046'))
    expect(lookup('DElhivery')).toContain(byId('DB-1046'))
    expect(lookup('shiprocket')).toContain(byId('DB-1045'))
    expect(lookup(byId('DB-1045').trackingId!)).toEqual([byId('DB-1045')])
    expect(filterOrders(orders, 'unfulfilled','all','DB-1046')).toHaveLength(0)
  })
  it('adds up the purchase amounts for a multi-item order', () => {
    const items = [{handle:'sony-wh-1000xm5', quantity:2, unitPrice:100}, {handle:'apple-iphone-16', quantity:1, unitPrice:250}]
    expect(orderTotal(items)).toBe(450)
    expect(orders.some(order => order.items.length > 1)).toBe(true)
  })
  it('uses India dates across midnight and year boundaries', () => {
    expect(orderDate(now)).toMatch(/1 Jan 2027/)
    expect(orderDate(now - 3600000)).toBe('31 Dec 2026')
  })
  it.each(orders)('keeps the tracking history for $id internally consistent', order => {
    expect(order.items.length).toBeGreaterThan(0)
    for (const item of order.items) {
      expect(byHandle(item.handle)).toBeDefined()
      expect(item.quantity).toBeGreaterThan(0)
      expect(item.unitPrice).toBeGreaterThan(0)
    }
    expect(order.events[0].stage).toBe('placed')
    order.events.forEach((event,i) => {
      expect(event.time).toBeLessThanOrEqual(now)
      expect(stageNames[event.stage]).toBeTruthy()
      if (i) expect(event.time).toBeGreaterThan(order.events[i-1].time)
    })
    if (isFulfilled(order)) {
      expect(order.trackingId).toMatch(/^DEMO-/)
      expect(order.courier).toBeTruthy()
    } else expect(order.trackingId).toBeUndefined()
    if (orderStage(order) === 'delivered') expect(order.estimatedAt).toBeUndefined()
    else expect(order.estimatedAt).toBeGreaterThan(now)
  })
})
