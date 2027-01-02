import { useLayoutEffect, useRef } from 'react'
import { archive } from '../../content/archives.ts'
import { DoomIcon } from '../../parts/DoomIcon.tsx'
import { icons } from './icons.ts'
import './nav.css'
import { useActive } from './useActive.ts'

const LINKS = [
  { id: 'about', label: 'About', short: 'About', doomShort: 'Dossier' },
  { id: 'projects', label: 'Projects', short: 'Work', doomShort: 'Builds' },
  { id: 'skills', label: 'Skills', short: 'Skills', doomShort: 'Arsenal' },
  { id: 'background', label: 'Background', short: 'History', doomShort: 'Records' },
  { id: 'contact', label: 'Contact', short: 'Contact', doomShort: 'Send' },
] as const
const IDS = LINKS.map(({ id }) => id)
const MOVE = { duration: 460, easing: 'cubic-bezier(.3, .7, .2, 1)' }

type Span = { left: number; width: number }
const spanOf = (el: Element, from: Element): Span => {
  const box = el.getBoundingClientRect()
  return { left: box.left - from.getBoundingClientRect().left, width: box.width }
}
const between = (a: number, b: number, part: number) => a + (b - a) * part

/**
 * Puts the marker under the link of the part being read. When it moves, it stretches over to the
 * next link: its front edge goes first and its back edge follows.
 */
function place(nav: HTMLElement, mark: HTMLElement, id: string, move: boolean) {
  const to = spanOf(nav.querySelector(`a[href="#${id}"]`)!, nav)
  const from = spanOf(mark, nav)
  const first = !('shown' in mark.dataset)
  for (const running of mark.getAnimations()) running.cancel()
  mark.style.translate = `${to.left}px`
  mark.style.width = `${to.width}px`
  mark.dataset.shown = ''
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!move || first || still || Math.abs(from.left - to.left) < 1) return

  const right = to.left > from.left
  const left = between(from.left, to.left, right ? 0.15 : 0.85)
  const end = between(from.left + from.width, to.left + to.width, right ? 0.85 : 0.15)
  mark.animate(
    [
      { translate: `${from.left}px`, width: `${from.width}px` },
      { translate: `${left}px`, width: `${end - left}px`, offset: 0.5 },
      { translate: `${to.left}px`, width: `${to.width}px` },
    ],
    MOVE,
  )
}

/** The links to each part of the page, with a marker under the part being read. */
export function Nav({ doom }: { doom: boolean }) {
  const [active, choose] = useActive(IDS)
  const nav = useRef<HTMLElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const current = useRef<string>(active)

  useLayoutEffect(() => {
    current.current = active
    place(nav.current!, marker.current!, active, true)
  }, [active])

  // Centered tablet links can move when only the bar changes width.
  useLayoutEffect(() => {
    let measured = false
    const sized = new ResizeObserver(() => {
      if (measured) place(nav.current!, marker.current!, current.current, false)
      measured = true
    })
    sized.observe(nav.current!)
    for (const link of nav.current!.querySelectorAll('a')) sized.observe(link)
    return () => sized.disconnect()
  }, [])

  return (
    <nav className="nav" aria-label="Main" ref={nav}>
      <span className="marker" ref={marker} aria-hidden="true" />
      {LINKS.map(({ id, label, short, doomShort }) => {
        const name = doom ? archive.nav[id] : label
        const caption = doom ? doomShort : short
        const description = doom ? `${name} · ${label}` : label
        return (
          <a
            key={id}
            href={`#${id}`}
            title={description}
            aria-current={active === id ? 'true' : undefined}
            onClick={() => choose(id)}
          >
            {doom ? (
              <DoomIcon name={id} />
            ) : (
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={icons[id]} />
              </svg>
            )}
            <span className="label">{name}</span>
            {caption !== name && <span className="label compact">{caption}</span>}
          </a>
        )
      })}
    </nav>
  )
}
