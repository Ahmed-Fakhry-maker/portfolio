import type { Page } from '@playwright/test'
import { expect, still, test, visitIn } from './page.ts'

test.use(still)

const DARK = 'rgb(10, 15, 31)'
const LIGHT = 'rgb(246, 248, 252)'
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
  await page.getByRole('button', { name: 'Switch to light colours' }).click()
  await expectColour(page, LIGHT)
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#F6F8FC')
  await page.reload()
  await expectColour(page, LIGHT)
  await page.getByRole('button', { name: 'Switch to dark colours' }).press('Enter')
  await expectColour(page, DARK)
  await page.reload()
  await expectColour(page, DARK)
  await expect(page.getByRole('button', { name: 'Switch to light colours' })).toBeVisible()
})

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
  await page.getByRole('button', { name: 'Switch to light colours' }).click()
  await expectColour(page, LIGHT)
})

test('paper is always light, with plain words instead of the gradient', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ media: 'print' })
  await expectColour(page, LIGHT)
  const words = page.locator('h1 .gradient')
  await expect(words).toHaveCSS('background-image', 'none')
  await expect(words).toHaveCSS('-webkit-text-fill-color', 'rgb(29, 79, 208)')
})
