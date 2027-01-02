/*
 * The words type themselves the first time each part of the page is reached.
 * They are all in the page from the start: a highlight paints the letters that aren't typed yet in
 * no colour. So nothing moves, and search, copying and screen readers always get the whole text.
 */

const LETTER = 0.4 // ms for one letter, for each pixel of text size: 32 in the name, 7 in small text
const PAUSE = 50 // ms between two lines
const LEAD = 150 // ms the caret stands before the first letter
const REST = 300 // ms it stays after the last one
const FONT = 1000 // ms the words wait for their font, before they start without it
// Parts that come into view together start one after another, like reading.
const DOWN = 0.8 // ms for each pixel further down
const ACROSS = 0.25 // ms for each pixel further to the right

type Line = { node: Text; range: Range; letters: number; pace?: number }
/** A button or an arrow, which appears in one go. */
type Shape = { node: Element; range?: undefined; letters: number; pace?: number }
type Step = Line | Shape

type Job = {
  part: HTMLElement
  steps: Step[]
  at: number
  time: number
  held: boolean
  caret: HTMLElement
  /** The line the caret stands in, and how many of its letters are typed. */
  mark?: { node: Text; typed: number }
}

/** Where a step starts on the screen. Nowhere, for a line that only phones or only desktops have. */
const place = ({ range, node }: Step): DOMRect | undefined => (range ?? node).getClientRects()[0]

const inGradient = ({ node }: Line) => node.parentElement?.matches('.gradient')

