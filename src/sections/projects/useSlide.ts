import { useLayoutEffect, useRef } from 'react'
import { barHeight } from '../nav/useActive.ts'

const MOVING = '.band, .rest'
const SLIDE = { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' }

const topOf = (el: Element) => el.getBoundingClientRect().top

/**
 * Scrolls the page so the band sits in the middle of the screen below the bar, or right under the
 * bar if it is taller.
 */
function centre(band: Element, behavior: ScrollBehavior) {
  const { top, height } = band.getBoundingClientRect()
  const bar = barHeight()
  scrollBy({ top: top - bar - Math.max(0, (innerHeight - bar - height) / 2), behavior })
}

/**
 * Lets the page slide when a project opens or closes, while the pressed band stays where it is on
 * the screen. A project that opens then scrolls to the middle of the screen. Call the returned
 * function with that band just before `open` changes.
 */
export function useSlide(open: string | null) {
  const before = useRef<{ pressed: HTMLElement; tops: Map<Element, number> } | null>(null)

  useLayoutEffect(() => {
    if (!before.current) return
    const { pressed, tops } = before.current
    before.current = null
    scrollBy({ top: topOf(pressed) - tops.get(pressed)!, behavior: 'instant' })
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const opened = pressed.getAttribute('aria-expanded') === 'true' && pressed.closest('.band')
    if (opened) centre(opened, still ? 'instant' : 'smooth')
    if (still) return

    tops.delete(pressed)
    const page = pressed.closest('.page')!
    const settle = () => {
      const moving = [...tops.keys()].some((el) => el.getAnimations().length > 0)
      page.classList.toggle('sliding', moving)
    }
    for (const [el, from] of tops) {
      for (const running of el.getAnimations()) running.finish()
      const distance = from - topOf(el)
      if (Math.abs(distance) < 1) continue
      const frames = [{ transform: `translateY(${distance}px)` }, { transform: 'none' }]
      el.animate(frames, SLIDE).finished.then(settle)
    }
    settle()
  }, [open])

  return (pressed: HTMLElement) => {
    const all = [pressed, ...document.querySelectorAll(MOVING)]
    before.current = { pressed, tops: new Map(all.map((el) => [el, topOf(el)])) }
  }
}
