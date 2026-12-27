import { catalog } from '../catalog'
import { addDays, dayCount, type DateRange } from './dates'
import { channels, devices, statuses, type DataSet, type Session } from './model'

export const ratio = (part: number, total: number) => total ? 100 * part / total : 0

// One order per converting session in this sample. Order counts include later
// cancellations and returns. Net sales remove the value of those orders.
export function metricsFor(sessions: Session[], joined: Map<number,string>, first: Map<number,string>) {
  const visitors = new Set<number>()
  const users = new Set<number>()
  const buyers = new Set<number>()
  const firstTimers = new Set<number>()
  let orders = 0, sales = 0, units = 0, net = 0, pageViews = 0, productVisits = 0
  let cart = 0, checkouts = 0, cancelled = 0, returned = 0, shipped = 0

  for (const s of sessions) {
    visitors.add(s.visitor)
    const registered = joined.get(s.visitor)
    if (registered && registered <= s.day) users.add(s.visitor)
    pageViews += s.views
    if (s.products.length) productVisits++
    if (s.cart) cart++
    if (s.checkout) checkouts++
    if (!s.order) continue
    orders++
    buyers.add(s.visitor)
    if (first.get(s.visitor) === s.day) firstTimers.add(s.visitor)
    const {unitPrice, quantity, status} = s.order
    const value = unitPrice * quantity
    sales += value
    units += quantity
    if (status === 'Cancelled') cancelled++
    else {
      if (status !== 'Processing') shipped++
      if (status === 'Returned') returned++
      else net += value
    }
  }

  return {
    visits: sessions.length, visitors: visitors.size, users: users.size, pageViews, productVisits, cart, checkouts,
    noOrders: [...users].filter(id => !buyers.has(id)).length, buyers: buyers.size,
    newBuyers: firstTimers.size, returning: buyers.size - firstTimers.size,
    orders, sales, units, net, cancelled, returned, shipped,
    aov: orders ? Math.round(sales / orders) : 0,
    conversion: ratio(orders, sessions.length),
  }
}

function breakdown<K extends string,T>(keys: readonly K[], calculate: (key: K) => T): Record<K,T> {
  return Object.fromEntries(keys.map(key => [key, calculate(key)])) as Record<K,T>
}

export function buildReport(data: DataSet, range: DateRange) {
  const joined = new Map(data.accounts.filter(a => a.joined <= range.end).map(a => [a.visitor, a.joined]))
  const first = new Map<number,string>()
  const sessions: Session[] = []
  for (const s of data.sessions) {
    if (s.day > range.end) continue
    if (s.order && s.day < (first.get(s.visitor) ?? '9999-12-31')) first.set(s.visitor, s.day)
    if (s.day >= range.start) sessions.push(s)
  }
  const summarise = (rows: Session[]) => metricsFor(rows, joined, first)
  // Sign-ups belong to the account creation date, even if no visit was recorded.
  const registrations = [...joined.values()].filter(day => day >= range.start)
  const total = {...summarise(sessions), signups: registrations.length}
  const sources = breakdown(channels, source => summarise(sessions.filter(s => s.channel === source)))
  const byDevice = breakdown(devices, device => summarise(sessions.filter(s => s.device === device)))
  const byStatus = breakdown(statuses, state => sessions.filter(s => s.order?.status === state).length)
  const products = breakdown(catalog.map(p => p.handle), handle => {
    let visits = 0, orders = 0, units = 0, sales = 0, returns = 0
    for (const s of sessions) {
      if (s.products.includes(handle)) visits++
      if (s.order?.handle !== handle) continue
      orders++
      units += s.order.quantity
      sales += s.order.quantity * s.order.unitPrice
      if (s.order.status === 'Returned') returns++
    }
    return {visits, orders, units, sales, returns, conversion: ratio(orders, visits)}
  })
  const neverOrdered = [...joined.keys()].filter(user => !first.has(user)).length
  return {range, sessions, registrations, total, sources, devices: byDevice, statuses: byStatus, products,
    registered: joined.size, neverOrdered, summarise}
}

export type Report = ReturnType<typeof buildReport>
export type Metrics = ReturnType<typeof metricsFor>

// Re-aggregate sessions instead of adding daily percentages or unique visitors.
export function groupTrend(report: Report, interval: number) {
  const days = dayCount(report.range)
  const buckets = Array.from({length:Math.ceil(days / interval)}, (): Session[] => [])
  const start = Date.parse(report.range.start)
  const index = (date: string) => Math.floor((Date.parse(date) - start) / 86400000 / interval)
  const registrations = new Array<number>(buckets.length).fill(0)
  for (const s of report.sessions) buckets[index(s.day)].push(s)
  for (const day of report.registrations) registrations[index(day)]++
  return buckets.map((bucket, i) => ({
    start: addDays(report.range.start, i * interval),
    end: addDays(report.range.start, Math.min(days, (i + 1) * interval) - 1),
    ...report.summarise(bucket), signups: registrations[i],
  }))
}
