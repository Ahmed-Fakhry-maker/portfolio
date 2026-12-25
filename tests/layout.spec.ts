import { expect, PROJECTS, still, test } from './page.ts'

test.use(still)

/** Reads what is wrong with the page as it stands: text cut off, touching or too faint. */
const problems = () => {
  type Colour = [number, number, number, number]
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

  const colour = (css: string) => {
    const [r, g, b, a = 1] = css.match(/[\d.]+/g)!.map(Number)
    return [r, g, b, a] as Colour
  }
  const behind = (el: Element | null): Colour => {
    for (; el; el = el.parentElement) {
      const found = colour(getComputedStyle(el).backgroundColor)
      if (found[3] === 1) return found
    }
    return [255, 255, 255, 1]
  }
  const light = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) =>
      v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
    )
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (el: Element) => {
    const back = behind(el)
    const [r, g, b, a] = colour(getComputedStyle(el).color)
    const front = [r, g, b].map((v, i) => v * a + back[i] * (1 - a))
    const [high, low] = [light(front), light(back.slice(0, 3))].sort((x, y) => y - x)
    return (high + 0.05) / (low + 0.05)
  }

  const rows = [
    ...document.querySelectorAll('.card .head, .card dl > div, .skills tbody tr, .row, .links'),
  ]
  const touching = rows.filter((row) => {
    const parts = [...row.childNodes]
      .filter(
        (node) => isText(node) || (node instanceof Element && node.getClientRects().length > 0),
      )
      .map((node) =>
        node instanceof Element && node.matches('.button')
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
    small: texts.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 17).map(name),
    faint: texts
      .filter((el) => contrast(el) < 4.5)
      .map((el) => `${name(el)} ${contrast(el).toFixed(2)}`),
  }
}

for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
  for (const colorScheme of ['dark', 'light'] as const) {
    test(`everything fits and is easy to read at ${width}px, ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto('/')
      for (const name of PROJECTS) {
        const row = page.getByRole('button', { name: new RegExp(`^${name}`) })
        if ((await row.getAttribute('aria-expanded')) === 'false') await row.press('Enter')
        expect(await page.evaluate(problems), name).toEqual({
          sideways: 0,
          outside: [],
          touching: [],
          small: [],
          faint: [],
        })
      }
    })
  }
}
