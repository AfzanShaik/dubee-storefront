import { describe, expect, it } from 'vitest'
import { faqs, findFaqs, topics } from './faq'

describe('Support centre', () => {
  it('opens with tracking help and links to the store’s order history', () => {
    expect(findFaqs('   ')).toEqual(faqs)
    expect(faqs[0]).toMatchObject({ slug: 'track-order', link: { path: '/orders' } })
  })

  it('has stable, unique question links and only offers existing store destinations', () => {
    expect(new Set(faqs.map(faq => faq.slug)).size).toBe(faqs.length)
    for (const faq of faqs) {
      expect(faq.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(faq.question.endsWith('?')).toBe(true)
      expect(faq.answer.trim()).not.toBe('')
      if (faq.link) expect(['/orders', '/wishlist', '/collections/all', '/#launches', '/login', '/signup']).toContain(faq.link.path)
      expect(findFaqs(faq.question)).toContain(faq)
    }
  })

  it.each(topics)('can browse %s by itself', topic => {
    const results = findFaqs('', topic)
    expect(results.length).toBeGreaterThanOrEqual(3)
    expect(results.every(faq => faq.topic === topic)).toBe(true)
  })

  it.each([
    ['Where is my order?', 'track-order'],
    ['TRACK my package', 'track-order'],
    ['shipping', 'track-order'],
    ['delivery', 'track-order'],
    ['PIN code', 'delivery-pin'],
    ['pincode', 'delivery-pin'],
    ['How do I get a refund?', 'returns'],
    ['cash on delivery', 'payments'],
    ['bulk discount', 'bulk-discounts'],
    ['download estimate', 'download-estimate'],
    ['RFQ', 'create-rfq'],
    ['request for quotation', 'create-rfq'],
    ['wish list', 'wishlist'],
    ['upcoming launches', 'launches'],
    ['chat with Rubee', 'assistant'],
    ['shopping adviser', 'assistant'],
    ['business login', 'guest-account'],
    ['log out', 'guest-account'],
    ['sign up', 'create-account'],
  ])('finds the most relevant answer for “%s”', (query, slug) => {
    expect(findFaqs(query)[0]?.slug).toBe(slug)
  })

  it('respects the selected topic and returns an empty list for unrelated queries', () => {
    expect(findFaqs('refund', 'Account & wishlist')).toEqual([])
    expect(findFaqs('track my base guitar')).toEqual([])
    expect(findFaqs('PIN code').map(faq => faq.slug)).not.toContain('payments')
  })
})
