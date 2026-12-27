import type { SampleActivity } from './sampleActivity'
import type { Buyer } from './types'

export const periods = [30, 60, 90, 365] as const
export type Period = typeof periods[number]

export function buyerEstimate(count: number) {
  if (count < 1) return ''
  if (count < 10) return String(count)
  const step = 10 ** Math.floor(Math.log10(count))
  return (Math.floor(count / step) * step).toLocaleString('en-IN') + '+'
}

export function purchaseTrend(activity: SampleActivity | undefined, mode: Buyer) {
  if (!activity) return ''
  if (mode === 'personal') {
    const estimate = buyerEstimate(activity.buyers30d)
    return estimate ? estimate + ' bought in the last 30 days' : ''
  }
  const business = mode === 'business'
  const count = business ? activity.retailers7d : activity.institutions7d
  if (!count) return ''
  const audience = business ? 'retailer' : 'institution'
  const action = business ? 'bought' : 'ordered'
  return count.toLocaleString('en-IN') + ' ' + audience + (count === 1 ? '' : 's') +
    ' ' + action + ' this in the last 7 days'
}

// The showcase records price changes rather than one record for every day.
// Fill each day at its active price so a one-day offer only weighs one day.
export function historyWindow(changes: SampleActivity['prices'], unitPrice: number, days: Period) {
  const prices = Array<number>(days)
  for (const [daysAgo, price] of changes) {
    prices.fill(price, Math.max(0, days - 1 - daysAgo))
  }
  prices.fill(unitPrice, days - 2)
  return {
    prices,
    low: Math.min(...prices),
    high: Math.max(...prices),
    average: Math.round(prices.reduce((sum, n) => sum + n, 0) / days),
  }
}

const indianDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
})

export function indiaDate(daysAgo: number, now: number) {
  return indianDate.format(now - daysAgo * 86400000)
}
