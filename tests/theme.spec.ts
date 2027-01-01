import type { Page } from '@playwright/test'
import { expect, still, test, visitIn } from './page.ts'

test.use(still)

const DARK = 'rgb(25, 20, 28)'
const LIGHT = 'rgb(255, 250, 243)'
const expectColour = (page: Page, colour: string) =>
  expect(page.locator('body')).toHaveCSS('background-color', colour)

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the page opens in dark on a device set to ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/')
    await expectColour(page, DARK)
  })
}

test('the button changes the colours, and the browser remembers them', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expectColour(page, LIGHT)
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#FFFAF3')
  await page.reload()
  await expectColour(page, LIGHT)
  await page.getByRole('button', { name: 'Switch to dark mode' }).press('Enter')
  await expectColour(page, DARK)
  await page.reload()
  await expectColour(page, DARK)
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
})

for (const theme of ['dark', 'light'] as const) {
  test(`each project carries its own accent into its open panel in ${theme} mode`, async ({ page }) => {
    await visitIn(page, theme)
    const rows = page.locator('.band')
    const colours = new Set<string>()
    for (const band of await rows.all()) {
      const row = band.locator('.row')
      const accent = await row.locator('.name').evaluate((el) => getComputedStyle(el).color)
      colours.add(accent)
      if ((await row.getAttribute('aria-expanded')) === 'false') await row.press('Enter')
      await expect(band.locator('.sign')).toHaveCSS('background-color', accent)
      await expect(band.locator('.button.fill')).toHaveCSS('background-color', accent)
      const openColour = await band.evaluate((el) => getComputedStyle(el).backgroundColor)
      await row.press('Enter')
      await expect(band).not.toHaveCSS('background-color', openColour)
    }
    expect(colours.size).toBe(await rows.count())
  })
}

test('the chosen colours are there before the page scripts run', async ({ browser }) => {
  const page = await browser.newPage()
  await page.route('**/assets/*.js', (route) => route.abort())
  await visitIn(page, 'light')
  await expectColour(page, LIGHT)
  await expect(page.locator('.theme .moon')).toBeVisible()
  await expect(page.locator('.theme .sun')).toBeHidden()
  await page.close()
})

test('the button also works in a browser that keeps nothing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Not allowed', 'SecurityError')
      },
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expectColour(page, LIGHT)
})

test('paper is always light, with plain words instead of the gradient', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ media: 'print' })
  await expectColour(page, LIGHT)
  const words = page.locator('h1 .gradient')
  await expect(words).toHaveCSS('background-image', 'none')
  await expect(words).toHaveCSS('-webkit-text-fill-color', 'rgb(161, 58, 20)')
})
