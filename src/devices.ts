import type { Product } from './types'

// Prices, ratings, and review counts are illustrative storefront data.
export const devices: Product[] = [
  {
    // Specs: https://support.apple.com/en-in/121029
    // Studio photos: https://www.apple.com/shop/product/fyat3ll/a/refurbished-iphone-16-128gb-ultramarine-unlocked
    // Front view: https://www.digimap.co.id/products/iphone-43
    handle: 'apple-iphone-16',
    title: 'Apple iPhone 16',
    brand: 'Apple',
    category: 'Mobiles',
    color: 'Ultramarine',
    price: 59900,
    compareAt: 79900,
    images: ['/products/apple-iphone-16.webp', '/products/apple-iphone-16-2.webp'],
    description: 'The iPhone 16 packs a 6.1-inch Super Retina XDR display and Apple’s A18 chip into a compact aluminium body. Camera Control gives you quick access to the 48 MP Fusion and 12 MP Ultra Wide cameras.',
    specs: {
      Display: '6.1-inch Super Retina XDR OLED',
      Chip: 'Apple A18',
      Storage: '128 GB',
      'Rear cameras': '48 MP Fusion and 12 MP Ultra Wide',
      Connectivity: '5G and Wi-Fi 7',
      Charging: 'USB-C and MagSafe',
    },
    rating: 4.8,
    reviewCount: 246,
  },
  {
    // Specs: https://news.samsung.com/in/enter-the-new-era-of-mobile-ai-with-samsung-galaxy-s24-series
    // Studio photos: https://www.laptopsdirect.co.uk/samsung-galaxy-s24-128gb-5g-mobile-phone-onyx-black-sm-s921bzkdeub/version.asp
    handle: 'samsung-galaxy-s24',
    title: 'Samsung Galaxy S24',
    brand: 'Samsung',
    category: 'Mobiles',
    color: 'Onyx Black',
    price: 46999,
    compareAt: 74999,
    images: ['/products/samsung-galaxy-s24.webp', '/products/samsung-galaxy-s24-2.webp'],
    description: 'The compact Galaxy S24 has a smooth 120 Hz display and three rear cameras. Use the 50 MP main camera for everyday photos and the telephoto lens for portraits with 3× optical zoom.',
    specs: {
      Display: '6.2-inch Dynamic AMOLED 2X, up to 120 Hz',
      Memory: '8 GB RAM',
      Storage: '128 GB',
      'Rear cameras': '50 MP wide, 12 MP ultrawide, 10 MP telephoto',
      Battery: '4,000 mAh (typical)',
      Connectivity: '5G and Wi-Fi 6E',
    },
    rating: 4.6,
    reviewCount: 163,
  },
  {
    // Specs: https://support.apple.com/en-in/122209
    // Studio photos: https://www.apple.com/shop/product/fc6t4ll/a/refurbished-13-inch-macbook-air-apple-m4-chip-with-10%E2%80%91core-cpu-and-8%E2%80%91core-gpu-sky-blue
    // Top view: https://www.apple.com/in/newsroom/2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/
    handle: 'apple-macbook-air-m4',
    title: 'Apple MacBook Air 13-inch M4',
    brand: 'Apple',
    category: 'Laptops',
    color: 'Sky Blue',
    price: 84900,
    compareAt: 99900,
    images: ['/products/apple-macbook-air-m4.webp', '/products/apple-macbook-air-m4-2.webp'],
    description: 'The MacBook Air runs quietly thanks to its fanless design. This slim aluminium laptop comes with Apple’s M4 chip, a 13.6-inch Liquid Retina display and MagSafe charging for work on the move.',
    specs: {
      Display: '13.6-inch Liquid Retina',
      Chip: 'Apple M4, 10-core CPU and 8-core GPU',
      Memory: '16 GB unified memory',
      Storage: '256 GB SSD',
      Ports: 'MagSafe 3 and two Thunderbolt 4 ports',
      Battery: 'Up to 18 hours of video streaming',
    },
    rating: 4.9,
    reviewCount: 119,
  },
  {
    // Specs and studio photos: https://www.microsoft.com/en-us/d/surface-laptop-copilot-pc-138-inch/8mzbmmcjzqhx
    handle: 'microsoft-surface-laptop-7',
    title: 'Microsoft Surface Laptop 7',
    brand: 'Microsoft',
    category: 'Laptops',
    color: 'Platinum',
    price: 99990,
    compareAt: 113900,
    images: ['/products/microsoft-surface-laptop-7.webp', '/products/microsoft-surface-laptop-7-2.webp'],
    description: 'The 13.8-inch Surface Laptop pairs a PixelSense Flow touchscreen with the Snapdragon X Plus processor. This configuration runs Windows 11 with 16 GB of memory and a 256 GB SSD.',
    specs: {
      Display: '13.8-inch PixelSense Flow touchscreen, up to 120 Hz',
      Processor: 'Snapdragon X Plus, 10-core',
      Memory: '16 GB RAM',
      Storage: '256 GB SSD',
      'Operating system': 'Windows 11 Home',
      Connectivity: 'Wi-Fi 7 and two USB4 ports',
    },
    rating: 4.5,
    reviewCount: 74,
  },
  {
    // Specs: https://support.apple.com/en-in/119894
    // Studio photos: https://www.apple.com/shop/product/fuwd3ll/a/Refurbished-11-inch-iPad-Air-M2-Wi-Fi-128GB-Blue
    // Rear and side view: https://www.alasil.ae/products/ipad-air-2024-11-inch-128gb-wi-fi-blue
    handle: 'apple-ipad-air-m2',
    title: 'Apple iPad Air 11-inch M2',
    brand: 'Apple',
    category: 'Tablets',
    color: 'Blue',
    price: 49900,
    compareAt: 59900,
    images: ['/products/apple-ipad-air-m2.webp', '/products/apple-ipad-air-m2-2.webp'],
    description: 'The 11-inch iPad Air combines a Liquid Retina display with Apple’s M2 chip. Take video calls in landscape mode with the front camera, or sketch and mark up documents with an Apple Pencil Pro (sold separately).',
    specs: {
      Display: '11-inch Liquid Retina',
      Chip: 'Apple M2',
      Storage: '128 GB',
      Connectivity: 'Wi-Fi 6E and USB-C',
      'Front camera': 'Landscape 12 MP Ultra Wide',
      'Stylus support': 'Apple Pencil Pro or Apple Pencil (USB-C), sold separately',
    },
    rating: 4.7,
    reviewCount: 102,
  },
  {
    // Specs: https://www.samsung.com/in/tablets/galaxy-tab-s/galaxy-tab-s9-wi-fi-beige-128gb-sm-x710nzeainu/
    // Front studio photo: https://www.extra.com/en-sa/mobiles-tablets/tablets/android/samsung-galaxy-tab-s9-wi-fi-11-inch-128gb-graphite/p/100346440
    // Rear studio photo: https://shop.samsung.com/ar/galaxy-tab-s9/p
    handle: 'samsung-galaxy-tab-s9',
    title: 'Samsung Galaxy Tab S9',
    brand: 'Samsung',
    category: 'Tablets',
    color: 'Graphite',
    price: 49999,
    compareAt: 72999,
    images: ['/products/samsung-galaxy-tab-s9.webp', '/products/samsung-galaxy-tab-s9-2.webp'],
    description: 'The Galaxy Tab S9 has an 11-inch Dynamic AMOLED 2X display with a refresh rate of up to 120 Hz. The included S Pen makes it easy to jot down notes or sketch on the go.',
    specs: {
      Display: '11-inch Dynamic AMOLED 2X, up to 120 Hz',
      Processor: 'Snapdragon 8 Gen 2 for Galaxy',
      Memory: '8 GB RAM',
      Storage: '128 GB, expandable via microSD',
      Battery: '8,400 mAh (typical)',
      'In the box': 'S Pen included',
    },
    rating: 4.6,
    reviewCount: 89,
  },
]
