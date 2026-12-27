export const channels = ['Organic search', 'Direct', 'Social', 'Paid search', 'Referral'] as const
export const devices = ['Mobile', 'Desktop', 'Tablet'] as const
export const statuses = ['Processing', 'In transit', 'Delivered', 'Cancelled', 'Returned'] as const

export type Order = {
  handle: string
  quantity: number
  unitPrice: number
  status: typeof statuses[number]
}

export type Session = {
  day: string
  visitor: number
  channel: typeof channels[number]
  device: typeof devices[number]
  views: number
  products: string[]
  cart: boolean
  checkout: boolean
  order?: Order
}
export type Account = { visitor: number, joined: string }
export type DataSet = { sessions: Session[], accounts: Account[] }
