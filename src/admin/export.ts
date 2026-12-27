import { catalog } from '../catalog'
import type { DateRange } from './dates'
import { channels, devices, statuses } from './model'
import { groupTrend, ratio, type Metrics, type Report } from './report'

const columns = {
  visits: 'Website visits', orders: 'Orders', sales: 'Gross sales (INR)', noOrders: 'Users with no orders',
  visitors: 'Unique visitors', pageViews: 'Page views', productVisits: 'Product visits',
  cart: 'Visits with cart adds', checkouts: 'Checkouts started', conversion: 'Conversion (%)',
  units: 'Units ordered', aov: 'Average order value (INR)', net: 'Net sales (INR)',
  cancelled: 'Cancelled orders', cancelRate: 'Cancellation rate (%)',
  shipped: 'Shipped orders', returned: 'Returned orders', returnRate: 'Return rate (%)',
  users: 'Active registered users', signups: 'New registrations', buyers: 'Buyers',
  newBuyers: 'First-time buyers', returning: 'Returning buyers',
  registered: 'Registered accounts', neverOrdered: 'Never ordered',
}
type Column = keyof typeof columns
const keys = Object.keys(columns) as Column[]

function cell(value: string | number) {
  if (typeof value === 'number') return String(Math.round(value * 100) / 100)
  return /[",\n\r]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value
}

function measures(metrics: Metrics) {
  return {
    ...metrics,
    cancelRate: ratio(metrics.cancelled, metrics.orders),
    returnRate: ratio(metrics.returned, metrics.shipped),
  }
}

// Keep a single header for spreadsheet filters. Empty cells mean the measure
// is unavailable at this level, distinct from a measured zero.
export function reportCsv(current: Report, previous: Report): string {
  const rows: (string | number)[][] = [
    ['Data', 'Period', 'From (IST)', 'To (IST)', 'Breakdown', 'Segment', ...Object.values(columns)],
  ]
  function row(breakdown: string, segment: string, values: Partial<Record<Column, number>>,
    range: DateRange = current.range, period = 'Current') {
    rows.push(['Sample data', period, range.start, range.end, breakdown, segment,
      ...keys.map(key => values[key] ?? '')])
  }

  for (const [period, report] of [['Current', current], ['Previous', previous]] as const) {
    row('Summary', 'Store', {
      ...measures(report.total), registered: report.registered, neverOrdered: report.neverOrdered,
    }, report.range, period)
  }
  for (const day of groupTrend(current, 1)) row('Daily', 'Store', measures(day), day)
  for (const source of channels) row('Traffic source', source, measures(current.sources[source]))
  for (const device of devices) row('Device', device, measures(current.devices[device]))
  for (const status of statuses) row('Order status', status, {orders: current.statuses[status]})
  for (const product of catalog) {
    const { visits, orders, sales, units, returns, conversion } = current.products[product.handle]
    row('Product', product.title, {productVisits: visits, orders, sales, units, returned: returns, conversion})
  }
  return rows.map(fields => fields.map(cell).join(',')).join('\r\n') + '\r\n'
}
