import type { Page } from '@playwright/test'
import { enterCode } from './archive.ts'
import { expect, still, test } from './page.ts'

/** The words that aren't typed yet, without closed projects: on the screen or anywhere, in one part of the page. */
const untyped = (page: Page, where: 'anywhere' | 'on screen', part = '.page') =>
  page.evaluate(
    ([where, part]) => {
      const ranges = ([...(CSS.highlights.get('untyped') ?? [])] as Range[]).filter((range) =>
        range.startContainer.parentElement!.closest(part),
      )
      const seen = (el: Range | Element) => {
        const box = el.getClientRects()[0]
        return box && (where === 'anywhere' || (box.top < innerHeight && box.bottom > 0))
      }
      return [
        ...ranges.filter((range) => seen(range)).map((range) => range.toString()),
        ...[...document.querySelectorAll(`${part} .waiting`)]
          .filter((el) => seen(el))
          .map((el) => el.tagName),
      ]
    },
    [where, part] as const,
  )
const typed = (page: Page) =>
  expect.poll(() => untyped(page, 'on screen'), { timeout: 8000, intervals: [50] }).toEqual([])

/**
 * Ms from the moment the typing starts until now. Not from the start of the visit: how long the
 * test computer takes to load the page isn't what the typing tests check.
 */
const typingFor = (page: Page) =>
  page.evaluate(() => performance.now() - (window as unknown as { started: number }).started)
const timeTyping = (page: Page) =>
  page.addInitScript(() => {
    const seen = new MutationObserver(() => {
      if (!document.documentElement?.classList.contains('ready')) return
      ;(window as unknown as { started: number }).started = performance.now()
      seen.disconnect()
    })
    seen.observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })

test('opening the archives while typing reveals the new words and types later sections', async ({ page }) => {
  await page.goto('/')
  const logo = page.locator('.header .logo')
  await page.locator('.words .caret').waitFor({ state: 'attached' })
  await logo.click()
  await enterCode(page)
  await expect(page.locator('h1')).toContainText('Doom’s Archives')
  expect(await untyped(page, 'anywhere', '.words')).toEqual([])
  expect(await untyped(page, 'anywhere', '.contact')).toContain('State your proposal.')
  await page.locator('#contact').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await typed(page)
  await logo.click()
  await expect(page.locator('#contact h2')).toHaveText("Let's build something that ships.")
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  expect(await untyped(page, 'anywhere', '.contact')).toEqual([])
  expect(await untyped(page, 'on screen', '.words')).toEqual([])
})

/** Stops the frames for three seconds in the middle of the typing, with the tab hidden or not. */
const breakInTyping = async (page: Page, hidden: boolean) => {
  await page.addInitScript(() => {
    const frames = window as unknown as { paused: boolean; waiting: FrameRequestCallback[] }
    const draw = window.requestAnimationFrame.bind(window)
    frames.waiting = []
    window.requestAnimationFrame = (then) =>
      draw((now) => (frames.paused ? frames.waiting.push(then) : then(now)))
  })
  await page.goto('/')
  await expect.poll(() => untyped(page, 'on screen')).not.toHaveLength(0)
  await page.waitForFunction(() => document.documentElement.classList.contains('ready'))
  await page.waitForTimeout(300)
  await page.evaluate((hidden) => {
    ;(window as unknown as { paused: boolean }).paused = true
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await page.waitForTimeout(3000)
  await page.evaluate(() => {
    const frames = window as unknown as { paused: boolean; waiting: FrameRequestCallback[] }
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
    document.dispatchEvent(new Event('visibilitychange'))
    frames.paused = false
    for (const then of frames.waiting.splice(0)) requestAnimationFrame(then)
  })
}

/**
 * These tests hold the typing to the clock. When this computer is short of memory, it can freeze a
 * page for seconds, timers and all, which no page can help; a run that happens to hit that is tried
 * again. Three slow runs in a row are a real slowdown.
 */
test.describe('against the clock', () => {
  test.describe.configure({ retries: 2 })

  test('the first screen types itself quickly, and nothing moves', async ({ page }) => {
    await timeTyping(page)
    await page.goto('/')
    expect((await untyped(page, 'anywhere')).length).toBeGreaterThan(40)
    await typed(page)
    expect(await typingFor(page)).toBeLessThan(4000)
    const moved = await page.evaluate(async () => {
      const shifts: number[] = []
      new PerformanceObserver((list) => {
        for (const shift of list.getEntries())
          shifts.push((shift as unknown as { value: number }).value)
      }).observe({ type: 'layout-shift', buffered: true })
      await new Promise((done) => setTimeout(done, 100))
      return shifts.reduce((sum, value) => sum + value, 0)
    })
    expect(moved).toBeLessThan(0.01)
  })

  test('a slow computer, at ten frames a second, types just as fast', async ({ page }) => {
    await page.addInitScript(() => {
      window.requestAnimationFrame = (draw) => window.setTimeout(() => draw(performance.now()), 100)
      window.cancelAnimationFrame = (id) => clearTimeout(id)
    })
    await timeTyping(page)
    await page.goto('/')
    await typed(page)
    expect(await typingFor(page)).toBeLessThan(4000)
  })

  test('a computer that stops drawing for a moment catches up, and the typing ends on time', async ({
    page,
  }) => {
    await breakInTyping(page, false)
    await expect.poll(() => untyped(page, 'on screen'), { timeout: 1000 }).toEqual([])
  })
})

test('each part waits until it is reached, and no line on the screen stays blank', async ({
  page,
}) => {
  await page.goto('/')
  await typed(page)
  expect(await untyped(page, 'anywhere')).toContain('Get in touch')
  const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  for (let y = 0; y < end + 500; y += 500) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y)
    await typed(page)
  }
  expect(await untyped(page, 'anywhere')).toEqual([])
  await expect(page.locator('.caret')).toHaveCount(0)
})

