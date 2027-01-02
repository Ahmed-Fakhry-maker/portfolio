import type { Locator, Page } from '@playwright/test'
import { enterCode } from './archive.ts'
import { expect, PROJECTS, still, test } from './page.ts'

const band = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp(`^${name}`) })
const open = (page: Page) => page.locator('.row[aria-expanded=true] .name')
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0)

/**
 * Where the band of a project is in the screen below the bar, and whether the page is scrolled as
 * far as it goes.
 */
const placeOf = (row: Locator) =>
  row.evaluate((el) => {
    const bar = document.querySelector('.header')!.getBoundingClientRect().height
    const { top, bottom, height } = el.closest('.band')!.getBoundingClientRect()
    const end = document.documentElement.scrollHeight - innerHeight
    return {
      top: top - bar,
      below: innerHeight - bottom,
      taller: height > innerHeight - bar,
      atEnd: scrollY <= 0 || scrollY >= end - 1,
    }
  })

test('one project is open at a time', async ({ page }) => {
  await page.goto('/')
  await expect(open(page)).toHaveText(['Mavora'])
  for (const name of [...PROJECTS.slice(1).reverse(), 'Mavora']) {
    const row = band(page, name)
    await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await row.click()
    await settled(page)
    await expect(open(page)).toHaveText([name])
    await expect(page.locator('.panel:visible')).toHaveCount(1)
    await expect(page.locator('.sliding')).toHaveCount(0)
  }
})

test('a closed project stays where it is on the screen', async ({ page }) => {
  await page.goto('/')
  const row = band(page, 'Mavora')
  await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const top = () => row.evaluate((el) => el.getBoundingClientRect().top)
  const before = await top()
  await row.click()
  await settled(page)
  expect(Math.abs((await top()) - before)).toBeLessThan(1.5)
  await expect(open(page)).toHaveCount(0)
})

test('projects open and close from the keyboard', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html.ready')).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to projects' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(band(page, 'Mavora')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(band(page, 'Mavora')).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('Tab')
  await expect(band(page, 'Perch')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(band(page, 'Perch')).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Website' })).toBeFocused()
})

test.describe('with animations turned off', () => {
  test.use(still)
  test('project toggles stay beside the titles and clear of chat in both palettes', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    for (const doom of [false, true]) {
      if (doom) {
        await page.locator('.header .logo').click()
        await enterCode(page)
      }
      for (const width of [305, 320, 375, 390, 700, 768, 1100, 1440]) {
        await page.setViewportSize({ width, height: 812 })
        const signs = page.locator('.row .name .sign')
        await expect(signs).toHaveCount(PROJECTS.length)
        const tallest = await page.locator('.row .name').evaluateAll((names) =>
          Math.max(...names.map((name) => name.getBoundingClientRect().height)),
        )
        expect(tallest, `single-line titles at ${width}px`).toBeLessThanOrEqual(43)
        const chat = (await page.locator('.chat-launcher').boundingBox())!
        const right = await signs.evaluateAll((items) =>
          Math.max(...items.map((item) => item.getBoundingClientRect().right)),
        )
        expect(right, `width ${width}, doom ${doom}`).toBeLessThanOrEqual(chat.x - 8)
      }
      await page.setViewportSize({ width: 320, height: 720 })
      await page.locator('#ummah .sign').click()
      await expect(open(page)).toHaveText(['Ummah Academy'])
      await page.locator('#ummah .sign').click()
      await expect(open(page)).toHaveCount(0)
    }
  })

  test('projects open without sliding', async ({ page }) => {
    await page.goto('/')
    await band(page, 'Paylane').click()
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await expect(open(page)).toHaveText(['Paylane'])
  })

  // Headless Chrome skips smooth scrolling, so the middle is checked where the page jumps there.
  // On the short phone an open project is taller than the screen, so it starts under the bar instead.
  const screens = {
    desktop: { width: 1440, height: 900 },
    tablet: { width: 768, height: 1024 },
    'tablet on its side': { width: 1024, height: 768 },
    phone: { width: 375, height: 812 },
    'short phone': { width: 375, height: 667 },
  }
  for (const [screen, viewport] of Object.entries(screens)) {
    test.describe(screen, () => {
      test.use({ viewport })
      test(`an opened project moves to the middle of the screen, on a ${screen}`, async ({ page }) => {
        await page.goto('/', { waitUntil: 'load' })
        for (const name of [...PROJECTS.slice(1).reverse(), 'Mavora']) {
          const row = band(page, name)
          await row.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
          await row.click()
          await expect(row).toHaveAttribute('aria-expanded', 'true')
          const { top, below, taller, atEnd } = await placeOf(row)
          if (atEnd) continue
          if (taller) expect(Math.abs(top), name).toBeLessThan(1.5)
          else expect(Math.abs(top - below), name).toBeLessThan(1.5)
        }
      })
    })
  }
})
