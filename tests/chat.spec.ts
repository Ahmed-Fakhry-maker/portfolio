import { enterCode } from './archive.ts'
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

test('Doombot keeps the visitor’s choices when the palette changes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  await page.locator('.header .logo').click()
  await enterCode(page)
  await page.getByRole('button', { name: 'Open the chat' }).click()
  const chat = page.getByRole('dialog')
  await expect(chat).toHaveAccessibleName('Chat with Doombot')
  await expect(chat.locator('.chat-head p')).toHaveText('Doombot')
  const messages = chat.getByRole('listitem')
  await expect(messages).toHaveText([
    'Doombot: Doombot online. Welcome to Latveria, visitor.',
    'Doombot: By decree of Doom, you may inspect Ahmed’s career on LinkedIn or his code on GitHub.',
  ], { timeout: 15000 })
  await expect(messages.first()).toBeInViewport({ ratio: 1 })

  for (const [name, url, reply] of [
    ['LinkedIn', linkedin, 'Doombot: I’ve opened Ahmed’s LinkedIn dossier in a new tab. Study it well.'],
    ['GitHub', github, 'Doombot: Ahmed’s GitHub is open in a new tab. Doom expects a thorough code review.'],
  ]) {
    const link = chat.getByRole('link', { name })
    await expect(link).toHaveAttribute('href', url)
    await page.context().route(url, (route) => route.fulfill({ body: '' }))
    const [tab] = await Promise.all([page.context().waitForEvent('page'), link.click()])
    await tab.close()
    await expect(messages.last()).toHaveText(reply)
  }

  await chat.locator('.logo').click()
  await expect(chat).toHaveAccessibleName("Chat with Ahmed's assistant")
  await expect(messages).toHaveCount(6)
  await expect(messages.last()).toHaveText('Assistant: His GitHub is open in a new tab.')
  await chat.locator('.logo').click()
  await enterCode(page)
  await expect(chat.locator('.you')).toHaveText(['You: LinkedIn', 'You: GitHub'])
  await expect(messages.last()).toContainText('Doom expects a thorough code review.')
})
