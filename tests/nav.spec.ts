import type { Page } from '@playwright/test'
import { enterCode } from './archive.ts'
import { expect, still, test } from './page.ts'

const PARTS = ['About', 'Projects', 'Skills', 'Background', 'Contact']
const ARCHIVES = ['Dossier', 'Inventions', 'Arsenal', 'Records', 'Send word']
const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' })
const chosen = (page: Page) => nav(page).locator('a[aria-current=true]')

/** Where the marker is, and where the chosen link is, across the bar. */
const marks = (page: Page) =>
  nav(page).evaluate((el) => {
    const span = (node: Element) => {
      const { left, width } = node.getBoundingClientRect()
      return { left: Math.round(left), width: Math.round(width) }
    }
    return { marker: span(el.querySelector('.marker')!), link: span(el.querySelector('[aria-current]')!) }
  })

test('each link goes to its part of the page, which starts under the bar', async ({ page }) => {
  await page.goto('/')
  await expect(nav(page).getByRole('link')).toHaveText(PARTS, { useInnerText: true })
  // How far the part's top is from the bar's foot, or 0 where the page can't scroll any further.
  const gap = (name: string) =>
    page.evaluate((name) => {
      const top = document.getElementById(name.toLowerCase())!.getBoundingClientRect().top
      const bar = document.querySelector('.header')!.getBoundingClientRect().bottom
      const end = document.documentElement.scrollHeight - innerHeight
      return scrollY >= end - 1 && top >= bar - 1 ? 0 : Math.round(top - bar)
    }, name)
  for (const name of [...PARTS].reverse()) {
    await nav(page).getByRole('link', { name }).click()
    await expect(chosen(page)).toHaveAccessibleName(name)
    await expect.poll(() => gap(name), { message: name }).toBe(0)
    await expect(chosen(page)).toHaveAccessibleName(name)
  }
})

test('the bar stays at the top and the marker follows the part being read', async ({ page }) => {
  await page.goto('/')
  await expect(chosen(page)).toHaveText('About')
  for (const [id, name] of [
    ['skills', 'Skills'],
    ['projects', 'Projects'],
    ['contact', 'Contact'],
  ]) {
    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant' }), id)
    await expect(chosen(page)).toHaveAccessibleName(name)
    expect(await nav(page).evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)
    await expect.poll(() => marks(page).then(({ marker }) => marker)).toEqual((await marks(page)).link)
  }
})

test('the marker stretches on its way to the next link', async ({ page }) => {
  await page.goto('/')
  await expect(nav(page).locator('.marker[data-shown]')).toBeAttached()
  const before = (await marks(page)).marker
  await nav(page).getByRole('link', { name: 'Skills' }).click()
  const widths = await nav(page).evaluate(async (el) => {
    const marker = el.querySelector('.marker')!
    const seen: number[] = []
    while (marker.getAnimations().length) {
      seen.push(marker.getBoundingClientRect().width)
      await new Promise(requestAnimationFrame)
    }
    return seen
  })
  const after = (await marks(page)).marker
  expect(widths.length).toBeGreaterThan(3)
  expect(Math.max(...widths)).toBeGreaterThan(Math.max(before.width, after.width) + 40)
  expect(after).toEqual((await marks(page)).link)
})

test.describe('with animations turned off', () => {
  test.use(still)
  test('the marker moves at once', async ({ page }) => {
    await page.goto('/')
    await nav(page).getByRole('link', { name: 'Contact' }).click()
    await expect(chosen(page)).toHaveText('Contact')
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    const { marker, link } = await marks(page)
    expect(marker).toEqual(link)
  })

  test('the marker stays aligned when a tablet rotates', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 1024 })
    await page.goto('/')
    await expect(nav(page).locator('.marker[data-shown]')).toBeAttached()
    await page.setViewportSize({ width: 1024, height: 900 })
    await expect.poll(() => marks(page).then(({ marker }) => marker)).toEqual((await marks(page)).link)
  })

  for (const width of [305, 320, 375, 520, 768, 1099, 1100, 1440]) {
    test(`each palette keeps its navigation names at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await page.evaluate(() => document.fonts.ready)
      const links = nav(page).getByRole('link')
      const check = async (names: string[]) => {
        await expect(links).toHaveCount(names.length)
        const labels = nav(page).locator('.label:visible')
        if (width < 1100) {
          await expect(labels).toHaveCount(0)
          await expect(links).toHaveText(names.map(() => ''), { useInnerText: true })
        } else {
          await expect(labels).toHaveText(names)
        }
        const toggle = (await page.locator('.header .theme').boundingBox())!
        expect(toggle.x + toggle.width).toBeLessThanOrEqual(width)
        for (const [index, link] of (await links.all()).entries()) {
          await expect(link).toHaveAccessibleName(names[index])
          await expect(link).not.toHaveAttribute('title')
          await expect(link.locator('svg')).toBeVisible()
          const box = (await link.boundingBox())!
          expect(box.width).toBeGreaterThanOrEqual(width < 320 ? 40 : 44)
          expect(box.height).toBeGreaterThanOrEqual(44)
          if (width < 1100) {
            const icon = (await link.locator('svg').boundingBox())!
            expect(Math.abs(icon.x + icon.width / 2 - box.x - box.width / 2)).toBeLessThan(1)
            expect(Math.abs(icon.y + icon.height / 2 - box.y - box.height / 2)).toBeLessThan(1)
          }
        }
        await links.nth(1).click()
        await expect(page).toHaveURL(/#projects$/)
        await expect(chosen(page)).toHaveAccessibleName(names[1])
        await expect.poll(() => marks(page).then(({ marker }) => marker)).toEqual((await marks(page)).link)
      }
      await check(PARTS)
      await page.locator('.header .logo').click()
      await enterCode(page)
      await check(ARCHIVES)
    })
  }
})
