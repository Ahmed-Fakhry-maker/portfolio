import type { Page } from '@playwright/test'
import { expect, PROJECTS, still, test, visitIn } from './page.ts'

test.use(still)

/** Reads what is wrong with the page as it stands: text cut off, touching or too small. */
const problems = () => {
  const wide = document.documentElement.clientWidth
  const boxOf = (node: Node) => {
    const range = new Range()
    range.selectNodeContents(node)
    return range.getBoundingClientRect()
  }
  const isText = (node: Node) => node.nodeType === Node.TEXT_NODE && !!node.nodeValue!.trim()
  const shown = [...document.querySelectorAll('.page *')].filter(
    (el) => !el.closest('.hidden, .skip, svg') && el.getClientRects().length > 0,
  )
  const texts = shown.filter((el) => [...el.childNodes].some(isText))
  const name = (el: Element) => el.textContent!.trim().slice(0, 40)

  const rows = '.header, .card .head, .card dl > div, .skills tbody tr, .row, .links, .contact .end'
  const touching = [...document.querySelectorAll(rows)].filter((row) => {
    const parts = [...row.childNodes]
      .filter((node) => !(node instanceof Element && node.matches('.skip')))
      .filter((node) => isText(node) || (node instanceof Element && node.getClientRects().length))
      .map((node) =>
        node instanceof Element && node.matches('.button, .theme')
          ? node.getBoundingClientRect()
          : boxOf(node),
      )
      .filter((box) => box.width > 0)
    return parts.some((box, i) => {
      const last = parts[i - 1]
      return last && box.left < last.right + 7 && box.top < last.bottom - 2
    })
  })
  return {
    sideways: document.documentElement.scrollWidth - wide,
    outside: texts.filter((el) => boxOf(el).left < 19 || boxOf(el).right > wide - 19).map(name),
    touching: touching.map(name),
    // The small capital labels in the contact section are the one exception.
    small: texts
      .filter((el) => !el.matches('.label') && parseFloat(getComputedStyle(el).fontSize) < 17)
      .map(name),
  }
}

const openEach = async (page: Page, check: (name: string) => Promise<void>) => {
  for (const name of PROJECTS) {
    const row = page.getByRole('button', { name: new RegExp(`^${name}`) })
    if ((await row.getAttribute('aria-expanded')) === 'false') await row.press('Enter')
    await check(name)
  }
}

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  test(`everything fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await openEach(page, async (name) => {
      const none = { sideways: 0, outside: [], touching: [], small: [] }
      expect(await page.evaluate(problems), name).toEqual(none)
    })
  })
}

/** Every text on the page: where it is, its colours, and the contrast it needs. */
const readTexts = () => {
  const colourOf = (name: string) => {
    const probe = document.body.appendChild(document.createElement('i'))
    probe.style.color = `var(${name})`
    const { color } = getComputedStyle(probe)
    probe.remove()
    return color
  }
  const accent = [colourOf('--accent'), colourOf('--accent-end')]
  return [...document.querySelectorAll('.page *')]
    .filter((el) => !el.closest('.hidden, .skip, svg'))
    .flatMap((el) => {
      const { color, fontSize, fontWeight } = getComputedStyle(el)
      const size = parseFloat(fontSize)
      const large = size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700)
      return [...el.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE && node.nodeValue!.trim())
        .flatMap((node) => {
          const range = new Range()
          range.selectNodeContents(node)
          return [...range.getClientRects()].map((box) => ({
            name: node.nodeValue!.trim().slice(0, 40),
            box: {
              left: box.left + scrollX,
              top: box.top + scrollY,
              width: box.width,
              height: box.height,
            },
            colours: el.matches('.gradient') ? accent : [color],
            needs: large ? 3 : 4.5,
          }))
        })
    })
}

/** Measures each text against the real pixels behind it, because the page stands on gradients. */
const tooFaint = async (seen: { picture: string; texts: ReturnType<typeof readTexts> }) => {
  const image = new Image()
  image.src = `data:image/png;base64,${seen.picture}`
  await image.decode()
  const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d')!
  canvas.drawImage(image, 0, 0)
  const pixels = canvas.getImageData(0, 0, image.width, image.height).data
  const brightness = (colour: number[]) => {
    const [r, g, b] = colour.map((v) =>
      v <= 10 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
    )
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  return seen.texts.flatMap(({ name, box, colours, needs }) => {
    let lowest = 21
    for (const colour of colours) {
      const [r, g, b, alpha = 1] = colour.match(/[\d.]+/g)!.map(Number)
      for (let x = Math.ceil(box.left); x < box.left + box.width; x += 6) {
        for (const part of [0.1, 0.5, 0.9]) {
          const at = (Math.round(box.top + box.height * part) * image.width + x) * 4
          const behind = [...pixels.slice(at, at + 3)]
          const words = [r, g, b].map((v, i) => v * alpha + behind[i] * (1 - alpha))
          const [low, high] = [brightness(words), brightness(behind)].sort((p, q) => p - q)
          lowest = Math.min(lowest, (high + 0.05) / (low + 0.05))
        }
      }
    }
    return lowest < needs ? [`${name} ${lowest.toFixed(2)}`] : []
  })
}

const WITHOUT_WORDS = `
  .page *:not(canvas) { color: transparent !important; -webkit-text-fill-color: transparent !important; }
  .page .gradient { background: none !important; }
  .page :is(svg, .sign) { visibility: hidden; }`

test.describe(() => {
  // The page's security policy would also stop the style and the picture that the measuring needs.
  test.use({ bypassCSP: true })

  for (const theme of ['dark', 'light'] as const) {
    for (const width of [390, 768, 1440]) {
      test(`every text is easy to read on the ${theme} gradients at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 })
        await visitIn(page, theme)
        // The bar sticks wherever the page is scrolled, but the texts are measured in page
        // coordinates, so it stays at the top of the page here, over the introduction.
        await page.addStyleTag({
          content: '.header { position: relative !important } .header::before { display: none }',
        })
        await openEach(page, async (name) => {
          const texts = await page.evaluate(readTexts)
          expect(texts.length).toBeGreaterThan(60)
          const picture = await page.screenshot({ fullPage: true, style: WITHOUT_WORDS })
          const seen = { picture: picture.toString('base64'), texts }
          expect(await page.evaluate(tooFaint, seen), name).toEqual([])
        })
      })
    }
  }
})
