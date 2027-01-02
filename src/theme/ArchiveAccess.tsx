import { useRef, useState, type FormEvent } from 'react'
import { setDoomPalette } from './useTheme.ts'
import './archive-access.css'

/** The header and chat share a single modal. Only switching into Doom mode requires a code. */
export function ArchiveAccess() {
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const pending = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function reset() {
    pending.current?.abort()
    pending.current = null
    field.current!.value = ''
    setError('')
    setBusy(false)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const input = field.current!
    // Accept Arabic keyboard digits as well as the Latin keypad.
    const code = input.value.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    if (!/^[0-9]{8}$/.test(code)) {
      setError('Enter all 8 digits.')
      input.focus()
      return
    }

    const attempt = new AbortController()
    pending.current = attempt
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/doom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
        signal: AbortSignal.any([attempt.signal, AbortSignal.timeout(10000)]),
      })
      if (!response.ok) throw new Error('Unavailable')
      const result = await response.json()
      if (attempt.signal.aborted || !dialog.current?.open) return
      if (result.unlocked === true) {
        dialog.current.close()
        setDoomPalette(true)
      } else {
        setError('Incorrect code. Try again.')
        input.value = ''
        input.focus()
      }
    } catch {
      if (!attempt.signal.aborted) setError('Couldn’t check the code. Try again.')
    } finally {
      if (pending.current === attempt) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  return (
    <dialog
      ref={dialog}
      id="archive-access"
      className="archive-access"
      aria-labelledby="archive-title"
      onClose={reset}
      onKeyDown={(event) => {
        // Escape dismisses this prompt without closing an open chat underneath.
        if (event.key === 'Escape') event.stopPropagation()
      }}
    >
      <form onSubmit={submit} method="dialog">
        <div className="archive-seal">
          <img src="/doom.svg" alt="" width="68" height="68" />
        </div>
        <h2 id="archive-title">Doom’s Archives</h2>
        <label htmlFor="archive-code">Enter the 8-digit access code</label>
        <input
          ref={field}
          id="archive-code"
          type="password"
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="go"
          dir="ltr"
          readOnly={busy}
          aria-invalid={!!error}
          aria-describedby="archive-feedback"
          onInput={() => setError('')}
        />
        <p id="archive-feedback" role="status">{error}</p>
        <div className="archive-actions">
          <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" disabled={busy}>
            {busy ? 'Checking…' : 'Unlock'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
