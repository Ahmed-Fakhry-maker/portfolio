import type { Page } from '@playwright/test'
import { expect, PROJECTS, still, test } from './page.ts'

const band = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp(`^${name}`) })
const open = (page: Page) => page.locator('.row[aria-expanded=true] .name')
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().length === 0)

test('one project is open at a time, and the pressed band stays where it is', async ({ page }) => {
  await page.goto('/')
  await expect(open(page)).toHaveText(['Mavora'])
  for (const name of [...PROJECTS.slice(1).reverse(), 'Mavora']) {
    const row = band(page, name)
    await row.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const top = () => row.evaluate((el) => el.getBoundingClientRect().top)
    const before = await top()
    await row.click()
    expect(Math.abs((await top()) - before), `${name}, right away`).toBeLessThan(1.5)
    await settled(page)
    expect(Math.abs((await top()) - before), `${name}, after the slide`).toBeLessThan(1.5)
    await expect(open(page)).toHaveText([name])
    await expect(page.locator('.panel:visible')).toHaveCount(1)
    await expect(page.locator('.sliding')).toHaveCount(0)
  }
  await band(page, 'Mavora').click()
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
  test('projects open without sliding', async ({ page }) => {
    await page.goto('/')
    await band(page, 'Paylane').click()
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
    await expect(open(page)).toHaveText(['Paylane'])
  })
})
