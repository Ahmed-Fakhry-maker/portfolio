import { gzipSync } from 'node:zlib'
import { expect, still, test } from './page.ts'

test.use(still)

test('the page introduces a software developer', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Ahmed Fakhry, Software Developer')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Ahmed Fakhry Software Developer',
  )
  await expect(page.getByRole('article').first()).toContainText('16 months')
})

test('the whole text is there without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText('Works without JavaScript')).toBeVisible()
  await expect(page.getByText('I am looking for a software developer role.')).toBeVisible()
  await page.close()
})

test('every link leads to the right place', async ({ page }) => {
  await page.goto('/')
  const github = 'https://github.com/Ahmed-Fakhry-maker'
  const linkedin = 'https://www.linkedin.com/in/ahmed-fakhry-hasan/'
  const outside = page.locator('a[target=_blank]')
  expect(await outside.evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual([
    linkedin,
    github,
    'https://mavora-nu.vercel.app/',
    `${github}/Mavora`,
    'https://perch-notch.web.app/',
    `${github}/Perch`,
    'https://frame-lab-gold.vercel.app/',
    `${github}/FrameLab`,
    'https://simple-managementsystem.vercel.app/',
    `${github}/Simple-Management-System`,
    'https://ummah-academy-blue.vercel.app/',
    'https://doi.org/10.1007/978-981-96-5013-2_11',
    `${linkedin}details/certifications/`,
    `${linkedin}details/certifications/`,
    linkedin,
    github,
  ])
  const rels = await outside.evaluateAll((all) => all.map((a) => a.getAttribute('rel')))
  expect(new Set(rels)).toEqual(new Set(['noreferrer']))
  const inside = page.locator('a[href^="#"]')
  const nowhere = await inside.evaluateAll((all) =>
    all.map((a) => a.getAttribute('href')!).filter((id) => !document.querySelector(id)),
  )
  expect(nowhere).toEqual([])
})

test('every picture loads, also in the projects that are still closed', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.panel img')).toHaveCount(5)
  for (const picture of await page.locator('.panel img').all()) {
    await expect(picture).toHaveAttribute('alt', /\w+/)
    await expect
      .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  }
})

test('the tab and shared links have their title, text and pictures', async ({ page }) => {
  await page.goto('/')
  const read = (name: string) => page.locator(`meta[${name}]`).getAttribute('content')
  expect(await read('property="og:title"')).toBe(await page.title())
  expect(await read('property="og:description"')).toBe(await read('name="description"'))
  const icons = await page
    .locator('link[rel*=icon]')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href')!))
  expect(icons).toHaveLength(3)
  for (const picture of [...icons, '/share.jpg']) {
    const response = await page.request.get(picture)
    expect(response.headers()['content-type'], picture).toMatch(/^image/)
  }
})

test('the page works under the security policy it has online', async ({ page }) => {
  const response = await page.goto('/')
  expect(response!.headers()['content-security-policy']).toContain("default-src 'none'")
  await expect(page.locator('.band').first()).toHaveCSS('background-image', /rgb\(41, 80, 173\)/)
})

test('no phone number or email address is on the page', async ({ page }) => {
  await page.goto('/')
  expect(await page.content()).not.toMatch(/mailto:|tel:|[\w.]+@[\w-]+\.\w+|\b01\d{9}\b/)
})

test('screen readers get the headings and the table', async ({ page }) => {
  await page.goto('/')
  const headings = page.getByRole('heading')
  expect(await headings.evaluateAll((all) => all.map((h) => Number(h.tagName[1])))).toEqual([
    1, 2, 2, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2,
  ])
  const table = page.getByRole('table', { name: 'Skills' })
  await expect(table.getByRole('columnheader')).toHaveText(['Area', 'Tools', 'Used in'])
  await expect(table.getByRole('row', { name: 'Desktop' }).getByRole('cell')).toHaveText([
    'C++, Windows API',
    'Perch',
  ])
})

test('the first screen loads less than 300 KB', async ({ page }) => {
  let bytes = 0
  page.on('response', async (response) => {
    const body = await response.body().catch(() => Buffer.alloc(0))
    const type = response.headers()['content-type'] ?? ''
    if (/html|css|javascript/.test(type)) bytes += gzipSync(body).length
    else if (/font|mavora/.test(type + response.url())) bytes += body.length
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  expect(bytes).toBeGreaterThan(100_000)
  expect(bytes).toBeLessThan(300_000)
})
