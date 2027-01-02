import { expect, test as base, type Page } from '@playwright/test'

/** Every test also fails when the browser reports an error or a warning. */
export const test = base.extend<{ quiet: void }>({
  quiet: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on('console', (message) => {
        if (['error', 'warning'].includes(message.type())) problems.push(message.text())
      })
      page.on('pageerror', (error) => problems.push(error.message))
      await use()
      expect(problems, 'browser console').toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

export const PROJECTS = ['Mavora', 'Perch', 'FrameLab', 'Paylane', 'Cinema Gate', 'Joy Studio', 'Ummah Academy']
/** For tests where nothing has to move. */
export const still = { contextOptions: { reducedMotion: 'reduce' as const } }

/** Opens the page in one of its palettes, like someone who chose it on an earlier visit. */
export const visitIn = async (page: Page, theme: 'dark' | 'light') => {
  await page.addInitScript((theme) => localStorage.setItem('theme', theme), theme)
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
}
