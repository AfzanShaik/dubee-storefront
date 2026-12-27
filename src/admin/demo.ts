import { catalog } from '../catalog'
import { addDays } from './dates'
import type { DataSet, Order, Session } from './model'

// All activity is fictitious. Keep the same calendar day reproducible across reloads.
function sampleRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function orderStatus(age: number, chance: number): Order['status'] {
  if (chance < 0.035) return 'Cancelled'
  if (age === 0) return 'Processing'
  if (age < 3) return 'In transit'
  return age >= 7 && chance < 0.09 ? 'Returned' : 'Delivered'
}

function source(chance: number): Session['channel'] {
  if (chance < 0.39) return 'Organic search'
  if (chance < 0.64) return 'Direct'
  if (chance < 0.81) return 'Social'
  return chance < 0.93 ? 'Paid search' : 'Referral'
}

// The home page's featured items get more exposure than the rest of the catalogue.
const assortment = [...catalog, ...catalog.slice(0, 5), ...catalog.filter(p => p.category === 'Audio')]
  .sort((a, b) => a.price - b.price)

export function createDemo(today: string): DataSet {
  const data: DataSet = { accounts: [], sessions: [] }
  const members = new Set<number>()
  const buyers: number[] = []
  let nextVisitor = 1

  for (let age = 729; age >= 0; age--) {
    const day = addDays(today, -age)
    const ordinal = Date.parse(day) / 86400000
    const random = sampleRandom(Math.imul(ordinal, 48271))
    const weekday = new Date(day).getUTCDay()
    const weekend = weekday === 0 || weekday === 6
    const promotion = ordinal % 37 < 3
    const baseline = 48 + (729 - age) * 0.022 + Math.sin(ordinal / 6) * 5
    const visits = Math.round(baseline + (weekend ? 8 : 0) + (promotion ? 12 : 0) + random() * 14 - 7)
    const cartCount = Math.round(visits * (0.2 + random() * 0.06))
    const checkoutCount = Math.round(visits * (0.1 + random() * 0.04))
    const orderCount = Math.round(visits * (0.04 + random() * 0.03 + (promotion ? 0.009 : 0)))

    for (let i = 0; i < visits; i++) {
      const ordering = i < orderCount
      const checkout = i < checkoutCount
      const cart = i < cartCount
      const recentSessions = Math.min(data.sessions.length, 800)
      let visitor: number
      if (ordering && buyers.length && random() < 0.22) {
        visitor = buyers[buyers.length - 1 - Math.floor(random() * Math.min(160, buyers.length))]
      } else if (recentSessions && random() < 0.32) {
        visitor = data.sessions[data.sessions.length - 1 - Math.floor(random() * recentSessions)].visitor
      } else {
        visitor = nextVisitor++
      }
      if (!members.has(visitor) && (ordering || random() < 0.06)) {
        members.add(visitor)
        data.accounts.push({ visitor, joined: day })
      }

      // Spread each day's orders across price bands to avoid extreme one-day spikes.
      const index = ordering ? (i + random()) / orderCount : random()
      const product = assortment[Math.floor(index * assortment.length)]
      const products: string[] = []
      if (cart || random() < 0.73) {
        products.push(product.handle)
        if (random() < 0.53) {
          const other = catalog[Math.floor(random() * catalog.length)]
          if (other.handle !== product.handle) products.push(other.handle)
        }
      }
      const device = random()
      const session: Session = {
        day, visitor, products, cart, checkout,
        views: 1 + products.length + Number(cart) + Number(checkout) + Math.floor(random() * 4),
        channel: source(random()),
        device: device < 0.72 ? 'Mobile' : device < 0.95 ? 'Desktop' : 'Tablet',
      }
      if (ordering) {
        buyers.push(visitor)
        session.order = {
          handle: product.handle, unitPrice: product.price,
          quantity: product.price < 25000 && random() < 0.18 ? 2 : 1,
          status: orderStatus(age, random()),
        }
      }
      data.sessions.push(session)
    }
  }
  return data
}