test('a project types its facts when it opens, and never twice', async ({ page }) => {
  await page.goto('/')
  await typed(page)
  const row = page.getByRole('button', { name: /^Perch/ })
  await row.click()
  expect((await untyped(page, 'anywhere', '#perch')).join()).toContain('18,000 lines')
  await typed(page)
  await row.click()
  await row.click()
  expect(await untyped(page, 'anywhere', '#perch')).toEqual([])
})

test('a part is complete at once when the keyboard reaches it', async ({ page }) => {
  await page.goto('/')
  const way = page.locator('.contact a.way').first()
  await way.focus()
  const left = await way.evaluate((part) => {
    const ranges = [...(CSS.highlights.get('untyped') ?? [])] as Range[]
    return ranges.filter((range) => part.contains(range.startContainer)).length
  })
  expect(left).toBe(0)
  await expect(way.locator('.waiting')).toHaveCount(0)
})

test('paper gets the whole text, also in the middle of typing', async ({ page }) => {
  await page.goto('/')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.contact .way svg').first()).toHaveCSS('opacity', '1')
  for (const caret of await page.locator('.caret').all()) await expect(caret).toBeHidden()
})

test('if the scripts never arrive, the text appears by itself', async ({ browser }) => {
  const page = await browser.newPage()
  await page.route('**/*.js', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('h1')).toBeHidden()
  await expect(page.locator('h1')).toBeVisible({ timeout: 5000 })
  await page.close()
})

test('the gradient words type themselves too', async ({ page }) => {
  await page.goto('/')
  const words = page.locator('h1 .gradient')
  const covered = () => words.evaluate((el) => el.style.getPropertyValue('--untyped'))
  expect(await covered()).toBe('100%')
  const seen: number[] = []
  while (await covered()) {
    seen.push(parseFloat(await covered()) || 0)
    await page.waitForTimeout(40)
  }
  const widths = seen.filter((left, i) => left !== seen[i - 1])
  expect(widths.length, 'steps from covered to typed').toBeGreaterThan(5)
})

test('in a background tab the typing waits, and goes on where it stopped', async ({ page }) => {
  await breakInTyping(page, true)
  await page.waitForTimeout(100)
  expect(await untyped(page, 'on screen')).not.toEqual([])
  await typed(page)
})

test('a font that never arrives does not hold the words back', async ({ page }) => {
  await page.route('**/*.woff2', () => {})
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.locator('html.ready')).toBeAttached()
  await typed(page)
})

test.describe('with animations turned off', () => {
  test.use(still)
  test('the whole text is there at once', async ({ page }) => {
    await page.goto('/')
    expect(await untyped(page, 'anywhere')).toEqual([])
    await expect(page.locator('.caret')).toHaveCount(0)
  })
})
