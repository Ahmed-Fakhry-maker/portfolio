import { useCallback, useEffect, useRef, useState } from 'react'

const READING_LINE = 0.3 // of the screen below the bar: a section counts once its top passes this
const HOLD = 1500 // ms a pressed link stays chosen at most, for a browser that never ends the scroll

/** The bar's height, which the sections scroll under. */
export const barHeight = () => document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0

/** The section that is being read, from the ids in page order. At the end of the page, the last one. */
function reading(ids: readonly string[]) {
  const bar = barHeight()
  const line = bar + (innerHeight - bar) * READING_LINE
  const end = document.documentElement.scrollHeight - innerHeight - 2
  if (scrollY > 0 && scrollY >= end) return ids.at(-1)!
  let found = ids[0]
  for (const id of ids) {
    const section = document.getElementById(id)
    if (section && section.getBoundingClientRect().top <= line) found = id
  }
  return found
}

/**
 * Follows the section on the screen as the page scrolls. The returned function chooses a section
 * at once, for a pressed link, and keeps it chosen while the page scrolls there.
 */
export function useActive(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])
  const held = useRef(false)
  const letGo = useRef<() => void>(undefined)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        // The bar frosts once something scrolls under it.
        document.querySelector('.header')?.toggleAttribute('data-stuck', scrollY > 0)
        if (!held.current) setActive(reading(ids))
      })
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
      letGo.current?.()
    }
  }, [ids])

  const choose = useCallback(
    (id: string) => {
      letGo.current?.()
      setActive(id)
      held.current = true
      let frame = 0
      const stop = () => {
        cancelAnimationFrame(frame)
        clearTimeout(late)
        removeEventListener('scrollend', release)
        held.current = false
        letGo.current = undefined
      }
      const release = () => {
        stop()
        setActive(reading(ids))
      }
      letGo.current = stop
      // A link to the place the page already is never scrolls, so the timer lets go then.
      const late = setTimeout(release, HOLD)
      frame = requestAnimationFrame(() => addEventListener('scrollend', release))
    },
    [ids],
  )

  return [active, choose] as const
}
