export const topics = [
  'Orders & delivery',
  'Shopping & payments',
  'Business & bulk orders',
  'Institutional quotes',
  'Account & wishlist',
] as const

export type FAQ = {
  slug: string
  topic: typeof topics[number]
  question: string
  answer: string
  keywords: string[]
  link?: { label: string, path: string }
}

export const faqs: FAQ[] = [
  {
    slug: 'track-order', topic: 'Orders & delivery',
    question: 'How do I track my order?',
    answer: 'Open My orders and select Track order on a shipped item. You’ll see the courier, expected delivery date and latest updates. All shipments in this preview are examples.',
    keywords: ['shipping', 'delivery', 'tracking', 'where is my order', 'track my package', 'shipment', 'parcel', 'ETA'],
    link: { label: 'My orders', path: '/orders' },
  },
  {
    slug: 'tracking-id', topic: 'Orders & delivery',
    question: 'Why can’t I see a tracking ID yet?',
    answer: 'Tracking starts when the courier picks up your package. If your order is still in the Processing tab, select View order to check its progress. Sample tracking IDs won’t work on courier websites.',
    keywords: ['AWB', 'tracking number', 'waybill', 'dispatch', 'pending', 'order status', 'not shipped'],
    link: { label: 'View orders', path: '/orders' },
  },
  {
    slug: 'delivery-pin', topic: 'Orders & delivery',
    question: 'How do I set or change my delivery PIN code?',
    answer: 'Open My account and select Set delivery PIN code or your saved PIN code. Enter your 6-digit Indian PIN code and select Save PIN code. This preview can’t check delivery availability.',
    keywords: ['pincode', 'postcode', 'postal code', 'location', 'address', 'deliver to my area'],
  },
  {
    slug: 'returns', topic: 'Orders & delivery',
    question: 'Can I cancel an order or request a return or refund?',
    answer: 'The orders shown here are examples. No payment was taken and no parcel was sent, so cancellations, returns, replacements and refunds aren’t available in this preview.',
    keywords: ['exchange', 'return an item', 'refund status', 'cancel my order', 'damaged product'],
  },
  {
    slug: 'payments', topic: 'Shopping & payments',
    question: 'Can I place an order or make a payment?',
    answer: 'Open your cart and select Proceed to checkout. Choose a sample address, delivery speed and payment method to compare totals. Select Confirm demo order to preview the confirmation. No order is placed, no payment is taken and your cart stays available.',
    keywords: ['buy', 'checkout', 'pay online', 'UPI', 'card', 'cash on delivery', 'COD', 'EMI'],
    link: { label: 'Browse all products', path: '/collections/all' },
  },
  {
    slug: 'edit-cart', topic: 'Shopping & payments',
    question: 'How do I change the quantity or remove an item?',
    answer: 'Open your cart, estimate or shortlist. Use the plus and minus buttons or enter a quantity. Select the bin icon to remove an item.',
    keywords: ['edit cart', 'update', 'delete', 'basket', 'units', 'add more'],
  },
  {
    slug: 'price-history', topic: 'Shopping & payments',
    question: 'Where can I see the price history?',
    answer: 'Select Price history on a product page to compare the lowest, average and highest sample prices. Business prices are shown before bulk discounts. Prices aren’t displayed for institutions.',
    keywords: ['price drop', 'past prices', 'lowest price', 'chart', 'price comparison'],
  },
  {
    slug: 'launches', topic: 'Shopping & payments',
    question: 'Where can I see new and upcoming launches?',
    answer: 'Open Launches on the home page. Select View product to explore a new arrival or Preview launch to see what’s coming to Dubee. These are sample listings. Pre-orders aren’t available.',
    keywords: ['new arrivals', 'upcoming launches', 'release dates', 'coming soon', 'preorder', 'pre order'],
    link: { label: 'Explore launches', path: '/#launches' },
  },
  {
    slug: 'shopping-modes', topic: 'Shopping & payments',
    question: 'Which shopping mode should I choose?',
    answer: 'You can start shopping straight away. For bulk pricing, select Business at the top of the page. To prepare a request for quotation, select Institutions. Select Shop to return to the main store.',
    keywords: ['personal', 'business account', 'company', 'school', 'college', 'B2C', 'B2B', 'B2I'],
  },
  {
    slug: 'bulk-discounts', topic: 'Business & bulk orders',
    question: 'How do bulk discounts work?',
    answer: 'Choose Business to save 5% on 2–4 units, 10% on 5–9 units or 15% on 10 or more units of the same product. Your estimate applies the discount automatically.',
    keywords: ['bulk discount', 'bulk pricing', 'quantity discount', 'wholesale', 'volume pricing', 'minimum quantity'],
  },
  {
    slug: 'combine-quantities', topic: 'Business & bulk orders',
    question: 'Can I combine different products for a bulk discount?',
    answer: 'Each product qualifies separately. Three identical keyboards and two identical mice get 5% off each. Five of the same keyboard would qualify for 10% off.',
    keywords: ['mix and match', 'multiple items', 'mixed order', 'combined quantities'],
  },
  {
    slug: 'download-estimate', topic: 'Business & bulk orders',
    question: 'How do I download a bulk order estimate?',
    answer: 'In Business, select Add to estimate on each product. Open Estimate, check your quantities and select Create estimate. Enter your company details and select Download estimate to save a text file. This won’t place an order.',
    keywords: ['download estimate', 'price quote', 'company details', 'save estimate', 'business quotation'],
    link: { label: 'Browse products', path: '/collections/all' },
  },
  {
    slug: 'create-rfq', topic: 'Institutional quotes',
    question: 'How do I create a request for quotation (RFQ)?',
    answer: 'Choose Institutions and select Add to shortlist on the products you need. Open Shortlist, check the quantities and select Create RFQ. Enter your institution, project and contact details, then select Download RFQ.',
    keywords: ['RFQ', 'request for quotation', 'get a quote', 'download quotation', 'procurement', 'tender'],
    link: { label: 'Browse products', path: '/collections/all' },
  },
  {
    slug: 'institution-pricing', topic: 'Institutional quotes',
    question: 'What does “Price on request” mean?',
    answer: 'Your RFQ lists the products and quantities without prices. It asks suppliers to quote unit prices, taxes, delivery charges and expected delivery dates.',
    keywords: ['missing prices', 'institutional pricing', 'shipping charges', 'delivery costs', 'tax'],
  },
  {
    slug: 'send-rfq', topic: 'Institutional quotes',
    question: 'Does Dubee send my RFQ to suppliers?',
    answer: 'No. Download RFQ saves a text file to your device. Review the file and share it with the suppliers you choose.',
    keywords: ['email', 'submit', 'share', 'vendor', 'send quotation', 'contact supplier'],
  },
  {
    slug: 'wishlist', topic: 'Account & wishlist',
    question: 'How do I save a product for later?',
    answer: 'Select the heart on a product to add it to your wishlist. Open Wishlist to find it again, or select the heart a second time to remove it.',
    keywords: ['wishlist', 'wish list', 'favourites', 'favorites', 'saved items', 'bookmark'],
    link: { label: 'View wishlist', path: '/wishlist' },
  },
  {
    slug: 'saved-items', topic: 'Account & wishlist',
    question: 'Why is my cart or wishlist empty?',
    answer: 'Each shopping mode has its own saved items. If you were shopping as a guest, use the same browser and shopping mode. Demo profiles start with an empty list. Logging out or switching profiles clears the demo’s items and leaves your guest items intact.',
    keywords: ['missing cart', 'lost shortlist', 'restore estimate', 'different device', 'shopping bag'],
  },
  {
    slug: 'create-account', topic: 'Account & wishlist',
    question: 'How do I create a demo account?',
    answer: 'Open My account, select Create account and enter a sample display name. Select Create demo account, then sign in. If you’re buying for an organisation, choose Business or Institutions below the form before entering your details.',
    keywords: ['sign up', 'signup', 'register', 'create account', 'new account', 'join'],
    link: {label:'Create account', path:'/signup'},
  },
  {
    slug: 'guest-account', topic: 'Account & wishlist',
    question: 'How do I sign in or log out?',
    answer: 'Open My account and select Sign in to try the demo profile. For an organisation, choose Business or Institutions below the sign-in button. You can switch profiles or log out from My account at any time.',
    keywords: ['login', 'business login', 'log in', 'log out', 'logout', 'sign out', 'account', 'privacy', 'personal information'],
    link: {label:'Go to sign-in', path:'/login'},
  },
  {
    slug: 'assistant', topic: 'Account & wishlist',
    question: 'Can I chat with Rubee?',
    answer: 'Rubee is Dubee’s shopping adviser. Select the chat icon on the home page for a buying tip, order tracking help and answers to common questions. AI chat isn’t available yet.',
    keywords: ['chat with Rubee', 'shopping adviser', 'shopping advisor', 'chatbot', 'live chat', 'AI assistant', 'customer care', 'help'],
  },
  {
    slug: 'reviews', topic: 'Account & wishlist',
    question: 'Can I write a product review?',
    answer: 'Select Write a review on a product page, choose a rating and enter your comments. Select Preview review to see your draft. It won’t be published and disappears when you leave the page.',
    keywords: ['feedback', 'stars', 'post review', 'customer reviews', 'ratings'],
  },
]

function words(text: string): string[] {
  return text.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+/g) ?? []
}

const common = new Set('a an the my your i we you is are to of on in can do does how what where why get for please'.split(' '))

export function findFaqs(query: string, topic?: FAQ['topic']): FAQ[] {
  const available = topic ? faqs.filter(faq => faq.topic === topic) : faqs
  const tokens = words(query)
  const terms = tokens.filter(word => !common.has(word))
  if (!terms.length) return query.trim() ? [] : available

  return available.flatMap(faq => {
    const primary = words([faq.question, ...faq.keywords].join(' '))
    const secondary = words(faq.answer)
    let score = 0
    for (const term of terms) {
      if (primary.includes(term)) score += 3
      else if (primary.some(word => word.startsWith(term))) score += 2
      else if (secondary.some(word => word.startsWith(term))) score++
      else return []
    }
    return [{ faq, score }]
  }).sort((a, b) => b.score - a.score).map(result => result.faq)
}
