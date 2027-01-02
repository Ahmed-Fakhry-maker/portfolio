import { gzipSync } from 'node:zlib'
import { expect, PROJECTS, still, test } from './page.ts'

test.use(still)

test('the page introduces a software developer', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle("Ahmed Fakhry's Portfolio")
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
  await expect(page.getByText('Available for a software development position.')).toBeVisible()
  await page.close()
})

test('every link leads to the right place', async ({ page }) => {
  await page.goto('/')
  const github = 'https://github.com/Ahmed-Fakhry-maker'
  const linkedin = 'https://www.linkedin.com/in/ahmed-fakhry-hasan/'
  const outside = page.locator('a[target=_blank]')
  expect(await outside.evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual([
    'https://mavora-nu.vercel.app/',
    `${github}/Mavora`,
    'https://perch-notch.web.app/',
    `${github}/Perch`,
    'https://frame-lab-gold.vercel.app/',
    `${github}/FrameLab`,
    'https://simple-managementsystem.vercel.app/',
    `${github}/Simple-Management-System`,
    'https://cinema-gate.vercel.app/',
    `${github}/Cinema-Gate`,
    'https://joy-studio-three.vercel.app/',
    'https://ummah-academy-blue.vercel.app/',
    `${linkedin}details/certifications/`,
    `${linkedin}details/certifications/`,
    linkedin,
    github,
    '/ahmed-fakhry-cv.pdf',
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
  await expect(page.locator('.panel img')).toHaveCount(PROJECTS.length)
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
  const first = page.locator('.band').first()
  await expect(first).toHaveCSS('background-image', 'none')
  await expect(first.locator('.button.fill')).toHaveCSS('background-color', 'rgb(255, 188, 131)')
})

test('the email address and phone number are only in the contact section', async ({ page }) => {
  await page.goto('/')
  const contact = page.locator('#contact')
  await expect(contact.locator('a[href="mailto:ahmedfakhry260@gmail.com"]')).toHaveCount(1)
  await expect(contact.locator('a[href="tel:+201099160360"]')).toHaveCount(1)
  const elsewhere = await page.evaluate(() => {
    const copy = document.documentElement.cloneNode(true) as HTMLElement
    copy.querySelector('#contact')!.remove()
    return copy.outerHTML
  })
  expect(elsewhere).not.toMatch(/mailto:|tel:|[\w.]+@[\w-]+\.\w+|\b01\d{9}\b|109 916/)
})

test('the CV card opens the CV, with the address of the site in it', async ({ page }) => {
  await page.goto('/')
  const links = page.locator('a[href="/ahmed-fakhry-cv.pdf"]')
  await expect(links).toHaveCount(1) // the card in the contact section
  await expect(page.locator('#contact a[href="/ahmed-fakhry-cv.pdf"]')).toHaveAttribute('target', '_blank')
  const response = await page.request.get('/ahmed-fakhry-cv.pdf')
  expect(response.headers()['content-type']).toBe('application/pdf')
  expect((await response.body()).includes('https://ahmedfakhryhasan.vercel.app/')).toBe(true)
})

test('screen readers get the headings and the table', async ({ page }) => {
  await page.goto('/')
  const headings = page.getByRole('heading')
  expect(await headings.evaluateAll((all) => all.map((h) => Number(h.tagName[1])))).toEqual([
    1, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2,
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
