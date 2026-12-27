import { money } from '../store'
import type { Metrics } from './report'

export const labels = {
  visits: 'Website visits', orders: 'Orders', sales: 'Gross sales', noOrders: 'Users with no orders',
  visitors: 'Unique visitors', pageViews: 'Page views', conversion: 'Conversion rate', productVisits: 'Product visits',
  users: 'Active users', newBuyers: 'First-time buyers', returning: 'Returning buyers',
  units: 'Units ordered', net: 'Net sales', aov: 'Average order value',
} satisfies Partial<Record<keyof Metrics, string>>
export type Metric = keyof typeof labels
export const number = (value: number) => value.toLocaleString('en-IN')
export const percent = (value: number) => value.toFixed(1) + '%'
export const monetary = (metric: Metric) => ['sales', 'net', 'aov'].includes(metric)
export const formatMetric = (metric: Metric, value: number) =>
  monetary(metric) ? money(value) : metric === 'conversion' ? percent(value) : number(value)

export const pages = {
  overview: { label:'Overview', title:'Store overview', icon:'dashboard', metrics:['visits','orders','sales','noOrders'] },
  sales: { label:'Sales & orders', title:'Sales & orders', icon:'bag', metrics:['orders','sales','net','aov'] },
  traffic: { label:'Traffic', title:'Website traffic', icon:'bars', metrics:['visits','visitors','pageViews','conversion'] },
  customers: { label:'Customers', title:'Customers', icon:'people', metrics:['noOrders','users','newBuyers','returning'] },
  products: { label:'Products', title:'Product performance', icon:'box', metrics:['units','productVisits','orders','sales'] },
} as const
export type Page = keyof typeof pages

export function changeLabel(current: number, previous: number) {
  if (!previous) return current ? 'New' : '–'
  const diff = 100 * (current - previous) / previous
  return (diff > 0 ? '↗ ' : diff < 0 ? '↘ ' : '') + percent(Math.abs(diff))
}
