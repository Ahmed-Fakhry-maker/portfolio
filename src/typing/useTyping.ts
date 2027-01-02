import { useLayoutEffect, useRef } from 'react'
import { typeWhenReached } from './engine.ts'
import './typing.css'

const PARTS =
  '.header p, .words, .card, .row, .facts, .skills > h2, tbody tr, .contact :is(.intro, .way, .end)'
const NOT_WANTED = '(prefers-reduced-motion: reduce), (forced-colors: active)'

/** Types each part of the page when the visitor reaches it, or leaves the whole text in place. */
export function useTyping(doom: boolean) {
  const seen = useRef(new WeakSet<HTMLElement>())
  useLayoutEffect(() => {
    // On a return visit React first hydrates the original text, then reads the saved palette.
    // Wait for that edition before measuring ranges or showing the page.
    if (doom !== (document.documentElement.dataset.palette === 'doom')) return
    const types = 'highlights' in CSS && !matchMedia(NOT_WANTED).matches
    const stop = types
      ? typeWhenReached(document.querySelectorAll<HTMLElement>(PARTS), seen.current)
      : undefined
    document.documentElement.classList.add('ready')
    return stop
  }, [doom])
}