/** Starts the typing. The returned function ends it and leaves the whole text in place. */
export function typeWhenReached(parts: NodeListOf<HTMLElement>, seen: WeakSet<HTMLElement>): () => void {
  const untyped = new Highlight()
  CSS.highlights.set('untyped', untyped)
  const jobs = new Map<Element, Job>() // the parts that aren't finished
  const running = new Set<Job>()
  const letter = new Range()
  const ended = new AbortController()
  let next = 0
  let last = 0

  const view = new IntersectionObserver((entries) => {
    const reached = entries.filter(
      ({ isIntersecting, target }) => isIntersecting && jobs.has(target),
    )
    if (!reached.length) return
    const from = reached[0].boundingClientRect
    for (const { target, boundingClientRect: at } of reached) {
      begin(jobs.get(target)!, (at.top - from.top) * DOWN + (at.left - from.left) * ACROSS)
    }
  })

  /** Every line, button and arrow waits for its turn. */
  function cover(part: HTMLElement) {
    const steps: Step[] = []
    const walker = document.createTreeWalker(part, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node instanceof Text) {
        if (!node.data.trim()) continue
        const range = new Range()
        range.selectNodeContents(node)
        untyped.add(range)
        const line = { node, range, letters: node.data.trimEnd().length }
        if (inGradient(line)) cut(line, 0)
        steps.push(line)
      } else if (node instanceof Element && node.matches('.button, svg')) {
        node.classList.add('waiting')
        steps.push({ node, letters: 1 })
      }
    }
    const caret = document.createElement('i')
    caret.className = 'caret'
    caret.hidden = true
    jobs.set(part, { part, steps, at: 0, time: 0, held: false, caret })
  }

  function begin(job: Job, wait: number) {
    seen.add(job.part)
    view.unobserve(job.part)
    job.time = -Math.max(0, wait) - LEAD
    const first = job.steps.find((step) => step.range && place(step))
    if (first?.range) job.mark = { node: first.node, typed: 0 }
    job.part.prepend(job.caret)
    running.add(job)
    wake()
  }

  /** Nothing runs while every line that is left waits to come into view. */
  function wake() {
    if (running.size) next ||= requestAnimationFrame(frame)
  }

  /** A highlight can't hide words that are cut out of a gradient, so those are covered from the right. */
  function cut({ node, letters: all }: Line, letters: number) {
    const words = node.parentElement!
    if (letters === all) return words.style.removeProperty('--untyped')
    letter.setStart(node, 0)
    letter.setEnd(node, letters)
    const left = words.getBoundingClientRect().right - letter.getBoundingClientRect().right
    words.style.setProperty('--untyped', letters ? `${left}px` : '100%')
  }

  function show(step: Step, letters = step.letters) {
    if (!step.range) return step.node.classList.remove('waiting')
    if (inGradient(step)) cut(step, letters)
    untyped.delete(step.range)
    if (letters === step.letters) return
    step.range.setStart(step.node, letters)
    untyped.add(step.range)
  }

  function finish(job: Job | undefined) {
    if (!job) return
    view.unobserve(job.part)
    for (const step of job.steps) show(step)
    job.caret.remove()
    running.delete(job)
    jobs.delete(job.part)
  }

  function inViewAfter({ steps, at }: Job) {
    for (let i = at + 1; i < steps.length; i++) {
      const box = place(steps[i])
      if (box && box.top < innerHeight) return true
    }
    return false
  }

  function write(job: Job, passed: number) {
    job.time += passed
    job.held = false
    while (job.time >= 0 && job.at < job.steps.length) {
      const step = job.steps[job.at]
      const box = place(step)
      if (box) {
        if (!step.pace) {
          // The typing never runs ahead of the reader: a line waits until it comes into view.
          // Unless a later one is in view already, like a card's label above its icon.
          job.held = box.top >= innerHeight && !inViewAfter(job)
          if (job.held) {
            job.time = 0
            return
          }
          const element = step.range ? step.node.parentElement! : step.node
          step.pace = parseFloat(getComputedStyle(element).fontSize) * LETTER
        }
        const letters = Math.min(step.letters, Math.floor(job.time / step.pace))
        show(step, letters)
        if (step.range) job.mark = { node: step.node, typed: letters }
        if (letters < step.letters) return
        job.time -= step.letters * step.pace + (step.range ? PAUSE : 0)
      } else show(step)
      job.at++
    }
    if (job.at === job.steps.length && job.time > REST) finish(job)
  }

  /** The caret stands after the last letter typed, or before the first one. */
  function caretPlace({ part, mark, time, held }: Job) {
    if (!mark || held || time < -LEAD) return
    letter.setStart(mark.node, Math.max(mark.typed - 1, 0))
    letter.setEnd(mark.node, Math.max(mark.typed, 1))
    const box = [...letter.getClientRects()].at(-1)
    if (!box) return
    const from = part.getBoundingClientRect()
    return {
      x: (mark.typed ? box.right : box.left) - from.left - part.clientLeft,
      y: box.top - from.top - part.clientTop,
      height: box.height,
      colour: getComputedStyle(mark.node.parentElement!).color,
    }
  }

  function frame(now: number) {
    // A computer that draws no frame for a moment doesn't slow the typing: it catches up.
    const passed = last ? now - last : 0
    for (const job of running) write(job, passed)
    for (const { caret, at } of [...running].map((job) => ({
      caret: job.caret,
      at: caretPlace(job),
    }))) {
      caret.hidden = !at
      if (!at) continue
      caret.style.translate = `${Math.round(at.x + at.height * 0.03)}px ${at.y + at.height * 0.09}px`
      caret.style.width = `${Math.max(2, at.height * 0.037)}px`
      caret.style.height = `${at.height * 0.82}px`
      caret.style.background = at.colour
    }
    next = [...running].some((job) => !job.held) ? requestAnimationFrame(frame) : 0
    last = next ? now : 0
  }

  const { signal } = ended
  const resized = new ResizeObserver(wake)
  resized.observe(document.body)
  addEventListener('scroll', wake, { passive: true, signal })
  // In a background tab, the typing stops and goes on where it stopped.
  document.addEventListener('visibilitychange', () => document.hidden && (last = 0), { signal })
  for (const part of parts) {
    // Rebuild ranges for new copy without making the visitor reread a typed section.
    if (seen.has(part)) continue
    cover(part)
    // Someone using the keyboard doesn't have to wait.
    part.addEventListener('focusin', () => {
      seen.add(part)
      finish(jobs.get(part))
    }, { signal })
  }
  const late = new Promise((go) => setTimeout(go, FONT))
  Promise.race([document.fonts.ready, late]).then(() => {
    if (!signal.aborted) for (const part of jobs.keys()) view.observe(part)
  })

  return () => {
    ended.abort()
    view.disconnect()
    resized.disconnect()
    cancelAnimationFrame(next)
    for (const job of [...jobs.values()]) finish(job)
    CSS.highlights.delete('untyped')
  }
}
