import { checkCode } from '../api/doom.ts'
import { fixtureCode, serveArchive } from './archive.ts'
import { expect, still, test } from './page.ts'

test.use(still)

test('old preferences, wrong codes and cancellation leave the portfolio unchanged', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('palette', 'doom'))
  await serveArchive(page)
  await page.goto('/')
  const logo = page.locator('.header .logo')
  const field = page.locator('#archive-code')
  await expect(logo).toHaveAttribute('aria-pressed', 'false')
  await page.locator('a[href="#contact"]').click()
  const position = await page.evaluate(() => scrollY)
  await logo.press('Enter')
  await expect(field).toBeFocused()
  await expect(field).toHaveAttribute('type', 'password')
  await expect(field).toHaveAttribute('inputmode', 'numeric')
  await field.fill('1234')
  await field.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Enter all 8 digits.')
  await field.fill('12345678')
  await field.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Incorrect code. Try again.')
  await expect(field).toHaveValue('')
  await expect(logo).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(logo).toBeFocused()
  expect(page.url()).toContain('#contact')
  expect(await page.evaluate(() => scrollY)).toBe(position)
  await logo.click()
  await expect(page.getByRole('status')).toBeEmpty()
  await field.fill(fixtureCode)
  await field.press('Enter')
  await expect(logo).toHaveAttribute('aria-pressed', 'true')
  await logo.click()
  await logo.click()
  await expect(field).toBeVisible()
  await expect(field).toHaveValue('')
})

test('the chat logo prompts too, and Escape returns to the same chat', async ({ page }) => {
  await serveArchive(page)
  await page.goto('/')
  await page.locator('.chat-launcher').click()
  const logo = page.locator('.chat-head .logo')
  await logo.click()
  const field = page.locator('#archive-code')
  await field.fill('123')
  await field.press('Escape')
  await expect(field).toBeHidden()
  await expect(logo).toBeFocused()
  await logo.click()
  await expect(field).toHaveValue('')
  await field.fill('٠١٢٣٤٥٦٧')
  await field.press('Enter')
  await expect(page.locator('.chat-head p')).toHaveText('Doombot')
  await logo.click()
  await expect(field).toBeHidden()
  await expect(logo).toHaveAttribute('aria-pressed', 'false')
})

test('the server rejects malformed or missing codes and never returns the code', async () => {
  const url = 'https://example.test/api/doom'
  const post = (body: string) => new Request(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  })
  expect((await checkCode(new Request(url), fixtureCode)).status).toBe(405)
  expect((await checkCode(post('{}'), undefined)).status).toBe(503)
  for (const body of ['{', '{}', 'null', '{"code":12345678}', '{"code":"012345678"}']) {
    expect(await (await checkCode(post(body), fixtureCode)).json()).toEqual({ unlocked: false })
  }
  const ok = await checkCode(post(JSON.stringify({ code: fixtureCode })), fixtureCode)
  expect(ok.headers.get('cache-control')).toBe('no-store')
  expect(await ok.json()).toEqual({ unlocked: true })
})
