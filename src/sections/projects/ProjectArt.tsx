import { useEffect, useRef } from 'react'
import { patterns } from './patterns.ts'

/** Paint behind the whole article. The actual row, links and picture still receive every gesture. */
export function ProjectArt({ id, open }: { id: string; open: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const paper = ref.current!
    const band = paper.parentElement!
    const ctx = paper.getContext('2d')
    const paint = patterns[id]
    if (!ctx || !paint) return

    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    const options = { passive: true, signal: events.signal }
    let visible = false
    let frame = 0
    let last = 0
    let time = 0
    let width = 0
    let height = 0
    let scale = 1
    let colour = ''
    let input: Touch | PointerEvent | null = null
    let x = 0
    let y = 0
    let energy = 0
    let pulse = 0

    const awake = () => visible && !document.hidden && !reduced.matches
    const schedule = () => {
      if (!frame && awake()) frame = requestAnimationFrame(tick)
    }

    const render = () => {
      if (!width || !height) return
      ctx.clearRect(0, 0, width, height)
      ctx.save()
      ctx.strokeStyle = ctx.fillStyle = colour
      ctx.lineJoin = ctx.lineCap = 'round'
      ctx.lineWidth = 1.35
      // Parallax keeps the visible margins responsive over the opaque project screenshot.
      const dx = (x / width - 0.5) * 30 * energy
      const dy = (y / height - 0.5) * 18 * energy
      ctx.translate(dx, dy)
      paint({ ctx, width, height, time, x: x - dx, y: y - dy, power: energy + pulse * 0.5 })
      ctx.restore()
    }

    function tick(now: number) {
      frame = 0
      const active = input || energy > 0 || pulse > 0
      // One open project can drift quietly. Closed rows sleep once their motion settles.
      if (last && now - last < (active ? 30 : 60)) return schedule()
      const dt = Math.min(0.08, (now - last) / 1000)
      last = now
      time += dt
      let inside = false
      if (input) {
        const rect = paper.getBoundingClientRect()
        const px = (input.clientX - rect.left) / scale
        const py = (input.clientY - rect.top) / scale
        inside = px >= 0 && py >= 0 && px <= width && py <= height
        const ease = energy ? 1 - Math.exp(-dt * 21) : 1
        x += (px - x) * ease
        y += (py - y) * ease
      }
      energy += ((inside ? 1 : 0) - energy) * (1 - Math.exp(-dt * (inside ? 14 : 5)))
      pulse *= Math.exp(-dt * 3.5)
      if (energy < 0.005) energy = 0
      if (pulse < 0.005) pulse = 0
      render()
      if (input || energy || pulse || paper.dataset.open === 'true') schedule()
    }

    const refresh = () => {
      cancelAnimationFrame(frame)
      frame = last = 0
      if (!awake()) {
        input = null
        energy = pulse = 0
      }
      if (!visible || document.hidden) return
      const w = paper.clientWidth
      const h = paper.clientHeight
      const density = Math.min(devicePixelRatio, 2)
      scale = w < 700 ? 0.76 : 1
      width = w / scale
      height = h / scale
      const pixelsX = Math.round(w * density)
      const pixelsY = Math.round(h * density)
      if (paper.width !== pixelsX || paper.height !== pixelsY) {
        paper.width = pixelsX
        paper.height = pixelsY
      }
      ctx.setTransform(scale * density, 0, 0, scale * density, 0, 0)
      colour = getComputedStyle(paper).color
      render()
      if (paper.dataset.open === 'true' || input || energy || pulse) schedule()
    }

    const press = (clientX: number, clientY: number) => {
      if (!awake()) return
      const bounds = paper.getBoundingClientRect()
      x = (clientX - bounds.left) / scale
      y = (clientY - bounds.top) / scale
      energy = 0.8
      pulse = 1
      schedule()
    }
    const release = () => { input = null }
    const hover = (event: PointerEvent) => {
      if (!awake() || event.pointerType === 'touch') return
      input = event
      if (event.type === 'pointerdown') press(event.clientX, event.clientY)
      schedule()
    }
    band.addEventListener('pointerenter', hover, options)
    band.addEventListener('pointermove', hover, options)
    band.addEventListener('pointerdown', hover, options)
    band.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'touch') release()
    }, options)

    // Passive events continue through native scrolling. Never capture a pinch or a tap on a link.
    band.addEventListener('touchstart', (event) => {
      if (!awake() || event.touches.length !== 1) return release()
      input = event.touches[0]
      press(input.clientX, input.clientY)
    }, options)
    band.addEventListener('touchmove', (event) => {
      if (input && event.touches.length === 1) input = event.touches[0]
      else release()
    }, options)
    band.addEventListener('touchend', release, options)
    band.addEventListener('touchcancel', release, options)
    band.addEventListener('focusin', (event) => {
      if (!(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return
      const box = event.target.getBoundingClientRect()
      press(box.left + Math.min(150, box.width / 2), box.top + box.height / 2)
    }, options)

    const resize = new ResizeObserver(refresh)
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    const theme = new MutationObserver(refresh)
    resize.observe(paper)
    view.observe(paper)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme', 'data-palette'] })
    reduced.addEventListener('change', refresh, options)
    document.addEventListener('visibilitychange', refresh, options)
    window.addEventListener('blur', release, options)

    return () => {
      cancelAnimationFrame(frame)
      events.abort()
      resize.disconnect()
      view.disconnect()
      theme.disconnect()
    }
  }, [id])

  return <canvas ref={ref} className="project-art" data-open={open} aria-hidden="true" />
}
