import { useEffect, useRef, useState } from 'react'
import { github, linkedin } from '../../content/profile.ts'
import { LinkButton } from '../../parts/LinkButton.tsx'
import { LogoMark } from '../../parts/LogoMark.tsx'
import { useDoomPalette } from '../../theme/useTheme.ts'
import './chat.css'

const ASSISTANT = {
  name: "Ahmed's assistant",
  speaker: 'Assistant',
  typing: 'The assistant is typing',
  greeting: "Hi, I'm Ahmed's assistant.",
  offer: 'You can see his experience on LinkedIn or his code on GitHub. Pick one below.',
  linkedin: 'His LinkedIn is open in a new tab.',
  github: 'His GitHub is open in a new tab.',
}

const DOOMBOT = {
  name: 'Doombot',
  speaker: 'Doombot',
  typing: 'Doombot is typing',
  greeting: 'Doombot online. Welcome to Latveria, visitor.',
  offer: 'By decree of Doom, you may inspect Ahmed’s career on LinkedIn or his code on GitHub.',
  linkedin: 'I’ve opened Ahmed’s LinkedIn dossier in a new tab. Study it well.',
  github: 'Ahmed’s GitHub is open in a new tab. Doom expects a thorough code review.',
}

const GREETING = ['greeting', 'offer'] as const
const CHOICES = [
  { label: 'LinkedIn', href: linkedin, reply: 'linkedin' },
  { label: 'GitHub', href: github, reply: 'github' },
] as const

// Resolve lines at render time so changing the palette keeps the conversation and typing progress.
type Message =
  | { from: 'bot'; text: (typeof GREETING)[number] | (typeof CHOICES)[number]['reply'] }
  | { from: 'you'; text: string }

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** How long the assistant "types" before each message. */
const PAUSE = 700

/**
 * A chat that only answers: there is no box to write in, only the two choices it offers.
 */
export function Chat() {
  const voice = useDoomPalette() ? DOOMBOT : ASSISTANT
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const started = useRef(false)
  const launcher = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLOListElement>(null)

  // The greeting comes once, the first time the chat opens. Closed before it ends, it starts again.
  useEffect(() => {
    if (!open || started.current || still()) return
    started.current = true
    const timers = GREETING.map((text, i) => [
      setTimeout(() => setTyping(true), i * PAUSE * 1.5),
      setTimeout(
        () => {
          setTyping(false)
          setMessages((all) => [...all, { from: 'bot', text }])
        },
        i * PAUSE * 1.5 + PAUSE,
      ),
    ]).flat()
    return () => {
      timers.forEach(clearTimeout)
      setTyping(false)
      setMessages((all) => {
        if (all.length >= GREETING.length) return all
        started.current = false
        return []
      })
    }
  }, [open])

  // The newest message stays in view.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [messages, typing, open, voice])

  // Opening moves the keyboard into the chat; Escape closes it and returns to the button.
  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      launcher.current?.focus()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const greeted = messages.length >= GREETING.length

  const choose = (choice: (typeof CHOICES)[number]) =>
    setMessages((all) => [
      ...all,
      { from: 'you', text: choice.label },
      { from: 'bot', text: choice.reply },
    ])

  return (
    <div className="chat">
      {open && (
        <div
          className="chat-panel"
          id="chat-panel"
          role="dialog"
          aria-label={`Chat with ${voice.name}`}
          tabIndex={-1}
          ref={panel}
        >
          <div className="chat-head">
            <LogoMark id="chat-logo-ink" />
            <p>{voice.name}</p>
            <button
              type="button"
              className="chat-close"
              aria-label="Close the chat"
              onClick={() => {
                setOpen(false)
                launcher.current?.focus()
              }}
            >
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M1 1l10 10M11 1 1 11" />
              </svg>
            </button>
          </div>
          <ol className="chat-log" ref={log} aria-live="polite">
            {messages.map((message, i) => (
              <li key={i} className={message.from}>
                <span className="hidden">{message.from === 'bot' ? voice.speaker : 'You'}: </span>
                {message.from === 'bot' ? voice[message.text] : message.text}
              </li>
            ))}
            {typing && (
              <li className="bot dots" aria-label={voice.typing}>
                <i />
                <i />
                <i />
              </li>
            )}
          </ol>
          {greeted && (
            <div className="chat-choices">
              {CHOICES.map((choice, i) => (
                <LinkButton key={choice.label} href={choice.href} filled={i === 0} onClick={() => choose(choice)}>
                  {choice.label}
                </LinkButton>
              ))}
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        className="chat-launcher"
        ref={launcher}
        aria-label={open ? 'Close the chat' : 'Open the chat'}
        title={open ? 'Close the chat' : `Chat with ${voice.name}`}
        aria-expanded={open}
        aria-controls={open ? 'chat-panel' : undefined}
        onClick={() => {
          // Without movement the whole greeting is there at once.
          if (!open && !started.current && still()) {
            started.current = true
            setMessages(GREETING.map((text) => ({ from: 'bot', text })))
          }
          setOpen(!open)
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <linearGradient id="chat-ink" x2="0" y2="1">
            <stop className="from" />
            <stop className="to" offset="1" />
          </linearGradient>
          {open ? (
            <path d="M6 6l12 12M18 6 6 18" />
          ) : (
            <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" />
          )}
        </svg>
      </button>
    </div>
  )
}
