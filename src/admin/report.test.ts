import { expect, describe, it } from 'vitest'
import { addDays, dayCount, comparisonRange, presetRange, indiaToday } from './dates'
import { buildReport, groupTrend, metricsFor, ratio } from './report'
import type { DataSet, Session, Order } from './model'

const range = { start:'2026-01-01', end:'2026-01-03' }
const handle = 'sony-wh-1000xm5'
function visit(day: string, visitor: number, status?: Order['status']): Session {
  return {day, visitor, channel:'Direct', device:'Mobile', views:3, products:[handle],
    cart:true, checkout:!!status, order:status && {handle, quantity:2, unitPrice:1250, status}}
}
const data: DataSet = {
  accounts:[1,2,3,4,5].map(visitor => ({visitor,joined:visitor===5?'2026-01-05':'2025-12-01'})),
  sessions:[
    visit('2025-12-15',1,'Delivered'), visit('2025-12-20',2,'Delivered'),
    visit(range.start,1,'Returned'), visit(range.start,1,'Delivered'), visit(range.start,2), visit(range.start,2),
    visit(range.end,3,'Cancelled'), visit(range.end,4), visit(range.end,20),
    visit('2026-01-05',4,'Delivered'),
  ],
}

describe('India reporting periods', () => {
  it('compares adjacent, inclusive calendar periods across a leap year', () => {
    const feb = presetRange('previous','2024-03-16')
    expect(feb).toEqual({ start:'2024-02-01', end:'2024-02-29' })
    expect(dayCount(feb)).toBe(29)
    expect(comparisonRange(feb)).toEqual({ start:'2024-01-03',end:'2024-01-31' })
    expect(dayCount(presetRange('quarter',range.end))).toBe(90)
    expect(indiaToday(Date.parse('2025-12-31T18:40Z'))).toBe(range.start)
    expect(addDays(range.start,-1)).toBe('2025-12-31')
  })
})

describe('store reports', () => {
  it('counts distinct registered visitors with no order separately from lifetime non-buyers', () => {
    const report = buildReport(data,range)
    expect(report.total).toMatchObject({visits:7, visitors:5, pageViews:21, users:4, buyers:2,
      noOrders:2, newBuyers:1, returning:1, signups:0})
    expect(report.registered).toBe(4)
    expect(report.neverOrdered).toBe(1)
    const before = buildReport(data, {start:'2025-12-01', end:'2025-12-31'})
    expect(before.neverOrdered).toBe(2)
    expect(before.total.signups).toBe(4)
  })
  it('separates sales placed from net product sales and tracks cancelled and returned orders', () => {
    const report = buildReport(data,range)
    expect(report.total).toMatchObject({orders:3, sales:7500, units:6, aov:2500, net:2500,
      cart:7, checkouts:3, cancelled:1, returned:1, shipped:2})
    expect(report.total.conversion).toBeCloseTo(100 * 3 / 7)
    expect(report.sources.Direct.orders).toBe(3)
    expect(report.devices.Mobile.visits).toBe(7)
    expect(report.products[handle]).toMatchObject({visits:7, orders:3, units:6, sales:7500})
    expect(report.statuses.Delivered).toBe(1)
  })
  it('keeps days without orders and computes group totals from sessions', () => {
    const report = buildReport(data,range)
    expect(groupTrend(report,1).map(b=>b.orders)).toEqual([2,0,1])
    expect(groupTrend(report,7)).toHaveLength(1)
    expect(groupTrend(report,7)[0]).toMatchObject({orders:3, visitors:5, noOrders:2})
    expect(metricsFor([],new Map(),new Map())).toMatchObject({orders:0, visits:0, conversion:0, aov:0})
    expect(ratio(3,0)).toBe(0)
  })
})
