import { describe, expect, it, vi } from 'vitest'
import { comparisonRange } from './dates'
import { reportCsv } from './export'
import type { DataSet } from './model'
import { buildReport } from './report'

vi.mock('../catalog', () => ({ catalog: [{ handle: 'monitor', title: 'Monitor, 24" IPS' }] }))

describe('analytics CSV', () => {
  const range = { start: '2026-02-01', end: '2026-02-02' }
  const data: DataSet = {
    accounts: [{ visitor: 7241839, joined: range.start }, { visitor: 8264719, joined: range.start }],
    sessions: [{
      day: range.start, visitor: 7241839, channel: 'Direct', device: 'Mobile', views: 3,
      products: ['monitor'], cart: true, checkout: true,
      order: { handle: 'monitor', quantity: 2, unitPrice: 12500, status: 'Delivered' },
    }],
  }
  const csv = reportCsv(buildReport(data, range), buildReport(data, comparisonRange(range)))
  const [header, ...rows] = csv.trimEnd().split('\r\n')
  const columns = header.split(',')
  function value(prefix: string, column: string) {
    return rows.find(row => row.startsWith('Sample data,' + prefix + ','))?.split(',')[columns.indexOf(column)]
  }

  it('identifies the sample, India dates and comparison totals without currency formatting', () => {
    expect(columns).toContain('From (IST)')
    const current = 'Current,2026-02-01,2026-02-02,Summary,Store'
    expect(value(current, 'Gross sales (INR)')).toBe('25000')
    expect(value(current, 'Registered accounts')).toBe('2')
    expect(value(current, 'New registrations')).toBe('2')
    expect(value('Current,2026-02-01,2026-02-01,Daily,Store', 'New registrations')).toBe('2')
    expect(value(current, 'Never ordered')).toBe('1')
    expect(value(current, 'Users with no orders')).toBe('0')
    expect(value('Previous,2026-01-30,2026-01-31,Summary,Store', 'Orders')).toBe('0')
    expect(csv).not.toMatch(/₹|NaN|Infinity|undefined/)
  })

  it('includes days without visits and each report breakdown, escaping product titles', () => {
    expect(value('Current,2026-02-02,2026-02-02,Daily,Store', 'Website visits')).toBe('0')
    const prefix = 'Current,2026-02-01,2026-02-02,'
    expect(value(prefix + 'Traffic source,Direct', 'Conversion (%)')).toBe('100')
    expect(value(prefix + 'Device,Mobile', 'Page views')).toBe('3')
    expect(value(prefix + 'Order status,Delivered', 'Orders')).toBe('1')
    expect(csv).toContain('Product,"Monitor, 24"" IPS"')
    expect(csv).not.toMatch(/7241839|8264719/)
  })
})
