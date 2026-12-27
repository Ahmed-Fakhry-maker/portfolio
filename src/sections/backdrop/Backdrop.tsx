import { useEffect, useRef } from 'react'
import { drawContours, type Palette, type Pointer, type Rgb } from './contours.ts'
import './backdrop.css'

/** Reads a CSS colour, light-dark() included, as numbers by letting the browser resolve it. */
function readColours(host: HTMLElement): Palette {
  const probe = document.createElement('i')
  host.append(probe)
  const read = (name: string): Rgb => {
    probe.style.color = `var(${name})`
    const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g)!.map(Number)
    return [r, g, b]
  }
  const colours: Palette = {
    dark: document.documentElement.dataset.theme !== 'light',
    accent: read('--accent'),
    accentEnd: read('--accent-end'),
  }
  probe.remove()
  return colours
}

const fps = 30 // the map changes slowly, so more frames would only cost battery

/** A square of random greys, repeated for the film grain. Grey 128 leaves the colour under it as it is. */
function grainTile() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const ctx = tile.getContext('2d')!
  const image = ctx.createImageData(256, 256)
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 140
    image.data.set([v, v, v, 255], i)
  }
  ctx.putImageData(image, 0, 0)
  return tile
}

/**
 * Paints, in device pixels, a soft-edged patch over every text in the header and the introduction and
 * over the experience card. The map is cut away there, like the clear space around the names on a
 * printed map, so no line ever runs behind words and lowers their contrast.
 */
function markGaps(host: HTMLElement, gaps: HTMLCanvasElement, scale: number) {
  const ctx = gaps.getContext('2d')!
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, gaps.width, gaps.height)
  const area = host.getBoundingClientRect()
  const header = document.querySelector('.header')
  const boxes: DOMRect[] = []
  // The header may stick to the top of the screen while the page scrolls, but at rest it stands at the
  // top of the page, so its words are placed from there.
  const pageTop = area.top + scrollY
  const place = (box: DOMRect, inHeader: boolean) =>
    new DOMRect(
      box.left - area.left,
      inHeader ? box.top - header!.getBoundingClientRect().top - pageTop : box.top - area.top,
      box.width,
      box.height,
    )

  for (const part of [header, host.closest('.opening')]) {
    if (!part) continue
    const texts = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      if (!node.nodeValue!.trim() || node.parentElement!.closest('.hidden, .skip, .backdrop')) continue
      const range = new Range()
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) boxes.push(place(box, part === header))
    }
  }
  const cards = [...host.closest('.opening')!.querySelectorAll('.card')]
  for (const card of cards) boxes.push(place(card.getBoundingClientRect(), false))

  // The patches are drawn far off to the left and only their blurred shadow falls in place, because a
  // shadow blurs in every browser while the canvas filter doesn't.
  const pad = 14 * scale
  const away = gaps.width + 1000
  ctx.fillStyle = '#000'
  ctx.shadowColor = '#000'
  ctx.shadowBlur = 16 * scale
  ctx.shadowOffsetX = away
  ctx.beginPath()
  for (const box of boxes) {
    ctx.roundRect(box.x * scale - pad - away, box.y * scale - pad, box.width * scale + 2 * pad, box.height * scale + 2 * pad, pad)
  }
  ctx.fill()
}

/**
 * The moving topographic map behind the introduction. It stops when it's out of view or the tab is
 * hidden, and stands still for people who ask for less motion.
 */
export function Backdrop() {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const grain = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const host = box.current!
    const paper = canvas.current!
    const ctx = paper.getContext('2d')!
    const gaps = document.createElement('canvas')
    const film = grain.current!
    const tile = grainTile()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    let colours = readColours(host)
    let w = 0
    let h = 0
    let frame = 0
    let last = 0
    let seen = true
    const start = performance.now() - 12_000 // starts a little way in, so nothing begins from a pattern
    const pointer: Pointer = { x: 0, y: 0, strength: 0 }
    const target = { x: 0, y: 0, inside: false }

    const draw = (now: number) => {
      pointer.x += (target.x - pointer.x) * 0.08
      pointer.y += (target.y - pointer.y) * 0.08
      pointer.strength += ((target.inside ? 1 : 0) - pointer.strength) * 0.05
      drawContours(ctx, w, h, (now - start) / 1000, colours, pointer)
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.drawImage(gaps, 0, 0)
      ctx.restore()
    }
    // The grain stands still, so it is drawn only when the gaps change. It has the same gaps as the map,
    // as its specks would also lower the contrast of the words, even through the card.
    const clear = () => {
      markGaps(host, gaps, Math.min(devicePixelRatio, 2))
      const paint = film.getContext('2d')!
      paint.globalCompositeOperation = 'source-over'
      paint.fillStyle = paint.createPattern(tile, 'repeat')!
      paint.fillRect(0, 0, film.width, film.height)
      paint.globalCompositeOperation = 'destination-out'
      paint.drawImage(gaps, 0, 0)
      draw(performance.now())
    }

    const size = () => {
      const box = host.getBoundingClientRect()
      w = box.width
      h = box.height
      const scale = Math.min(devicePixelRatio, 2)
      paper.width = Math.max(1, Math.round(w * scale))
      paper.height = Math.max(1, Math.round(h * scale))
      gaps.width = film.width = paper.width
      gaps.height = film.height = paper.height
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      clear()
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < 1000 / fps - 2) return
      last = now
      draw(now)
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (!still && seen && !document.hidden) frame = requestAnimationFrame(tick)
    }

    const resize = new ResizeObserver(size)
    resize.observe(host)
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      run()
    })
    view.observe(host)
    const theme = new MutationObserver(() => {
      colours = readColours(host)
      draw(performance.now())
    })
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const box = host.getBoundingClientRect()
      target.x = event.clientX - box.left
      target.y = event.clientY - box.top
      target.inside = target.y >= 0 && target.y <= box.height
      if (!pointer.strength) Object.assign(pointer, { x: target.x, y: target.y })
    }
    const leave = () => (target.inside = false)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', run)

    size()
    run()
    // The words take their real width once the font arrives, so the gaps are marked again then.
    let live = true
    document.fonts.ready.then(() => live && clear())
    return () => {
      live = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      theme.disconnect()
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', run)
    }
  }, [])

  return (
    <div ref={box} className="backdrop" aria-hidden="true">
      <canvas ref={canvas} />
      <canvas ref={grain} className="grain" />
    </div>
  )
}
