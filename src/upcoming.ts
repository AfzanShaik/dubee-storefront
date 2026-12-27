import type { Category } from './types'

// Sample additions to the Dubee range. No manufacturer launch dates are implied.
export const upcoming = [
  {
    // Specs: https://www.apple.com/in/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max-the-most-powerful-and-advanced-pro-models-ever/
    // Photo: https://m.media-amazon.com/images/I/71JGCn1z1TL._SL1500_.jpg
    handle: 'apple-iphone-17-pro',
    title: 'Apple iPhone 17 Pro',
    category: 'Mobiles',
    image: '/launches/apple-iphone-17-pro.webp',
    feature: 'A19 Pro chip · Three 48 MP cameras',
    description: 'Switch between wide landscapes, close-ups and portraits with three 48 MP Fusion cameras. The Cosmic Orange model has a 6.3-inch Super Retina XDR display.',
  },
  {
    // Specs: https://www.sony.co.in/electronics/support/wireless-headphones-bluetooth-headphones/wh-1000xm6/specifications
    // Photo: https://m.media-amazon.com/images/I/51zBqbmXA8L._AC_SL1500_.jpg
    handle: 'sony-wh-1000xm6',
    title: 'Sony WH-1000XM6',
    category: 'Audio',
    image: '/launches/sony-wh-1000xm6.webp',
    feature: 'Noise cancellation · Up to 30 hours of music',
    description: 'Listen for up to 30 hours with noise cancellation on or up to 40 hours with it off. Ambient Sound mode lets you hear announcements without taking off your headphones.',
  },
  {
    // Specs: https://www.nintendo.com/us/gaming-systems/switch-2/tech-specs/
    // Photo: https://i5.walmartimages.com/asr/db472e8e-6727-4ce0-a7ae-97501cfc193a.b5e8c6c94334ea01639b4457d98abe62.jpeg
    handle: 'nintendo-switch-2',
    title: 'Nintendo Switch 2',
    category: 'Gaming',
    image: '/launches/nintendo-switch-2.webp',
    feature: '7.9-inch touchscreen · 256 GB storage',
    description: 'Play on the 7.9-inch Full HD touchscreen or dock the console to play on your TV. The Joy-Con 2 controllers also support mouse controls in compatible games.',
  },
  {
    // Specs: https://support.apple.com/en-in/125406
    // Photo: https://www.costco.com.mx/medias/sys_master/products/h4b/h56/386580135444510.jpg
    handle: 'apple-ipad-pro-m5',
    title: 'Apple iPad Pro 11-inch M5',
    category: 'Tablets',
    image: '/launches/apple-ipad-pro-m5.webp',
    feature: 'M5 chip · Ultra Retina XDR display',
    description: 'The 11-inch iPad Pro pairs Apple’s M5 chip with a tandem OLED display for drawing and editing photos. Connect an external display for more room to work.',
  },
] satisfies { handle: string, title: string, category: Category, image: string, feature: string, description: string }[]
