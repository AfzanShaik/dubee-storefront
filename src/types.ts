export const categories = ['Mobiles', 'Laptops', 'Audio', 'Wearables', 'Cameras', 'Gaming', 'Tablets', 'Accessories'] as const
export type Category = typeof categories[number]
export type Product = {
  handle: string
  title: string
  brand: string
  category: Category
  color: string
  price: number
  compareAt: number
  images: string[]
  description: string
  keywords?: string[]
  specs: Record<string, string>
  rating: number
  reviewCount: number
}
export type Buyer = 'personal' | 'business' | 'institution'
export type Basket = Record<string, number>
