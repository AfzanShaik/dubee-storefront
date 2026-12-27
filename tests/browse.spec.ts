import { expect, test, type Page } from '@playwright/test'

test('starts in Retail mode and switches between buyer modes', async ({ page }) => {
  await page.goto('/')

  const header = page.getByRole('banner')
  const modes = header.getByRole('navigation', { name: 'Shopping mode' })
  const retail = modes.getByRole('link', { name: 'Shop', exact: true })
  const business = modes.getByRole('link', { name: 'Business', exact: true })
  const institutions = modes.getByRole('link', { name: 'Institutions', exact: true })

  await expect(retail).toHaveAttribute('aria-current', 'true')
  await expect(header.getByRole('button', { name: 'Cart, 0 items' })).toBeVisible()

  await business.click()
  await expect(page).toHaveURL((url) => url.searchParams.get('buyer') === 'business')
  await expect(business).toHaveAttribute('aria-current', 'true')
  await expect(page.getByText('Dubee for Business', { exact: true })).toBeVisible()
  await expect(header.getByRole('button', { name: 'Estimate, 0 items' })).toBeVisible()

  await institutions.click()
  await expect(page).toHaveURL((url) => url.searchParams.get('buyer') === 'institution')
  await expect(institutions).toHaveAttribute('aria-current', 'true')
  await expect(page.getByText('Dubee for Institutions', { exact: true })).toBeVisible()
  await expect(header.getByRole('button', { name: 'Shortlist, 0 items' })).toBeVisible()

  await retail.click()
  await expect(page).toHaveURL((url) => url.pathname === '/' && !url.search)
  await expect(retail).toHaveAttribute('aria-current', 'true')
})

test('keeps recently viewed products on the home page and out of My account', async ({ page }) => {
  await page.goto('/products/apple-iphone-16')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Apple iPhone 16')
  await page.getByRole('banner').getByRole('link', { name: 'Dubee Electronics' }).click()
  const recent = page.getByRole('region', { name: 'Recently viewed' })
  await expect(recent.getByRole('heading', { name: 'Apple iPhone 16' })).toBeVisible()
  await page.getByRole('button', { name: 'My account' }).click()
  const account = page.getByRole('dialog', { name: 'My account' })
  await expect(account.getByRole('link', { name: 'Support centre' })).toBeVisible()
  await expect(account).not.toContainText('Recently viewed')
  await expect(account.locator('a[href^="/products/"]')).toHaveCount(0)
})

test('shows a clear next step for delivery and uses singular cart labels', async ({ page }) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  await header.getByRole('button', {name:'Set delivery PIN code'}).click()
  const modal = page.getByRole('dialog')
  await modal.getByLabel('Delivery PIN code').fill('560001')
  await modal.getByRole('button', {name:'Save PIN code'}).click()
  await expect(header.getByRole('button', {name:'Deliver to 560001'})).toBeVisible()
  await page.getByRole('link', {name:'Shop now'}).click()
  await page.getByRole('button', {name:'Add to cart', exact:true}).click()
  await modal.getByRole('button', {name:'Continue shopping'}).click()
  await expect(header.getByRole('button', {name:'Cart, 1 item', exact:true})).toBeVisible()
})

test('each featured photo has transparent corners over the banner gradient', async ({ page }) => {
  await page.goto('/?buyer=business')
  const hero = page.getByRole('region', { name: 'Featured products' })
  for (const model of ['Sony WH-1000XM5', 'Apple iPhone 16', 'Canon EOS R50']) {
    await hero.getByRole('button', { name: 'Show ' + model }).click()
    const photo = hero.getByRole('img', { name: new RegExp(model) })
    const alpha = await photo.evaluate(async element => {
      const image = element as HTMLImageElement
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 100
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(image, 0, 0, 100, 100)
      return [[1,1], [98,1], [1,98], [98,98]].map(([x,y]) => ctx.getImageData(x,y,1,1).data[3])
    })
    expect(alpha, model).toEqual([0, 0, 0, 0])
  }
})

test('campaign banners preserve product colours and let the background show around the edges', async ({ page }) => {
  await page.goto('/')
  const images = page.locator('.campaign-pair img')
  await expect(images).toHaveCount(2)
  for (const photo of await images.all()) {
    await photo.scrollIntoViewIfNeeded()
    await expect(photo).toHaveCSS('mix-blend-mode', 'normal')
    const pixels = await photo.evaluate(async element => {
      const image = element as HTMLImageElement
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 100
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0, 100, 100)
      return [[2,2],[98,2],[2,98],[98,98],[50,50]].map(([x,y]) => context.getImageData(x,y,1,1).data[3])
    })
    expect(pixels).toEqual([0, 0, 0, 0, 255])
  }
})

