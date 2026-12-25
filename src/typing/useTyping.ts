import { useEffect } from 'react'
import { typeWhenReached } from './engine.ts'
import './typing.css'

const PARTS =
  '.header p, .words, .card, .row, .facts, :is(.skills, .contact) > h2, tbody tr, .contact > div'
const NOT_WANTED = '(prefers-reduced-motion: reduce), (forced-colors: active)'

/** Types each part of the page when the visitor reaches it, or leaves the whole text in place. */
export function useTyping() {
  useEffect(() => {
    const types = 'highlights' in CSS && !matchMedia(NOT_WANTED).matches
    const stop = types ? typeWhenReached(document.querySelectorAll<HTMLElement>(PARTS)) : undefined
    document.documentElement.classList.add('ready')
    return stop
  }, [])
}
