import { byHandle } from './catalog'

export const stageNames = {
  placed: 'Order confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  transit: 'In transit',
  out: 'Out for delivery',
  delivered: 'Delivered',
}
export type Stage = keyof typeof stageNames
export type Fulfillment = 'all' | 'fulfilled' | 'unfulfilled'
export const deliveryFilters = {
  all: 'All deliveries',
  pending: 'Awaiting delivery',
  preparing: 'Awaiting dispatch',
  transit: 'In transit',
  out: 'Out for delivery',
  delivered: 'Delivered',
}
export type DeliveryFilter = keyof typeof deliveryFilters
export type OrderItem = { handle: string, quantity: number, unitPrice: number }
type ShipmentEvent = { stage: Stage, time: number, detail: string }
export type Order = {
  id: string
  items: OrderItem[]
  destination: string
  courier?: string
  viaShiprocket?: boolean
  trackingId?: string
  estimatedAt?: number
  events: ShipmentEvent[]
}

export const latestEvent = (order: Order) => order.events[order.events.length - 1]
export const orderStage = (order: Order) => latestEvent(order).stage
export const orderTotal = (items: OrderItem[]) => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)

// Each sample order has a single shipment. A carrier assignment alone isn't a handoff.
export function isFulfilled(order: Order) {
  const stage = orderStage(order)
  return stage !== 'placed' && stage !== 'packed'
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
export function filterOrders(orders: Order[], fulfillment: Fulfillment, delivery: DeliveryFilter, query: string) {
  const words = query.split(/\s+/).map(normalize).filter(Boolean)
  return orders.filter(order => {
    const fulfilled = isFulfilled(order)
    if (fulfillment !== 'all' && fulfilled !== (fulfillment === 'fulfilled')) return false
    const stage = orderStage(order)
    if (delivery === 'pending') {
      if (stage === 'delivered') return false
    } else if (delivery === 'preparing') {
      if (fulfilled) return false
    } else if (delivery !== 'all' && delivery !== stage) return false
    const terms = [order.id, order.courier || '', order.viaShiprocket ? 'Shiprocket' : '',
      order.trackingId || '', order.destination, ...order.items.map(item => byHandle(item.handle)?.title || item.handle)]
    return words.every(word => terms.some(field => normalize(field).includes(word)))
  })
}

const dateFormat = new Intl.DateTimeFormat('en-IN', {day:'numeric', month:'short', year:'numeric', timeZone:'Asia/Kolkata'})
const timeFormat = new Intl.DateTimeFormat('en-IN', {hour:'numeric', minute:'2-digit', hour12:true, timeZone:'Asia/Kolkata'})
export const orderDate = (time: number) => dateFormat.format(time)
export const scanTime = (time: number) => timeFormat.format(time)

const minute = 60000
const day = 1440 * minute
const ist = 330 * minute

export function arrival(order: Order, now: number) {
  if (orderStage(order) === 'delivered') return 'Delivered on ' + orderDate(latestEvent(order).time)
  const date = orderDate(order.estimatedAt!)
  if (date === orderDate(now)) return 'Arriving today'
  if (date === orderDate(now + day)) return 'Arriving tomorrow'
  return 'Arriving by ' + date
}

// Fictional shipments, arranged by expected arrival. Dates roll with the demo,
// and all events use one time reference so the list and detail views agree.
export function demoOrders(now: number): Order[] {
  const asOf = Math.floor(now / (60 * minute)) * 60 * minute
  const tonight = Math.floor((now + ist) / day) * day + day - ist - 1
  const scan = (stage: Stage, agoMinutes: number, detail: string): ShipmentEvent =>
    ({stage, time: asOf - agoMinutes * minute, detail})

  return [
    {
      id: 'DB-1046', destination: 'Kurnool, Andhra Pradesh',
      courier: 'Delhivery', trackingId: 'DEMO-DLV-1046', estimatedAt: tonight,
      items: [{handle:'sony-wh-1000xm5', quantity:1, unitPrice:22990}],
      events: [
        scan('placed', 3278, 'We’ve confirmed your order.'),
        scan('packed', 2985, 'We packed your headphones in Hyderabad.'),
        scan('shipped', 2806, 'Delhivery picked up your package in Hyderabad.'),
        scan('transit', 1481, 'Your package left the Hyderabad sorting centre.'),
        scan('transit', 269, 'Your package arrived at the Kurnool delivery hub.'),
        scan('out', 22, 'Your package is on its way from the Kurnool delivery hub.'),
      ],
    },
    {
      id: 'DB-1045', destination: 'Bengaluru, Karnataka',
      courier: 'Blue Dart', viaShiprocket:true, trackingId: 'DEMO-BD-1045', estimatedAt: tonight + day,
      items: [
        {handle:'apple-macbook-air-m4', quantity:1, unitPrice:84900},
        {handle:'logitech-mx-master-3s', quantity:1, unitPrice:8490},
      ],
      events: [
        scan('placed', 4545, 'We’ve confirmed your order.'),
        scan('packed', 4118, 'We packed both items together in Mumbai.'),
        scan('shipped', 3834, 'Blue Dart picked up your package in Mumbai.'),
        scan('transit', 1623, 'Blue Dart sorted your package in Pune.'),
        scan('transit', 93, 'Your order left Pune for Bengaluru.'),
      ],
    },
    {
      id: 'DB-1047', destination: 'Hyderabad, Telangana',
      courier: 'Xpressbees', viaShiprocket:true, estimatedAt: tonight + 2 * day,
      items: [{handle:'apple-iphone-16', quantity:1, unitPrice:59900}],
      events: [
        scan('placed', 684, 'We’ve confirmed your order.'),
        scan('packed', 147, 'Your package is ready for pickup by Xpressbees in Bengaluru.'),
      ],
    },
    {
      id: 'DB-1048', destination: 'Chennai, Tamil Nadu', estimatedAt: tonight + 4 * day,
      items: [{handle:'sony-dualsense-white', quantity:2, unitPrice:5790}],
      events: [scan('placed', 19, 'We’ve confirmed your order and will pack it for dispatch.')],
    },
    {
      id: 'DB-1044', destination: 'Kurnool, Andhra Pradesh',
      courier: 'Delhivery', viaShiprocket:true, trackingId: 'DEMO-DLV-1044',
      items: [{handle:'apple-watch-series-11', quantity:1, unitPrice:44900}],
      events: [
        scan('placed', 10860, 'We’ve confirmed your order.'),
        scan('packed', 10614, 'We packed your watch in Bengaluru.'),
        scan('shipped', 9818, 'Delhivery picked up your package in Bengaluru.'),
        scan('transit', 8428, 'Your package arrived at the Kurnool delivery hub.'),
        scan('out', 7863, 'Your package left the Kurnool hub for delivery.'),
        scan('delivered', 7623, 'Delhivery handed your package to the recipient in Kurnool.'),
      ],
    },
    {
      id: 'DB-1043', destination: 'Vijayawada, Andhra Pradesh',
      courier: 'Blue Dart', trackingId: 'DEMO-BD-1043',
      items: [{handle:'jbl-flip-7', quantity:1, unitPrice:11999}],
      events: [
        scan('placed', 19360, 'We’ve confirmed your order.'),
        scan('packed', 18990, 'We packed your speaker in Hyderabad.'),
        scan('shipped', 18232, 'Blue Dart picked up your package in Hyderabad.'),
        scan('transit', 16555, 'Your package arrived at the Vijayawada delivery hub.'),
        scan('out', 16324, 'Your package left the Vijayawada hub for delivery.'),
        scan('delivered', 16113, 'Blue Dart left your package at reception in Vijayawada.'),
      ],
    },
  ]
}