test('changes featured products with the hero arrows and slide buttons', async ({ page }) => {
  await page.goto('/')

  const hero = page.getByRole('region', { name: 'Featured products' })
  const phone = hero.getByRole('button', { name: 'Show Apple iPhone 16', exact: true })
  const camera = hero.getByRole('button', { name: /^Show Canon EOS R50/ })

  await expect(hero.getByRole('heading', { name: 'WH-1000XM5' })).toBeVisible()
  await hero.getByRole('button', { name: 'Next slide' }).click()
  await expect(hero.getByRole('heading', { name: 'iPhone 16' })).toBeVisible()
  await expect(phone).toHaveAttribute('aria-pressed', 'true')
  await expect(hero.getByRole('link', { name: 'Shop now' })).toHaveAttribute('href', '/products/apple-iphone-16')

  await camera.click()
  await expect(hero.getByRole('heading', { name: 'EOS R50' })).toBeVisible()
  await expect(camera).toHaveAttribute('aria-pressed', 'true')

  await hero.getByRole('button', { name: 'Previous slide' }).click()
  await expect(phone).toHaveAttribute('aria-pressed', 'true')
})

test('shows recent products newest first on focus, then matches as the shopper types', async ({page}) => {
  const search = page.getByRole('banner').getByRole('search')
  const input = search.getByRole('searchbox')
  const recent = search.getByRole('heading', { name: 'Recently viewed' })
  await page.goto('/')
  await input.click()
  await expect(recent).toHaveCount(0)
  for (const handle of ['apple-iphone-16', 'sony-wh-1000xm5', 'apple-iphone-16']) {
    await page.goto('/products/' + handle)
    await expect(page.getByRole('heading', {level:1})).toBeVisible()
  }
  await page.goto('/')
  await input.focus()
  await expect(recent).toBeVisible()
  const links = search.getByRole('link')
  await expect(links).toHaveCount(2)
  await expect(links.first()).toContainText('Apple iPhone 16')
  await expect(links.last()).toContainText('Sony WH-1000XM5')
  await input.fill('iPad')
  await expect(recent).toHaveCount(0)
  await expect(links.first()).toContainText('iPad')
  await input.clear()
  await expect(recent).toBeVisible()
  await input.press('ArrowDown')
  await expect(links.first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(input).toBeFocused()
  await expect(recent).toHaveCount(0)
  await input.click()
  await expect(recent).toBeVisible()
  await page.getByRole('heading', {level:1}).click()
  await expect(recent).toHaveCount(0)
  await input.click()
  await links.last().click()
  await expect(page).toHaveURL('/products/sony-wh-1000xm5')
})

test('recent search products respect shopping mode and institutional pricing on mobile', async ({page}) => {
  await page.setViewportSize({width:320, height:690})
  await page.goto('/products/sony-wh-1000xm5?buyer=institution')
  await expect(page.getByRole('heading', {level:1})).toBeVisible()
  const search = page.getByRole('banner').getByRole('search')
  await page.goto('/?buyer=business')
  await search.getByRole('searchbox').click()
  await expect(search.getByRole('link')).toHaveCount(0)
  await page.goto('/?buyer=institution')
  await search.getByRole('searchbox').click()
  const product = search.getByRole('link', {name:/Sony WH-1000XM5/})
  await expect(product).toBeVisible()
  await expect(product).toHaveAttribute('href', '/products/sony-wh-1000xm5?buyer=institution')
  await expect(search).not.toContainText('₹')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('shows product suggestions and submits search with Enter', async ({ page }) => {
  await page.goto('/')

  const search = page.getByRole('search')
  const input = search.getByRole('searchbox', { name: 'Search products' })
  await input.fill('iPhone 16')
  await expect(search.getByRole('link', { name: /Apple iPhone 16/ })).toBeVisible()
  await expect(search.getByRole('button', { name: /View all results/ })).toBeVisible()

  await input.press('Enter')
  await expect(page).toHaveURL((url) => url.pathname === '/search' && url.searchParams.get('q') === 'iPhone 16')
  await expect(page.getByRole('heading', { name: 'Results for “iPhone 16”', exact: true })).toBeVisible()
  await expect(page.getByRole('article').getByRole('heading', { name: 'Apple iPhone 16', exact: true })).toBeVisible()
})

test('offers a route back to the catalog when search finds nothing', async ({ page }) => {
  await page.goto('/')

  const input = page.getByRole('searchbox', { name: 'Search products' })
  await input.fill('no-such-dubee-device-9zz')
  await input.press('Enter')
  await expect(page.getByRole('heading', { name: 'No products found' })).toBeVisible()

  await page.getByRole('link', { name: 'Browse all products' }).click()
  await expect(page).toHaveURL((url) => url.pathname === '/collections/all')
  await expect(page.getByRole('heading', { name: 'All products', exact: true })).toBeVisible()
})

test('sorts the mobile collection and clears filters after an empty result', async ({ page }) => {
  await page.goto('/')
  const departments = page.getByRole('navigation', { name: 'Departments' })
  await departments.getByRole('link', { name: 'Mobiles', exact: true }).click()

  await expect(page).toHaveURL((url) => url.pathname === '/collections/mobiles')
  await expect(page.getByRole('heading', { name: 'Mobiles', exact: true })).toBeVisible()

  const cards = page.getByRole('article')
  const sort = page.getByRole('combobox', { name: 'Sort by' })
  const samsung = page.getByRole('checkbox', { name: 'Samsung', exact: true })
  const maximumPrice = page.getByRole('combobox', { name: 'Maximum price' })

  await sort.selectOption('low')
  await expect(cards.first().getByRole('heading')).toHaveText('Samsung Galaxy S24')
  await sort.selectOption('high')
  await expect(cards.first().getByRole('heading')).toHaveText('Apple iPhone 16')

  await samsung.check()
  await expect(cards).toHaveCount(1)
  await expect(cards.first().getByRole('heading')).toHaveText('Samsung Galaxy S24')

  await maximumPrice.selectOption('10000')
  await expect(page.getByRole('heading', { name: 'No products match your filters' })).toBeVisible()
  await expect(cards).toHaveCount(0)

  await page.getByRole('button', { name: 'Clear filters', exact: true }).click()
  await expect(samsung).not.toBeChecked()
  await expect(maximumPrice).toHaveValue('')
  await expect(sort).toHaveValue('high')
  await expect(cards.first().getByRole('heading')).toHaveText('Apple iPhone 16')
  await expect(cards.getByRole('heading', { name: 'Samsung Galaxy S24', exact: true })).toBeVisible()
})

test('saves a product card to the wishlist and can remove it there', async ({ page }) => {
  await page.goto('/collections/mobiles')

  const title = 'Apple iPhone 16'
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
  const save = card.getByRole('button', { name: 'Save to wishlist, ' + title, exact: true })
  const remove = card.getByRole('button', { name: 'Remove from wishlist, ' + title, exact: true })
  await expect(save).toHaveAttribute('aria-pressed', 'false')
  await save.click()
  await expect(remove).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('banner').getByRole('link', { name: 'Wishlist', exact: true }).click()
  await expect(page).toHaveURL((url) => url.pathname === '/wishlist')
  await expect(page.getByRole('heading', { name: 'My wishlist' })).toBeVisible()
  await expect(card).toBeVisible()

  await remove.click()
  await expect(page.getByRole('heading', { name: 'Your wishlist is empty' })).toBeVisible()
})

async function expectMobileLayout(page: Page) {
  await expect.poll(() => page.evaluate(() => ({
    viewport: window.innerWidth,
    overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth,
  }))).toEqual({ viewport: 390, overflow: 0 })

  await expect.poll(() => page.evaluate(() => {
    const visible = [...document.querySelectorAll('img')].filter((image) => {
      const bounds = image.getBoundingClientRect()
      return bounds.width > 0 && bounds.height > 0 &&
        bounds.left < window.innerWidth && bounds.right > 0 &&
        bounds.top < window.innerHeight && bounds.bottom > 0 &&
        getComputedStyle(image).visibility !== 'hidden'
    })
    if (!visible.length) return ['No images are in view']
    return visible
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src)
  }), { message: 'All images in the mobile viewport are loaded' }).toEqual([])
}

test.describe('390 px mobile browsing', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('shows the home page and collection without page overflow or missing visible images', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'WH-1000XM5', level: 1, exact: true })).toBeVisible()
    await expectMobileLayout(page)

    const categories = page.getByRole('region', { name: 'Shop by category' })
    await categories.getByRole('link', { name: 'Mobiles', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Mobiles', exact: true })).toBeVisible()
    const firstPhoto = page.getByRole('article').first().locator('img')
    await firstPhoto.scrollIntoViewIfNeeded()
    await expect.poll(() => firstPhoto.evaluate((image) => image instanceof HTMLImageElement ? image.naturalWidth : 0)).toBeGreaterThan(0)
    await expectMobileLayout(page)
  })
})
