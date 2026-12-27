import { expect, test, type Locator } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { catalog, sony as featuredProduct } from '../src/catalog'

const sony = '/products/' + featuredProduct.handle
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})

async function expectNoVolumePricing(scope: Locator) {
  await expect(scope.getByRole('button', { name: /\d+\+\s*units/i })).toHaveCount(0)
  await expect(scope.getByText(/Buy more, save more|Bulk discounts/i)).toHaveCount(0)
  await expect(scope.getByText(/Save an extra ₹/i)).toHaveCount(0)
  await expect(scope.getByText(/Bulk discount/i)).toHaveCount(0)
}

async function expectRetailTotals(drawer: Locator, quantity: number, preview = false) {
  const amount = rupees.format(featuredProduct.price * quantity)
  const line = drawer.getByRole('article').filter({ hasText: featuredProduct.title })
  if (preview) await expect(line.getByText(`Qty ${quantity}`, { exact: false })).toBeVisible()
  else await expect(line.getByRole('textbox', { name: 'Quantity' })).toHaveValue(String(quantity))
  await expect(line.getByText(amount, { exact: true })).toBeVisible()
  await expect(line.getByText(/\d+% off/i)).toHaveCount(0)
  if (preview) {
    await expect(drawer.locator('dl > div').filter({hasText:'Subtotal'})).toContainText(amount)
    await expect(drawer.getByRole('status')).toContainText(rupees.format(featuredProduct.price * quantity - 3000))
  } else {
    await expect(drawer.locator('.bill p').filter({ hasText: 'Estimated total' })).toContainText(amount)
    await expect(drawer.getByText('Subtotal', { exact: true })).toHaveCount(0)
  }
  await expectNoVolumePricing(drawer)
}

test('navigates to a product, changes the gallery, and previews a review', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Shop now' }).click()
  await expect(page).toHaveURL(sony)
  await page.getByRole('button', {name: 'View photo 2'}).click()
  await page.getByRole('button', {name: 'Enlarge product photo'}).click()
  const lightbox = page.getByRole('dialog')
  await expect(lightbox.getByRole('img')).toHaveAttribute('src', '/products/sony-wh-1000xm5-2.webp')
  await lightbox.getByRole('button', { name: 'View photo 1' }).click()
  await expect(lightbox.getByRole('img')).toHaveAttribute('src', '/products/sony-wh-1000xm5.webp')
  await page.keyboard.press('Escape')
  await expect(lightbox).not.toBeVisible()
  await expect(page.getByRole('heading', {name:'Product description'})).toBeVisible()
  await expect(page.getByRole('heading', {name:'Specifications'})).toBeVisible()
  await page.getByRole('link', {name:/Read reviews/}).click()
  await expect(page.getByText('Sample review', { exact: true })).toHaveCount(2)
  await page.getByRole('button', {name:'Write a review'}).click()
  await page.getByLabel('Review', {exact: true}).fill('A local review preview.')
  await page.getByRole('button', {name:'Preview review'}).click()
  await expect(page.getByText('A local review preview.')).toBeVisible()
  await page.getByRole('region', { name: 'Similar products' }).getByRole('heading', {name: 'Apple AirPods Pro 3'}).click()
  await expect(page).toHaveURL('/products/apple-airpods-pro-3')
})

test('uses the same Retail price per unit on the product, cart and checkout preview after reload', async ({ page }) => {
  await page.goto(sony)
  const summary = page.locator('.product .summary')
  const unitPrice = summary.getByText(rupees.format(featuredProduct.price), { exact: true })
  const quantity = summary.getByRole('textbox', { name: 'Quantity' })
  await quantity.fill('5')
  await expect(quantity).toHaveValue('5')
  await expect(unitPrice).toBeVisible()
  await expectNoVolumePricing(summary)

  await summary.getByRole('button', { name: 'Add to cart', exact: true }).click()
  const drawer = page.getByRole('dialog')
  await expectRetailTotals(drawer, 5)
  await drawer.getByRole('button', { name: 'Decrease quantity' }).click()
  await expectRetailTotals(drawer, 4)
  await drawer.getByRole('link', { name: 'Proceed to checkout' }).click()
  const checkout = page.getByRole('complementary', {name:'Order summary'})
  await expectRetailTotals(checkout, 4, true)
  await expect(checkout).toContainText('No payment will be taken')

  await page.goBack()
  await page.reload()
  await expect(unitPrice).toBeVisible()
  await expectNoVolumePricing(summary)
  await page.getByRole('button', { name: 'Cart, 4 items' }).click()
  await expectRetailTotals(drawer, 4)
  await drawer.getByRole('link', { name: 'Proceed to checkout' }).click()
  await expectRetailTotals(checkout, 4, true)
  await expect(checkout).toContainText('No payment will be taken')
  await checkout.getByRole('button', { name: 'Edit cart' }).click()
  await drawer.getByRole('button', { name: /Remove Sony/ }).click()
  await expect(drawer).toContainText('Your cart is empty')
})

