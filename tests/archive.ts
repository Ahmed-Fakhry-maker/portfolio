import type { Page } from '@playwright/test'
import { checkCode } from '../api/doom.ts'
import { expect } from './page.ts'

// Run the production handler with a test-only code. Vite preview serves static files.
export const fixtureCode = '01234567'
export async function serveArchive(page: Page) {
  await page.route('**/api/doom', async (route) => {
    const sent = route.request()
    const result = await checkCode(new Request(sent.url(), {
      method: sent.method(),
      headers: sent.headers(),
      body: sent.postData(),
    }), fixtureCode)
    await route.fulfill({
      status: result.status,
      contentType: 'application/json',
      body: await result.text(),
    })
  })
}

export async function enterCode(page: Page, touch = false) {
  await serveArchive(page)
  const dialog = page.locator('#archive-access')
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Enter the 8-digit access code').fill(fixtureCode)
  const unlock = dialog.getByRole('button', { name: 'Unlock' })
  if (touch) await unlock.tap()
  else await unlock.click()
  await expect(dialog).toBeHidden()
}
