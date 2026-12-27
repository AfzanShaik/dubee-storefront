import type { Product, Basket, Buyer, Category } from './types'

export function buyerFrom(search: string): Buyer {
  const buyer = new URLSearchParams(search).get('buyer')
  return buyer === 'business' || buyer === 'institution' ? buyer : 'personal'
}

export function buyerUrl(target: string, buyer: Buyer) {
  const url = new URL(target, 'https://dubee.invalid')
  if (buyer === 'personal') url.searchParams.delete('buyer')
  else url.searchParams.set('buyer', buyer)
  return url.pathname + url.search + url.hash
}

const keywords: Record<Category, string> = {
  Mobiles: 'phones smartphones mobile',
  Wearables: 'watches smartwatches fitness',
  Accessories: 'peripherals',
  Audio: 'sound',
  Cameras: 'photography',
  Gaming: 'games',
  Laptops: 'notebooks computers',
  Tablets: 'tablet',
}
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '').replaceAll('cancelling', 'canceling')
const departmentWords = new Map<string, string>()
for (const [name, words] of Object.entries(keywords)) {
  for (const word of [name.toLowerCase(), ...words.split(' ')]) {
    departmentWords.set(word, name)
    if (word.endsWith('s')) departmentWords.set(word.slice(0, -1), name)
  }
}
export const discount = (product: Product) => Math.round(100 * (1 - product.price / product.compareAt))

export function selectProducts(catalog: Product[], params: URLSearchParams) {
  const brands = params.getAll('brand')
  const categories = params.getAll('category')
  const max = Number(params.get('max')) || Infinity
  const minStars = Number(params.get('stars')) || 0
  const words = (params.get('q') || '').trim().split(/\s+/).map(normalize).filter(Boolean)
  const relevance = new Map<Product, number>()
  const results = catalog.filter(p => {
    if (brands.length && !brands.includes(p.brand)) return false
    if (categories.length && !categories.includes(p.category)) return false
    if (p.price > max || p.rating < minStars) return false
    if (!words.length) return true
    const primary = [p.title, p.brand, p.color, p.category, ...(p.keywords || [])].map(normalize)
    const secondary = [p.description, ...Object.values(p.specs)].map(normalize)
    if (p.category === 'Mobiles' || p.category === 'Tablets') primary.push(p.brand === 'Apple' ? 'ios' : 'android')
    let score = 0
    for (const word of words) {
      const department = departmentWords.get(word)
      if (department && department !== p.category) return false
      if (department || primary.some(field => field.includes(word))) score++
      else if (!secondary.some(field => field.includes(word))) return false
    }
    relevance.set(p, score)
    return true
  })
  switch (params.get('sort')) {
    case 'low': return results.sort((a,b) => a.price - b.price)
    case 'high': return results.sort((a,b) => b.price - a.price)
    case 'rating': return results.sort((a,b) => b.rating - a.rating)
    case 'saving': return results.sort((a,b) => discount(b) - discount(a))
    default: return words.length ? results.sort((a,b) => relevance.get(b)! - relevance.get(a)!) : results
  }
}

export function related(catalog: Product[], product: Product) {
  const score = (other: Product) => (other.category === product.category ? 3 : 0) + Number(other.brand === product.brand)
  return catalog.filter(p => p.handle !== product.handle)
    .sort((a, b) => score(b) - score(a))
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const withPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
export const money = (value: number) => (Number.isInteger(value) ? rupees : withPaise).format(value)
export const MAX_QUANTITY = 999
const businessTiers = [{min: 2, rate: 5}, {min: 5, rate: 10}, {min: 10, rate: 15}]

export function volumeTiers(buyer: Buyer) {
  return buyer === 'business' ? businessTiers : []
}

export function calcLine(product: Product, quantity: number, buyer: Buyer) {
  const rate = volumeTiers(buyer).reduce((rate, tier) => quantity >= tier.min ? tier.rate : rate, 0)
  const base = product.price * quantity
  return { product, quantity, rate, saving: base * rate / 100, total: base * (100-rate) / 100 }
}

export function readBasket(raw: string, products: Product[]): Basket {
  try {
    const data = JSON.parse(raw)
    const basket: Basket = {}
    for (const p of products) {
      const value = data?.[p.handle]
      if (Number.isInteger(value) && value > 0 && value <= MAX_QUANTITY) basket[p.handle] = value
    }
    return basket
  } catch {
    return {}
  }
}

export function draft(mode: Exclude<Buyer, 'personal'>, details: string, lines: ReturnType<typeof calcLine>[]) {
  const isRfq = mode === 'institution'
  return [
    'Dubee Electronics — ' + (isRfq ? 'Request for quotation (RFQ)' : 'Bulk order estimate'),
    isRfq ? 'Draft for review. No request has been sent.' : 'Sample prices, inclusive of taxes. No order has been placed.',
    '', details.trim(), '',
    isRfq ? 'Items for quotation' : 'Itemised estimate',
    ...lines.map(({ product, quantity, rate, total }) => {
      const item = quantity + ' × ' + product.title + ' (' + product.color + ')'
      if (isRfq) return item
      const discount = rate ? ' · ' + rate + '% bulk discount' : ''
      return item + '\n  ' + money(product.price) + ' each' + discount + ' · Line total ' + money(total)
    }),
    '',
    isRfq ? 'Please quote the unit price, applicable taxes, delivery charges and expected delivery date for each item.' :
      'Estimated total — ' + money(lines.reduce((sum, item) => sum + item.total, 0)),
  ].join('\n')
}
