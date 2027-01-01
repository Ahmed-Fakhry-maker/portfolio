import type { Locator } from '@playwright/test'
import { expect, PROJECTS, test } from './page.ts'

const image = (canvas: Locator) =>
  canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL())

// Exercise closed rows so idle movement from an open panel cannot pass the interaction checks.
for (const mobile of [false, true]) {
  test.describe(mobile ? 'touch' : 'mouse', () => {
    test.use({
      viewport: { width: mobile ? 390 : 1280, height: 844 },
      hasTouch: mobile,
      isMobile: mobile,
    })

    test('all seven illustrations react without opening the row', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('html.ready')).toBeAttached()
      await page.mouse.move(0, 0)
      const bands = page.locator('.band')
      await expect(bands).toHaveCount(PROJECTS.length)
      await bands.first().locator('.row').evaluate((el: HTMLButtonElement) => el.click())
      await expect(page.locator('.sliding')).toHaveCount(0)
      const session = await page.context().newCDPSession(page)
      const pictures = new Set<string>()
      for (const band of await bands.all()) {
        const row = band.locator('.row')
        const art = band.locator('.project-art')
        await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await expect(art).toHaveCSS('pointer-events', 'none')
        await expect.poll(() => art.evaluate((el: HTMLCanvasElement) => el.width >= el.clientWidth)).toBe(true)
        const box = (await row.boundingBox())!
        const x = box.x + box.width * 0.73
        const y = box.y + box.height / 2
        const before = await image(art)
        pictures.add(before)
        if (mobile) {
          await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
          await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 115, y }] })
        } else {
          await page.mouse.move(x, y)
        }
        await expect.poll(async () => (await image(art)) !== before).toBe(true)
        if (mobile) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        else await page.mouse.move(0, 0)
        await expect(row).toHaveAttribute('aria-expanded', 'false')
      }
      expect(pictures.size).toBe(PROJECTS.length)
    })
  })
}

test('reduced motion keeps the pattern still and controls usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const art = page.locator('#mavora .project-art')
  await art.scrollIntoViewIfNeeded()
  await expect.poll(() => art.evaluate((el: HTMLCanvasElement) => el.width >= el.clientWidth)).toBe(true)
  const before = await image(art)
  await page.locator('#mavora .row').hover()
  await page.locator('#mavora .button.fill').focus()
  await page.evaluate(() => new Promise<void>((done) => {
    requestAnimationFrame(() => requestAnimationFrame(() => done()))
  }))
  expect((await image(art)) === before).toBe(true)
  await page.locator('#perch .row').press('Enter')
  await expect(page.locator('#perch .panel')).toBeVisible()
})
