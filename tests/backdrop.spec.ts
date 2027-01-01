import { expect, test } from './page.ts'

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

test('the contours follow a finger and settle after release', async ({ page }) => {
  // Compare the same moments with and without a swipe, since the map itself keeps moving.
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  const input = await page.context().newCDPSession(page)
  await page.clock.runFor(64)
  const sample = async (ms: number) => {
    await page.clock.runFor(ms)
    return page.locator('.backdrop canvas').evaluate((map: HTMLCanvasElement) => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
      const lines = (x: number) => {
        ctx.clearRect(0, 0, 80, 80)
        ctx.drawImage(map, x - 40, 150, 80, 80, 0, 0, 80, 80)
        return Array.from(ctx.getImageData(0, 0, 80, 80).data.filter((_, i) => i % 4 === 3))
      }
      return { left: lines(70), right: lines(320) }
    })
  }
  const play = async (swipe: boolean) => {
    await page.goto('/')
    await expect(page.locator('html.ready')).toBeAttached()
    await page.evaluate(() => document.fonts.ready)
    await page.clock.runFor(320)
    if (swipe) await input.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: 320, y: 190 }],
    })
    const down = await sample(192)
    if (swipe) {
      // The browser can coalesce touch moves after it takes over native panning.
      await page.evaluate(() => {
        addEventListener('touchmove', (event) => {
          if (event.touches[0].clientX <= 71) document.body.dataset.arrived = ''
        }, { passive: true })
      })
      for (const x of [230, 150, 71, 70, 69]) {
        await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 190 }] })
      }
      await expect(page.locator('body')).toHaveAttribute('data-arrived', '')
    }
    const moved = await sample(384)
    if (swipe) await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    return { down, moved, up: await sample(1440) }
  }
  const idle = await play(false)
  const drag = await play(true)
  const difference = (a: number[], b: number[]) =>
    a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0)
  const start = difference(drag.down.right, idle.down.right)
  const end = difference(drag.moved.left, idle.moved.left)
  expect(start).toBeGreaterThan(2 * difference(drag.down.left, idle.down.left))
  expect(end).toBeGreaterThan(2 * difference(drag.moved.right, idle.moved.right))
  expect(difference(drag.up.left, idle.up.left)).toBeLessThan(end / 2)
})

test('swiping over the map still scrolls the page', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html.ready')).toBeAttached()
  const input = await page.context().newCDPSession(page)
  for (const y of [310, 270, 220, 150]) {
    await input.send('Input.dispatchTouchEvent', {
      type: y === 310 ? 'touchStart' : 'touchMove', touchPoints: [{ x: 190, y }],
    })
  }
  await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60)
})

test('reduced motion keeps the map still during touch', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
  const image = () =>
    page.locator('.backdrop canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  const before = await image()
  await page.touchscreen.tap(200, 200)
  await page.evaluate(() => new Promise<void>((done) => {
    requestAnimationFrame(() => requestAnimationFrame(() => done()))
  }))
  expect((await image()) === before).toBe(true)
})
