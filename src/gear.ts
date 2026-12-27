import type { Product } from './types'

// Prices, ratings, and review counts are illustrative storefront data.
export const gear: Product[] = [
  {
    // Model and gallery: https://www.playstation.com/en-us/ps5/
    // Disc console specifications: https://direct.playstation.com/en-us/buy-consoles/playstation5-console-1-tb/
    // Alternate gallery photo: https://www.bestbuy.com/product/playstation-5-slim-console-disc-1tb/6646419
    handle: 'sony-ps5-slim',
    keywords: ['PlayStation 5', 'gaming consoles', 'disc edition'],
    title: 'Sony PS5 Slim Disc Console',
    brand: 'Sony',
    category: 'Gaming',
    color: 'White',
    price: 49990,
    compareAt: 54990,
    images: ['/products/sony-ps5-slim.webp', '/products/sony-ps5-slim-2.webp'],
    description:
      'Play disc and digital games on the slim PlayStation 5 with its 1 TB SSD. A white DualSense wireless controller is included.',
    specs: {
      Storage: '1 TB SSD',
      'Disc drive': 'Ultra HD Blu-ray',
      Video: '4K, up to 120 fps in supported games',
      Audio: 'Tempest 3D AudioTech',
      'Included controller': 'DualSense wireless',
    },
    rating: 4.8,
    reviewCount: 518,
  },
  {
    // Model and Classic White gallery: https://www.playstation.com/en-in/accessories/dualsense-wireless-controller/
    handle: 'sony-dualsense-white',
    keywords: ['PS5 controller', 'PlayStation 5', 'gamepad'],
    title: 'Sony DualSense Controller',
    brand: 'Sony',
    category: 'Gaming',
    color: 'White',
    price: 5790,
    compareAt: 6490,
    images: ['/products/sony-dualsense-white.webp', '/products/sony-dualsense-white-2.webp'],
    description:
      'In supported games, the DualSense controller lets you feel the action through haptic feedback and adaptive triggers. For voice chat, use the built-in microphone or plug in a headset.',
    specs: {
      Connectivity: 'Bluetooth or USB-C',
      Feedback: 'Haptics and adaptive triggers',
      'Voice chat': 'Built-in microphone',
      'Headset port': '3.5 mm',
      Battery: 'Built-in rechargeable battery',
    },
    rating: 4.7,
    reviewCount: 386,
  },
  {
    // India specifications: https://in.canon/en/consumer/eos-r50/rf-s18-45mm-f-4-5-6-3-is-stm/product
    // Kit product gallery: https://www.usa.canon.com/shop/p/eos-r50-rf-s18-45mm-f4-5-6-3-is-stm-lens-kit
    handle: 'canon-eos-r50',
    keywords: ['mirrorless cameras', 'camera kit', 'zoom lens'],
    title: 'Canon EOS R50 Lens Kit',
    brand: 'Canon',
    category: 'Cameras',
    color: 'Black',
    price: 62990,
    compareAt: 75995,
    images: ['/products/canon-eos-r50.webp', '/products/canon-eos-r50-2.webp'],
    description:
      'The compact EOS R50 mirrorless camera comes with an 18–45 mm zoom lens for photos and video. Dual Pixel CMOS AF II helps keep subjects in focus when you record in 4K.',
    specs: {
      Sensor: '24.2 MP APS-C CMOS',
      Processor: 'DIGIC X',
      Video: '4K 30p, oversampled from 6K',
      Autofocus: 'Dual Pixel CMOS AF II',
      'Included lens': 'RF-S 18–45mm F4.5–6.3 IS STM',
      Mount: 'Canon RF',
    },
    rating: 4.8,
    reviewCount: 243,
  },
  {
    // Manufacturer specifications: https://gopro.com/en/gb/shop/cameras/buy/hero13black/CHDHX-131-master.html?tab=tech-specs
    // Retailer gallery: https://www.bestbuy.com/product/gopro-hero13-action-camera-black/6593210
    handle: 'gopro-hero13-black',
    keywords: ['action cameras', 'sports cameras'],
    title: 'GoPro HERO13 Black',
    brand: 'GoPro',
    category: 'Cameras',
    color: 'Black',
    price: 38990,
    compareAt: 44990,
    images: ['/products/gopro-hero13-black.webp', '/products/gopro-hero13-black-2.webp'],
    description:
      'Capture 5.3K video and 27 MP photos with this action camera. HyperSmooth 6.0 helps keep footage steady on the move, and you can film underwater at depths of up to 10 m without a housing.',
    specs: {
      Video: 'Up to 5.3K60 or 4K120',
      Photos: '27 MP',
      Stabilization: 'HyperSmooth 6.0',
      Waterproof: '10 m without a housing',
      Wireless: 'Wi-Fi 6',
    },
    rating: 4.6,
    reviewCount: 196,
  },
  {
    // Graphite product, specifications, and gallery: https://www.logitech.com/en-in/shop/p/mx-master-3s.910-006561
    handle: 'logitech-mx-master-3s',
    keywords: ['wireless mouse', 'Bluetooth mouse'],
    title: 'Logitech MX Master 3S Mouse',
    brand: 'Logitech',
    category: 'Accessories',
    color: 'Graphite',
    price: 8490,
    compareAt: 10995,
    images: ['/products/logitech-mx-master-3s.webp', '/products/logitech-mx-master-3s-2.webp'],
    description:
      'The MX Master 3S wireless mouse clicks quietly and tracks precisely, even on glass. Use the MagSpeed wheel to scroll through long pages quickly or move line by line.',
    specs: {
      Tracking: 'Up to 8,000 DPI',
      'Scroll wheel': 'MagSpeed electromagnetic',
      Buttons: 'Quiet Click',
      Wireless: 'Bluetooth Low Energy and Logi Bolt',
      Charging: 'USB-C',
    },
    rating: 4.7,
    reviewCount: 427,
  },
  {
    // Graphite product, specifications, and gallery: https://www.logitech.com/en-in/shop/p/mx-keys-s.920-011563
    handle: 'logitech-mx-keys-s',
    keywords: ['wireless keyboards', 'Bluetooth keyboard', 'backlit keyboard'],
    title: 'Logitech MX Keys S Keyboard',
    brand: 'Logitech',
    category: 'Accessories',
    color: 'Graphite',
    price: 10490,
    compareAt: 12995,
    images: ['/products/logitech-mx-keys-s.webp', '/products/logitech-mx-keys-s-2.webp'],
    description:
      'This full-size wireless keyboard has contoured keys, a number pad and adaptive backlighting. Switch between paired devices without moving the keyboard or changing cables.',
    specs: {
      Layout: 'Full-size with number pad',
      Keys: 'Spherically dished, low-profile keys',
      Backlight: 'Adaptive illumination',
      Wireless: 'Bluetooth Low Energy and Logi Bolt',
      Charging: 'USB-C',
    },
    rating: 4.6,
    reviewCount: 311,
  },
]
