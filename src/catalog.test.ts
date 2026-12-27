import { lstatSync, readFileSync } from 'node:fs'
import type { Buffer } from 'node:buffer'
import { describe, expect, it } from 'vitest'
import { catalog } from './catalog'
import { categories } from './types'
import { selectProducts } from './store'

describe('storefront catalog', () => {
  it.each([
    ['earbuds', 'apple-airpods-pro-3'],
    ['speakers', 'jbl-flip-7'],
    ['headphones', 'sony-wh-1000xm5'],
    ['laptop', 'apple-macbook-air-m4'],
    ['phone', 'apple-iphone-16'],
    ['PlayStation', 'sony-ps5-slim'],
    ['android phone', 'samsung-galaxy-s24'],
    ['macbook air', 'apple-macbook-air-m4'],
    ['wireless mouse', 'logitech-mx-master-3s'],
    ['mirrorless camera', 'canon-eos-r50'],
    ['action camera', 'gopro-hero13-black'],
    ['bluetooth speaker', 'jbl-flip-7'],
    ['gaming console', 'sony-ps5-slim'],
    ['PS5 gamepad', 'sony-dualsense-white'],
    ['smart watch', 'apple-watch-series-11'],
    ['noise canceling headphones', 'sony-wh-1000xm5'],
    ['TWS earphones', 'apple-airpods-pro-3'],
  ])('prioritises %s matches over mentions in product descriptions', (query, expected) => {
    const matches = selectProducts(catalog, new URLSearchParams({ q: query }))
    expect(matches[0]?.handle).toBe(expected)
  })

  it('does not confuse headphones with phones', () => {
    const matches = selectProducts(catalog, new URLSearchParams({ q: 'phones' }))
    expect(matches.every(p => p.category === 'Mobiles')).toBe(true)
  })

  it.each([...categories])('has multiple products in %s', (category) => {
    expect(catalog.filter((product) => product.category === category).length).toBeGreaterThanOrEqual(2)
  })

  it('gives every product a unique URL handle', () => {
    const handles = catalog.map(({ handle }) => handle)
    expect(new Set(handles).size).toBe(handles.length)
    for (const handle of handles) {
      expect(handle).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    }
  })

  it.each(catalog)('has valid product details for $handle', (product) => {
    expect(categories).toContain(product.category)
    expect(Number.isSafeInteger(product.price)).toBe(true)
    expect(product.price).toBeGreaterThan(0)
    expect(Number.isSafeInteger(product.compareAt)).toBe(true)
    expect(product.compareAt).toBeGreaterThanOrEqual(product.price)
    expect(product.rating).toBeGreaterThanOrEqual(1)
    expect(product.rating).toBeLessThanOrEqual(5)
    expect(Number.isSafeInteger(product.reviewCount)).toBe(true)
    expect(product.reviewCount).toBeGreaterThanOrEqual(0)

    for (const field of ['title', 'brand', 'color', 'description'] as const) {
      expect(product[field].trim(), field).not.toBe('')
    }
    const specs = Object.entries(product.specs)
    expect(specs.length).toBeGreaterThanOrEqual(4)
    for (const [name, value] of specs) {
      expect(name.trim()).not.toBe('')
      expect(value.trim(), name).not.toBe('')
    }
  })

  it.each(catalog)('has distinct local gallery images for $handle', ({ images }) => {
    expect(images.length).toBeGreaterThanOrEqual(2)
    expect(new Set(images).size).toBe(images.length)

    const previousImages: Buffer[] = []
    for (const path of images) {
      expect(path).toMatch(/^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/)
      const file = new URL(`../public${path}`, import.meta.url)
      expect(lstatSync(file).isFile(), path).toBe(true)

      const bytes = readFileSync(file)
      expect(bytes.length, path).toBeGreaterThan(12)
      expect(bytes.toString('ascii', 0, 4), path).toBe('RIFF')
      expect(bytes.toString('ascii', 8, 12), path).toBe('WEBP')
      expect(previousImages.some((image) => image.equals(bytes)), path).toBe(false)
      previousImages.push(bytes)
    }
  })
})
