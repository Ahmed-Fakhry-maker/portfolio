import type { Page } from '@playwright/test'
import { enterCode } from './archive.ts'
import { expect, PROJECTS, still, test, visitIn } from './page.ts'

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
  const logo = page.locator('.header .logo')
  await logo.click()
  await enterCode(page)
  await expectColour(page, 'rgb(244, 248, 245)')
  await logo.click()
  await expectColour(page, LIGHT)
})

test('the logo returns to the top in both palettes without closing the open project', async ({ page }) => {
  await page.goto('/?from=portfolio')
  const home = page.url()
  const logo = page.getByRole('button', { name: 'Doctor Doom palette' })
  await expect(logo).not.toHaveAttribute('title')
  const icon = page.locator('link[rel=icon][type="image/svg+xml"]')
  const originalIcon = await icon.getAttribute('href')
  const accents = () => page.locator('.band .name').evaluateAll((names) =>
    names.map((name) => getComputedStyle(name).color),
  )
  const original = await accents()
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  const row = page.locator('#perch .row')
  await row.click()
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await logo.click()
  await enterCode(page)
  await expect(page).toHaveURL(home)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator('.nav [aria-current]')).toHaveAccessibleName('Dossier')
  await expect(logo).toHaveAttribute('aria-pressed', 'true')
  await expect(logo.locator('img')).toBeVisible()
  await expect(logo).not.toHaveAttribute('title')
  await expect(icon).toHaveAttribute('href', '/doom.svg')
  await expectColour(page, 'rgb(8, 20, 16)')
  const alternate = await accents()
  expect(new Set(alternate).size).toBe(7)
  expect(alternate.every((accent, i) => accent !== original[i])).toBe(true)
  await expect(page.locator('#perch .button.fill')).toHaveCSS('background-color', alternate[1])
  await expect(page.locator('#perch .project-art')).toHaveCSS('color', alternate[1])
  await page.locator('.nav a[href="#contact"]').click()
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await logo.press('Enter')
  await expectColour(page, DARK)
  await expect(icon).toHaveAttribute('href', originalIcon!)
  await expect(logo.locator('svg')).toBeVisible()
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  expect(await accents()).toEqual(original)
  await expect(page).toHaveURL(home)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(page.locator('.nav [aria-current]')).toHaveText('About')
})

test('the archives change the whole portfolio and preserve the work and links', async ({ page }) => {
  await page.goto('/')
  const checkHighlights = async () => {
    await expect(page.locator('.words').getByText('Software Developer', { exact: true })).toBeVisible()
    await expect(page.locator('#about .details')).toContainText('12+ Oracle reports')
    await expect(page.locator('#framelab .what')).toContainText('22 CV templates')
    await expect(page.locator('#joy-studio .what')).toContainText('128 browser games')
  }
  await checkHighlights()
  const logo = page.locator('.header .logo')
  const title = await page.title()
  const copy = await page.locator('main').textContent()
  const destinations = () => page.locator('main a').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')),
  )
  const links = await destinations()
  await logo.click()
  await enterCode(page)
  await expect(page).toHaveTitle(/Doom’s Archives/)
  await expect(page.locator('.nav .label:visible')).toHaveText([
    'Dossier', 'Inventions', 'Arsenal', 'Records', 'Send word',
  ])
  await expect(page.locator('h1')).toHaveText('Doom’s Archives Ahmed Fakhry')
  await expect(page.locator('#about')).toContainText('Service record')
  await checkHighlights()
  await expect(page.locator('.row .name')).toHaveText(PROJECTS)
  await expect(page.locator('#mavora .verdict')).toBeVisible()
  const verdicts = await page.locator('.verdict').allTextContents()
  expect(new Set(verdicts).size).toBe(PROJECTS.length)
  await expect(page.locator('#skills-title')).toHaveText('Technical arsenal')
  await expect(page.locator('#background')).toContainText('Academic record')
  await expect(page.locator('#contact h2')).toHaveText('State your proposal.')
  expect(await destinations()).toEqual(links)

  await page.reload()
  await expect(page.locator('h1')).toContainText('Doom’s Archives')
  await logo.click()
  await expect(page).toHaveTitle(title)
  await expect(page.locator('.verdict')).toHaveCount(0)
  expect(await page.locator('main').textContent()).toBe(copy)
})

