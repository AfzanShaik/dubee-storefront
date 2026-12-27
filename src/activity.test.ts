import { describe, expect, it } from 'vitest'
import { catalog } from './catalog'
import { sampleActivity } from './sampleActivity'
import { buyerEstimate, purchaseTrend, historyWindow, indiaDate, periods } from './activity'

describe('retail activity', () => {
  it('rounds buyers down without increasing small counts or implying a sale for zero', () => {
    expect([0, 1, 7, 10, 38, 78, 146].map(buyerEstimate)).toEqual(['', '1', '7', '10+', '30+', '70+', '100+'])
  })

  it('uses a different audience and time window for each shopping mode', () => {
    const stats = sampleActivity['sony-wh-1000xm5']!
    expect(purchaseTrend(stats, 'personal')).toBe('70+ bought in the last 30 days')
    expect(purchaseTrend(stats, 'business')).toBe('33 retailers bought this in the last 7 days')
    expect(purchaseTrend(stats, 'institution')).toBe('12 institutions ordered this in the last 7 days')
    expect(purchaseTrend({...stats, institutions7d:1}, 'institution')).toBe('1 institution ordered this in the last 7 days')
    expect(purchaseTrend({...stats, retailers7d:0}, 'business')).toBe('')
    expect(purchaseTrend(undefined, 'institution')).toBe('')
  })

  it('uses Indian calendar days even when a visitor is in another time zone', () => {
    const now = Date.parse('2026-12-31T18:35:00Z')
    expect(indiaDate(0, now)).toMatch(/1 Jan 2027/)
    expect(indiaDate(1, now)).toMatch(/31 Dec 2026/)
  })

  it('includes the opening price and uses daily prices for the average', () => {
    const history = historyWindow([[364, 125], [35, 110], [2, 90]], 100, 30)
    expect(history.prices).toEqual([...Array(27).fill(110), 90, 100, 100])
    expect(history).toMatchObject({ low: 90, high: 110, average: 109 })
  })

  it('handles a flat period', () => {
    expect(historyWindow([[364, 100]], 100, 90)).toMatchObject({ low: 100, high: 100, average: 100 })
  })

  it.each(catalog)('has consistent sample data and a continuous history for $handle', p => {
    const activity = sampleActivity[p.handle]!
    expect(activity.buyers30d).toBeGreaterThan(0)
    expect(activity.retailers7d).toBeGreaterThan(0)
    expect(activity.institutions7d).toBeGreaterThan(0)
    expect(activity.prices[0][0]).toBe(364)
    activity.prices.forEach(([daysAgo, price], i) => {
      expect(daysAgo).toBeGreaterThan(1)
      if (i) expect(daysAgo).toBeLessThan(activity.prices[i-1][0])
      expect(price).toBeGreaterThan(0)
      expect(price).toBeLessThanOrEqual(p.compareAt)
    })
    const all = historyWindow(activity.prices, p.price, 365)
    for (const period of periods) {
      const { prices, low, average, high } = historyWindow(activity.prices, p.price, period)
      expect(prices).toHaveLength(period)
      expect(prices).toEqual(all.prices.slice(-period))
      expect(prices.at(-1)).toBe(p.price)
      expect(low).toBeLessThanOrEqual(average)
      expect(average).toBeLessThanOrEqual(high)
    }
  })
})