test('applies volume tiers to the Business product and estimate', async ({ page }) => {
  await page.goto(sony + '?buyer=business')
  const summary = page.locator('.product .summary')
  const fiveUnitTotal = rupees.format(featuredProduct.price * 5 * 0.9)
  const fourUnitTotal = rupees.format(featuredProduct.price * 4 * 0.95)

  await expect(summary.getByText('Bulk discounts', { exact: true })).toBeVisible()
  await summary.getByRole('button', { name: /5\+ units.*10% off/ }).click()
  await expect(summary.getByRole('textbox', { name: 'Quantity' })).toHaveValue('5')
  await expect(summary.getByRole('status')).toContainText(fiveUnitTotal)
  await expect(summary.getByRole('status')).toContainText(/Save an extra ₹/)

  await summary.getByRole('button', { name: 'Add to estimate', exact: true }).click()
  const drawer = page.getByRole('dialog')
  const line = drawer.getByRole('article').filter({ hasText: featuredProduct.title })
  const savings = drawer.locator('.bill p').filter({ hasText: 'Bulk discount' })
  await expect(line).toContainText(fiveUnitTotal)
  await expect(line.getByText('10% off', { exact: true })).toBeVisible()
  await expect(savings).toContainText(rupees.format(featuredProduct.price * 5 * 0.1))

  await drawer.getByRole('button', { name: 'Decrease quantity' }).click()
  await expect(line).toContainText(fourUnitTotal)
  await expect(line.getByText('5% off', { exact: true })).toBeVisible()
  await expect(savings).toContainText(rupees.format(featuredProduct.price * 4 * 0.05))

  await drawer.getByRole('button', { name: 'Create estimate' }).click()
  await expect(line).toContainText(fourUnitTotal)
  await expect(savings).toBeVisible()
})

for (const mode of ['business','institution']) {
  test('creates a local ' + mode + ' draft and keeps the Retail cart separate', async ({page}) => {
    const rfq = mode === 'institution'
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(sony + '?buyer=' + mode)
    await page.getByRole('textbox', {name:'Quantity'}).fill('3')
    if (rfq) {
      const summary = page.locator('.product .summary')
      await expect(summary.getByText('Price on request', { exact: true })).toBeVisible()
      await expectNoVolumePricing(summary)
    }
    await page.getByRole('button', {name:rfq ? 'Add to shortlist' : 'Add to estimate',exact:true}).click()
    const drawer = page.getByRole('dialog')
    if (rfq) {
      await expectNoVolumePricing(drawer)
      await expect(drawer.getByText(/₹|\d+% off/i)).toHaveCount(0)
    }
    await drawer.getByRole('button', {name:rfq ? 'Create RFQ' : 'Create estimate'}).click()
    if (rfq) {
      await expectNoVolumePricing(drawer)
      await expect(drawer.getByText(/₹|\d+% off/i)).toHaveCount(0)
    }
    await drawer.getByLabel(rfq ? 'Institution' : 'Company').fill('Example')
    if (rfq) await drawer.getByLabel('Project').fill('Science lab')
    await drawer.getByLabel('Contact name').fill('Example Buyer')
    await drawer.getByLabel('Work email').fill('preview@example.org')
    await drawer.getByLabel('Delivery city').fill('Hyderabad')
    const download = page.waitForEvent('download')
    await drawer.getByRole('button', {name:/Download/}).click()
    const file = await download
    const text = await readFile(await file.path(), 'utf8')
    expect(text).toContain('3 × Sony')
    await expect(drawer.getByRole('status')).toContainText('Download started')
    if (rfq) {
      expect(text).toContain('Request for quotation (RFQ)')
      expect(text).not.toContain('₹')
      expect(text).not.toMatch(/bulk discount/i)
    } else {
      expect(text).toContain('Bulk order estimate')
      expect(text).toContain(rupees.format(featuredProduct.price * 3 * 0.95))
    }
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('preview@example.org')
    await drawer.getByRole('button', {name:'Close'}).click()
    await page.getByRole('banner').getByRole('link', {name:'Shop', exact:true}).click()
    await expect(page.getByRole('button', {name:'Cart, 0 items'})).toBeVisible()
  })
}

test('every product URL loads on mobile with sample reviews, real gallery images and no third party requests', async ({ page }) => {
  test.setTimeout(75000)
  const issues: string[] = []
  page.on('pageerror', e => issues.push(e.message))
  page.on('request', r => { if (new URL(r.url()).hostname !== '127.0.0.1') issues.push(r.url()) })
  await page.setViewportSize({width:360, height:800})
  await page.emulateMedia({ reducedMotion:'reduce' })
  for (const p of catalog) {
    await page.goto('/products/' + p.handle)
    await expect(page.getByRole('heading', {level:1})).toHaveText(p.title)
    await expect(page.getByText('Sample review', {exact:true})).toHaveCount(2)
    await expect(page.getByRole('region', {name:'Similar products'}).getByRole('article').first()).toBeAttached()
    await expect(page.locator('.gallery .thumbs img')).toHaveCount(p.images.length)
    await page.locator('.gallery img').evaluateAll(images => Promise.all(images.map(i => (i as HTMLImageElement).decode())))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  }
  expect(issues).toEqual([])
})
