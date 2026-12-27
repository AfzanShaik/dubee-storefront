import type { Product } from './types'

// Prices and reviews are illustrative. Manufacturer pages document product specifications.
export const wearables: Product[] = [
  // Specs: https://support.apple.com/en-in/125093
  // Photos: https://www.jumpplus.com/products/apple-watch-series-11-sport-band-meux4am-a
  // https://cdn.shopify.com/s/files/1/0776/5432/7535/files/IMG-18072766_m_jpeg_1.jpg?v=1765494211
  // https://cdn.shopify.com/s/files/1/0776/5432/7535/files/IMG-18072767_m_jpeg_1.jpg?v=1765494211
  {
    handle: 'apple-watch-series-11',
    title: 'Apple Watch Series 11',
    brand: 'Apple',
    category: 'Wearables',
    color: 'Jet Black',
    price: 44_900,
    compareAt: 49_900,
    images: ['/products/apple-watch-series-11.webp', '/products/apple-watch-series-11-2.webp'],
    description: 'This 46 mm GPS smartwatch has a Jet Black aluminium case, a black Sport Band and an Always-On Retina display. Track workouts and sleep with up to 24 hours of battery life under typical use.',
    specs: {
      'Case size': '46 mm',
      'Case material': 'Aluminium',
      Display: 'Always-On Retina',
      Chip: 'Apple S10',
      Connectivity: 'GPS, Wi-Fi, Bluetooth',
      Battery: 'Up to 24 hours',
    },
    rating: 4.7,
    reviewCount: 216,
  },
  // Specs: https://www.samsung.com/in/watches/galaxy-watch/galaxy-watch8-44mm-graphite-bluetooth-sm-l330ndaains/
  // Photos: https://stienda.uy/catalogo/galaxy-watch8-bluetooth-44-mm-graphite_SM-L330_8806097416364
  // https://f.fcdn.app/imgs/71a668/stienda.uy/sam/038f/original/catalogo/SM-L33088060974163641/2000-2000/galaxy-watch8-bluetooth-44-mm-graphite.jpg
  // https://image1280.macovi.de/images/product_images/1280/1628943_4__c137646154c4deaac5ad4ad890d6b00293ccb989.jpg
  {
    handle: 'samsung-galaxy-watch8',
    title: 'Samsung Galaxy Watch8',
    brand: 'Samsung',
    category: 'Wearables',
    color: 'Graphite',
    price: 31_990,
    compareAt: 41_999,
    images: ['/products/samsung-galaxy-watch8.webp', '/products/samsung-galaxy-watch8-2.webp'],
    description: 'The 44 mm Galaxy Watch8 has a Super AMOLED display with sapphire crystal and dual-band GPS for tracking outdoor routes. Pair the watch with a compatible Android phone over Bluetooth to track activity and sleep in Samsung Health.',
    specs: {
      'Case size': '44 mm',
      Display: '1.47-inch Super AMOLED',
      Processor: '3 nm Exynos W1000',
      Storage: '32 GB',
      Battery: '435 mAh',
      Connectivity: 'Bluetooth, Wi-Fi, dual-band GPS',
    },
    rating: 4.5,
    reviewCount: 143,
  },
  // Specs: https://www.apple.com/in/airpods-pro/specs/
  // Photos: https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/airpods-pro-3-hero-select-202509?wid=1400&hei=1400&fmt=jpeg
  // https://cdn.shopify.com/s/files/1/0566/7120/7498/files/462741-Product-0-I-638930627404187308.jpg?v=1757466009
  {
    handle: 'apple-airpods-pro-3',
    keywords: ['wireless earbuds', 'earphones', 'in ear', 'TWS', 'ANC'],
    title: 'Apple AirPods Pro 3',
    brand: 'Apple',
    category: 'Audio',
    color: 'White',
    price: 23_900,
    compareAt: 25_900,
    images: ['/products/apple-airpods-pro-3.webp', '/products/apple-airpods-pro-3-2.webp'],
    description: 'AirPods Pro 3 let you switch between Active Noise Cancellation and Transparency mode. Five ear tip sizes help you find a fit, and the MagSafe case charges wirelessly or over USB-C.',
    specs: {
      Chip: 'Apple H2',
      'Listening modes': 'Active Noise Cancellation and Transparency',
      Battery: 'Up to 8 hours with ANC',
      'With charging case': 'Up to 24 hours with ANC',
      Charging: 'MagSafe and USB-C',
      Resistance: 'IP57',
    },
    rating: 4.8,
    reviewCount: 347,
  },
  // Specs: https://in.jbl.com/JBLFLIP7BLK.html
  // Photos: https://www.harveynorman.ie/tvs-headphones/audio/bluetooth-speakers/jbl-flip-7-portable-bluetooth-speaker-black.html
  // https://hniesfp.imgix.net/8/images/detailed/1042/JBLFLIP7BLK_8.jpg?auto=format%2Ccompress&bg=0FFF&fit=fill&h=1000&w=1500
  // https://hniesfp.imgix.net/8/images/detailed/1042/JBLFLIP7BLK_1.jpg?auto=format%2Ccompress&bg=0FFF&fit=fill&h=1000&w=1500
  {
    handle: 'jbl-flip-7',
    keywords: ['wireless speakers', 'portable Bluetooth speaker'],
    title: 'JBL Flip 7',
    brand: 'JBL',
    category: 'Audio',
    color: 'Black',
    price: 11_999,
    compareAt: 18_999,
    images: ['/products/jbl-flip-7.webp', '/products/jbl-flip-7-2.webp'],
    description: 'The Flip 7 is a portable Bluetooth speaker with IP68 dust and water resistance. Play music for up to 14 hours, or add up to two hours with Playtime Boost.',
    specs: {
      'Output power': '35 W RMS',
      Connectivity: 'Bluetooth 5.4 and USB-C audio',
      Battery: 'Up to 16 hours with Playtime Boost',
      Resistance: 'IP68',
      Pairing: 'Auracast',
      Weight: '560 g',
    },
    rating: 4.6,
    reviewCount: 188,
  },
  // Specs: https://www.bose.com/p/headphones/quietcomfort-acoustic-noise-cancelling-headphones/QC-HEADPHONEARN.html?dwvar_QC-HEADPHONEARN_color=BLACK
  // Photos: https://www.jbhifi.co.nz/products/bose-quietcomfort-noise-cancelling-headphones-black
  // https://cdn.shopify.com/s/files/1/0566/7120/7498/files/430403-Product-0-I-638917024300646185.jpg?v=1790880931
  // https://cdn.shopify.com/s/files/1/0566/7120/7498/files/430403-Product-2-I-638917024294898413.jpg?v=1790880931
  {
    handle: 'bose-quietcomfort',
    keywords: ['headsets', 'ANC', 'noise cancelling'],
    title: 'Bose QuietComfort Headphones',
    brand: 'Bose',
    category: 'Audio',
    color: 'Black',
    price: 24_900,
    compareAt: 32_900,
    images: ['/products/bose-quietcomfort.webp', '/products/bose-quietcomfort-2.webp'],
    description: 'Switch to Quiet Mode to cut background noise or Aware Mode to hear what’s happening around you. These over-ear headphones connect to two devices at once over Bluetooth and come with an audio cable for wired listening.',
    specs: {
      Fit: 'Over-ear',
      'Listening modes': 'Quiet and Aware',
      Battery: 'Up to 24 hours with noise cancellation',
      Connectivity: 'Bluetooth multipoint and wired audio',
      Charging: 'USB-C',
    },
    rating: 4.6,
    reviewCount: 241,
  },
]
