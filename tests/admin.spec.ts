import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { addDays, dateLabel, indiaToday } from '../src/admin/dates'

const reports = ['Overview', 'Sales & orders', 'Traffic', 'Customers', 'Products']
const metric = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp('^' + name + '\\b', 'i') }).filter({ hasText: /\d/ })

test('storefront navigation and account menus have no link to the console', async ({ page }) => {
  for (const route of ['/', '/orders', '/?buyer=business', '/products/sony-wh-1000xm5', '/?buyer=institution']) {
    await page.goto(route)
    const account = page.getByRole('button', { name: 'My account' })
    await expect(account).toBeVisible()
    await expect(page.locator('a[href*="admin-console"]')).toHaveCount(0)
    await account.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('a[href*="admin-console"]')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Reports' })).toHaveCount(0)
  }
})

test('direct URLs open the standalone sample overview with four headline metrics', async ({ page }) => {
  for (const route of ['/admin-console', '/admin-console/']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { name: 'Store overview', level: 1 })).toBeVisible()
    await expect(page.getByText('Sample data', { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /^Cart,/ })).toHaveCount(0)
    for (const name of ['Orders', 'Gross sales', 'Website visits', 'Users with no orders']) {
      await expect(metric(page, name)).toBeVisible()
    }
  }
})

test('date presets and a custom range update the report and downloaded CSV', async ({ page }) => {
  await page.goto('/admin-console')
  const picker = page.getByRole('button', { name: /^Date range/ })
  const dialog = page.getByRole('dialog', { name: 'Date range' })
  const visits = metric(page, 'Website visits')
  const initial = await visits.innerText()
  await picker.click()
  for (const name of ['Last 30 days', 'Last 90 days']) {
    await expect(dialog.getByRole('button', { name, exact: true })).toBeVisible()
  }
  await dialog.getByRole('button', { name: 'Last 7 days', exact: true }).click()
  await dialog.getByRole('button', { name: 'Apply' }).click()
  await expect(dialog).not.toBeVisible()
  await expect(visits).not.toHaveText(initial)

  const today = indiaToday()
  const range = { start: addDays(today, -16), end: addDays(today, -5) }
  await picker.click()
  await dialog.getByRole('button', { name: 'Custom range' }).click()
  await dialog.getByLabel('From', { exact: true }).fill(range.start)
  await dialog.getByLabel('To', { exact: true }).fill(range.end)
  await dialog.getByRole('button', { name: 'Apply' }).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.getByText(dateLabel(range), { exact: false }).first()).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/\.csv$/i)
  const csv = await readFile(await file.path(), 'utf8')
  expect(csv).toMatch(/Sample data/i)
  expect(csv.includes(dateLabel(range)) || (csv.includes(range.start) && csv.includes(range.end))).toBe(true)
})

test('every report fits a narrow phone without horizontal page scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/admin-console')
  const nav = page.getByRole('navigation', { name: 'Reports' })
  for (const name of reports) {
    await nav.getByRole('button', { name, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBe(360)
  }
})

test('orders trend can be grouped, compared and explored with the keyboard', async ({page}) => {
  await page.goto('/admin-console')
  await metric(page,'Orders').click()
  const graph = page.getByRole('slider', {name:'Explore orders'})
  await expect(graph).toHaveAttribute('aria-valuemax','29')
  await page.getByLabel('Chart interval').selectOption('7')
  await expect(graph).toHaveAttribute('aria-valuemax','4')
  await expect(page.getByText('Final interval covers 2 days.')).toBeVisible()
  await graph.press('Home')
  await expect(graph).toHaveAttribute('aria-valuenow','0')
  await graph.press('ArrowRight')
  await expect(graph).toHaveAttribute('aria-valuenow','1')
  await expect(graph).toHaveAttribute('aria-valuetext',/previous period/)
  await page.getByRole('button',{name:'Previous period'}).click()
  await expect(graph).not.toHaveAttribute('aria-valuetext',/previous period/)
})

test('validates the custom dates and preserves the chosen period across reports', async ({page}) => {
  await page.goto('/admin-console')
  const picker = page.getByRole('button', {name:/^Date range/})
  await picker.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('To', {exact:true}).fill(addDays(indiaToday(),-40))
  await expect(dialog.getByRole('alert')).toContainText('end date')
  await expect(dialog.getByRole('button',{name:'Apply'})).toBeDisabled()
  await dialog.getByRole('button',{name:'Today', exact:true}).click()
  await dialog.getByRole('button',{name:'Apply'}).click()
  await page.getByRole('button',{name:'Customers',exact:true}).click()
  await expect(picker).toContainText('Today')
  await expect(page.getByText('Never ordered',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Metric guide'}).click()
  await expect(page.getByRole('dialog')).toContainText('Guests are excluded')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Metric guide'})).toBeFocused()
})

test('finds catalogue products, handles no matches and sorts sales', async ({page}) => {
  await page.goto('/admin-console')
  await page.getByRole('button',{name:'View all'}).click()
  const search = page.getByRole('searchbox',{name:'Search products'})
  await search.fill('unlisted')
  await expect(page.getByText('No products match your search.',{exact:false})).toBeVisible()
  await page.getByRole('button',{name:'Clear search'}).click()
  await search.fill('iPhone')
  await expect(page.getByRole('row')).toHaveCount(2)
  await expect(page.getByText('Apple iPhone 16')).toBeVisible()
  await search.clear()
  const column = page.getByRole('columnheader',{name:/Gross sales/})
  await column.getByRole('button').click()
  await expect(column).toHaveAttribute('aria-sort','ascending')
})