test('Doom swaps all five navigation icons and both theme icons, then restores them', async ({ page }) => {
  await page.goto('/')
  const logo = page.locator('.header .logo')
  const icon = page.locator('link[rel=icon][type="image/svg+xml"]')
  const originalIcon = await icon.getAttribute('href')
  const outlines = () => page.locator('.nav a svg, .theme .sun, .theme .moon').evaluateAll((icons) =>
    icons.map((icon) => (icon.querySelector('path') ?? icon).getAttribute('d')),
  )
  const original = await outlines()
  expect(original).toHaveLength(7)
  await logo.click()
  await enterCode(page)
  const doom = await outlines()
  expect(doom).toHaveLength(7)
  expect(new Set(doom).size).toBe(7)
  expect(doom.every((path, i) => path && path !== original[i])).toBe(true)
  await expect(page.locator('.theme .sun')).toBeVisible()
  await expect(page.locator('.theme .moon')).toBeHidden()
  await page.locator('.theme').click()
  await expect(logo.locator('img')).toHaveCSS('content', /doom\.svg#white/)
  await expect(icon).toHaveAttribute('href', '/doom.svg#white')
  await expect(page.locator('.theme .moon')).toBeVisible()
  await expect(page.locator('.theme .sun')).toBeHidden()
  await page.reload()
  await expect(logo).toHaveAttribute('aria-pressed', 'true')
  await expect(logo.locator('img')).toHaveCSS('content', /doom\.svg#white/)
  await expect(icon).toHaveAttribute('href', '/doom.svg#white')
  expect(await outlines()).toEqual(doom)
  await logo.click()
  await expect(icon).toHaveAttribute('href', originalIcon!)
  expect(await outlines()).toEqual(original)
  await expect(page.locator('.theme .moon')).toBeVisible()
})

test.describe('the palette on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('a tap is remembered independently of light and dark mode', async ({ page }) => {
    await visitIn(page, 'light')
    const logo = page.locator('.header .logo')
    await page.locator('.nav a[href="#background"]').tap()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    await logo.tap()
    await expect(page.locator('.archive-seal img')).toHaveCSS('content', /doom\.svg#white/)
    await enterCode(page, true)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    await expectColour(page, 'rgb(244, 248, 245)')
    await page.reload()
    await expect(logo).toHaveAttribute('aria-pressed', 'true')
    await page.locator('.theme').tap()
    await expectColour(page, 'rgb(8, 20, 16)')
    await expect(logo.locator('img')).toHaveCSS('content', 'normal')
    await expect(page.locator('link[rel=icon][type="image/svg+xml"]')).toHaveAttribute('href', '/doom.svg')
    await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#081410')
    await page.locator('.theme').tap()
    await page.locator('.nav a[href="#contact"]').tap()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    await page.locator('.chat-launcher').tap()
    await expect(page.locator('.chat-head .logo img')).toHaveCSS('content', /doom\.svg#white/)
    await expect(page.locator('.chat-head .logo')).not.toHaveAttribute('title')
    await page.locator('.chat-head .logo').tap()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(logo).toHaveAttribute('aria-pressed', 'false')
    await expectColour(page, LIGHT)
    await page.reload()
    await expectColour(page, LIGHT)
    await expect(logo.locator('svg')).toBeVisible()
  })
})

test('paper is always light, with plain words instead of the gradient', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ media: 'print' })
  await expectColour(page, LIGHT)
  const words = page.locator('h1 .gradient')
  await expect(words).toHaveCSS('background-image', 'none')
  await expect(words).toHaveCSS('-webkit-text-fill-color', 'rgb(161, 58, 20)')
})
