import { devices } from './devices'
import { gear } from './gear'
import { wearables } from './wearables'
import { categories, type Product } from './types'

// https://www.sony.co.in/electronics/headband-headphones/wh-1000xm5/specifications
// Gallery from https://pisces.bbystatic.com/image2/BestBuy_US/images/products/6505/6505727cv15d.jpg
// https://m.media-amazon.com/images/I/61hSY1MJ2OL._AC_SL1500_.jpg
// https://dmau.imgix.net/media/catalog/product/2/_/2_wh-1000xm5_side_black-large.jpg
// https://i5.walmartimages.com/asr/1c819dba-67e7-4abd-958c-2053503aa72b.f69c1074d03dd688de879b90f7f6592c.jpeg
export const sony: Product = {
  handle: 'sony-wh-1000xm5',
  keywords: ['headsets', 'ANC', 'noise cancellation'],
  title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
  brand: 'Sony', category: 'Audio', color: 'Black', price: 22990, compareAt: 34990,
  images: [1,2,3,4].map(n => '/products/sony-wh-1000xm5' + (n === 1 ? '' : '-' + n) + '.webp'),
  rating: 4.7, reviewCount: 1248,
  description: 'On a crowded train or in a shared office, these lightweight over-ear headphones use eight microphones to adapt noise cancellation to your surroundings. Pair your phone and laptop at the same time to switch from music to calls without reconnecting.',
  specs: {
    'Battery life': 'Up to 30 hours with noise cancelling on',
    'Driver': '30 mm dynamic',
    'Connectivity': 'Bluetooth 5.2, 3.5 mm cable',
    'Audio codecs': 'SBC, AAC, LDAC',
    'Weight': 'Approx. 250 g',
    'In the box': 'Carrying case, headphone cable and USB-C charging cable',
  }
}

// This is the only catalog boundary in the local showcase. Prices are illustrative INR.
const collection = [sony, ...devices, ...wearables, ...gear]
export const departments = categories.map(category => ({
  category, featured: collection.find(product => product.category === category)!,
}))
export const catalog = Array.from(new Set([sony, ...departments.map(item => item.featured), ...collection]))
export const byHandle = (handle: string) => catalog.find(item => item.handle === handle)
