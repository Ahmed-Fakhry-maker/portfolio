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

/**
 * The moving topographic map behind the introduction. It stops when it's out of view or the tab is
 * hidden, and stands still for people who ask for less motion.
 */
export function Backdrop() {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const host = box.current!
    const paper = canvas.current!
    const ctx = paper.getContext('2d')!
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
    }

    const size = () => {
      const box = host.getBoundingClientRect()
      w = box.width
      h = box.height
      const scale = Math.min(devicePixelRatio, 2)
      paper.width = Math.max(1, Math.round(w * scale))
      paper.height = Math.max(1, Math.round(h * scale))
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      draw(performance.now())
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
    return () => {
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
    </div>
  )
}
