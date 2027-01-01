import { expect, test } from '@playwright/test'

test('dashboard loads, charts render, and no overflow exists', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Company intelligence dashboard' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Tarangini Packaging Private Limited', exact: true })).toBeVisible()
  await expect(page.locator('section#financials svg').first()).toBeVisible()
  await expect(page.locator('section#journey')).toBeVisible()
  await expect(page.locator('section#data-quality')).toBeVisible()
  await expect(page.locator('section#filings')).toBeVisible()
  const brokenImages = await page.evaluate(() =>
    [...document.querySelectorAll('img')].filter(
      (image) => !image.complete || image.naturalWidth === 0,
    ).length,
  )
  expect(brokenImages).toBe(0)
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
  if (testInfo.project.name === 'desktop') {
    await page.screenshot({ path: testInfo.outputPath('dashboard-desktop.png'), fullPage: true })
  }
  if (testInfo.project.name === 'mobile' || testInfo.project.name === 'tablet') {
    await page.screenshot({ path: testInfo.outputPath('dashboard-mobile.png'), fullPage: true })
  }
})

test('navigation and company search work', async ({ page }, testInfo) => {
  await page.goto('/')
  if (
    testInfo.project.name === 'mobile' ||
    testInfo.project.name === 'tablet'
  ) {
    await page.getByRole('button', { name: 'Toggle navigation' }).click()
  }
  const financials = page.getByRole('link', { name: 'Financials' }).last()
  await financials.click()
  await expect(page).toHaveURL(/#financials$/)
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Toggle navigation' }).click()
  }
  const search = page.locator('input[aria-label="Search company"]:visible')
  await search.fill('Tarangini')
  await search.press('Enter')
  await expect(page.getByRole('status')).toContainText('Current dataset')
})

test('timeline and anomaly details expand and collapse', async ({ page }) => {
  await page.goto('/')
  const timelineButton = page.locator('section#journey button').first()
  await timelineButton.click()
  await expect(page.locator('section#journey pre').first()).toBeVisible()
  await timelineButton.click()
  await expect(page.locator('section#journey pre').first()).not.toBeVisible()
  const anomalyButton = page.getByRole('button', { name: /Expand Duplicate filing ID S1081/ })
  await anomalyButton.click()
  await expect(page.getByText('What was detected:', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: /Collapse Duplicate filing ID S1081/ }).click()
})

test('filing register search, filters, sorting and expansion work', async ({ page }) => {
  await page.goto('/')
  const search = page.getByLabel('Search filing ID or type')
  await search.fill('S1081')
  await expect(page.getByText('S1081', { exact: false }).first()).toBeVisible()
  await page.getByLabel('Filter by financial year').selectOption('2018-19')
  await page.getByLabel('Filter by filing category').selectOption('Financial')
  await page.getByRole('button', { name: 'Date ↓' }).click()
  await expect(page.getByRole('button', { name: 'Date ↑' })).toBeVisible()
  const expand = page.getByRole('button', { name: /Expand filing S1081/ }).first()
  await expand.click()
  await expect(page.locator('section#filings pre:visible').first()).toBeVisible()
})

test('mobile navigation opens and closes', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile')
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Toggle navigation' })
  await toggle.click()
  await expect(page.getByRole('link', { name: 'Overview' }).and(page.locator(':visible'))).toBeVisible()
  await toggle.click()
  await expect(page.getByRole('link', { name: 'Overview' }).and(page.locator(':visible'))).not.toBeVisible()
})

test('records initial load timing and JavaScript resource sizes', async ({
  page,
}, testInfo) => {
  await page.goto('/', { waitUntil: 'load' })
  await expect(page.locator('section#financials svg').first()).toBeVisible()
  const timing = await page.evaluate(() => {
    const navigation = performance.getEntriesByType(
      'navigation',
    )[0] as PerformanceNavigationTiming
    const scripts = performance
      .getEntriesByType('resource')
      .filter((entry) => /\.(?:js|ts|tsx)(?:\?|$)/.test(entry.name))
      .map((entry) => ({
        name: entry.name.split('/').pop() ?? entry.name,
        encodedBytes: (entry as PerformanceResourceTiming).encodedBodySize,
      }))
    return {
      domContentLoadedMs:
        navigation.domContentLoadedEventEnd - navigation.startTime,
      loadMs: navigation.loadEventEnd - navigation.startTime,
      scripts,
    }
  })
  expect(timing.loadMs).toBeGreaterThan(0)
  expect(timing.loadMs).toBeLessThan(5_000)
  expect(timing.scripts.length).toBeGreaterThan(0)
  console.log(
    `PERF ${testInfo.project.name} load=${timing.loadMs.toFixed(1)}ms dom=${timing.domContentLoadedMs.toFixed(1)}ms scripts=${JSON.stringify(timing.scripts)}`,
  )
})
