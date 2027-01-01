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
    const still = matchMedia('(prefers-reduced-motion: reduce)')

    let colours = readColours(host)
    let w = 0
    let h = 0
    let frame = 0
    let last = 0
    let seen = true
    const start = performance.now() - 12_000 // starts a little way in, so nothing begins from a pattern
    const pointer: Pointer = { x: 0, y: 0, strength: 0, touch: false }
    const target = { x: 0, y: 0, inside: false }
    let finger: Touch | null = null

    const aim = ({ clientX, clientY }: Touch | PointerEvent) => {
      const bounds = host.getBoundingClientRect()
      target.x = clientX - bounds.left
      target.y = clientY - bounds.top
      target.inside = target.x >= 0 && target.x <= w && target.y >= 0 && target.y <= h
    }

    const draw = (now: number) => {
      // A swipe can move the page between events. Follow the finger in canvas coordinates.
      if (finger) aim(finger)
      const follow = pointer.touch ? 0.55 : 0.08
      const fade = pointer.touch ? (finger ? 0.32 : 0.14) : 0.05
      pointer.x += (target.x - pointer.x) * follow
      pointer.y += (target.y - pointer.y) * follow
      pointer.strength += ((target.inside ? 1 : 0) - pointer.strength) * fade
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
    const release = () => {
      finger = null
      target.inside = false
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (still.matches || !seen || document.hidden) {
        release()
        pointer.strength = 0
        if (still.matches && seen && !document.hidden) draw(performance.now())
      } else frame = requestAnimationFrame(tick)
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
    theme.observe(document.documentElement, { attributeFilter: ['data-theme', 'data-palette'] })

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || finger || still.matches || !seen) return
      pointer.touch = false
      aim(event)
      if (pointer.strength < 0.01) Object.assign(pointer, { x: target.x, y: target.y })
    }
    const leave = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && !finger) release()
    }

    // Passive touch events keep arriving during native panning, even after pointercancel.
    // A second finger hands the gesture entirely to the browser until the next touchstart.
    const touchStart = (event: TouchEvent) => {
      if (still.matches || !seen || event.touches.length !== 1) return release()
      const first = event.touches[0]
      aim(first)
      if (!target.inside) return
      finger = first
      pointer.touch = true
      pointer.x = target.x
      pointer.y = target.y
      pointer.strength = 0.55 // Even a tap shorter than one frame leaves a small ripple.
    }
    const touchMove = (event: TouchEvent) => {
      if (finger) finger = event.touches[0]
    }
    const touchEnd = (event: TouchEvent) => {
      // Some browsers deliver the last position only when the finger lifts.
      if (finger && event.changedTouches.length) aim(event.changedTouches[0])
      release()
    }

    const events = new AbortController()
    const options = { passive: true, signal: events.signal }
    addEventListener('pointermove', move, options)
    document.documentElement.addEventListener('pointerleave', leave, options)
    addEventListener('touchstart', touchStart, options)
    addEventListener('touchmove', touchMove, options)
    addEventListener('touchend', touchEnd, options)
    addEventListener('touchcancel', release, options)
    addEventListener('blur', release, options)
    still.addEventListener('change', run, options)
    document.addEventListener('visibilitychange', run, options)

    size()
    run()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      theme.disconnect()
      events.abort()
    }
  }, [])

  return (
    <div ref={box} className="backdrop" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}
