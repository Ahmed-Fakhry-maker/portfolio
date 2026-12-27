import { expect, still, test } from './page.ts'

const github = 'https://github.com/Ahmed-Fakhry-maker'
const linkedin = 'https://www.linkedin.com/in/ahmed-fakhry-hasan/'

test('the chat greets, offers LinkedIn and GitHub, and has nowhere to type', async ({ page }) => {
  await page.goto('/')
  const open = page.getByRole('button', { name: 'Open the chat' })
  await open.click()
  const chat = page.getByRole('dialog', { name: "Chat with Ahmed's assistant" })
  await expect(chat.getByRole('link')).toHaveCount(2, { timeout: 15000 }) // the greeting takes under 2 s; the rest is room for a busy machine
  await expect(chat.getByRole('listitem')).toHaveText([
    "Assistant: Hi, I'm Ahmed's assistant.",
    'Assistant: You can see his experience on LinkedIn or his code on GitHub. Pick one below.',
  ])
  await expect(chat.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', linkedin)
  await expect(chat.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', github)
  await expect(chat.locator('input, textarea, [contenteditable]')).toHaveCount(0)

  // A choice opens in a new tab and the chat answers it.
  const [tab] = await Promise.all([
    page.context().waitForEvent('page'),
    chat.getByRole('link', { name: 'GitHub' }).click(),
  ])
  await tab.close()
  await expect(chat.getByRole('listitem').last()).toHaveText('Assistant: His GitHub is open in a new tab.')

  // Escape closes it and hands the keyboard back; the conversation is kept.
  await page.keyboard.press('Escape')
  await expect(chat).toHaveCount(0)
  await expect(open).toBeFocused()
  await open.click()
  await expect(chat.getByRole('listitem')).toHaveCount(4)
})

test.describe('without movement', () => {
  test.use(still)
  test('the whole greeting is there at once', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open the chat' }).click()
    const chat = page.getByRole('dialog')
    await expect(chat.getByRole('listitem')).toHaveCount(2, { timeout: 1000 })
    await expect(chat.getByRole('link')).toHaveCount(2)
  })
})
