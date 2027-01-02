import { togglePalette, useDoomPalette } from '../theme/useTheme.ts'

function switchAndReturnToTop() {
  togglePalette()
  // Clear the old section without reloading the page or losing query parameters.
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  // The page's scroll-behavior setting respects reduced motion.
  window.scrollTo({ top: 0 })
}

/** Both logos follow the same palette. Each AF mark needs its own gradient id. */
export function LogoMark({ id }: { id: string }) {
  const doom = useDoomPalette()
  const action = doom ? 'Restore the original palette' : 'Switch to the Doctor Doom palette'
  return (
    <button
      className="logo"
      type="button"
      aria-label="Doctor Doom palette"
      aria-pressed={doom}
      title={`${action} and return to the top`}
      onClick={switchAndReturnToTop}
    >
      <svg viewBox="104 136 304 240" aria-hidden="true">
        <linearGradient id={id} x1="104" y1="136" x2="408" y2="376" gradientUnits="userSpaceOnUse">
          <stop className="from" />
          <stop className="to" offset="1" />
        </linearGradient>
        <path stroke={`url(#${id})`} d="M104 376 214 136l110 240M139 300h150M214 136h194M264.4 246H372" />
      </svg>
      <img src="/doom.svg" alt="" width="34" height="34" />
    </button>
  )
}
