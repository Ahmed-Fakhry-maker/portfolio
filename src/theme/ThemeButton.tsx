import { useEffect } from 'react'
import './theme-button.css'
import { useTheme } from './useTheme.ts'

const SUN =
  'M13.75 10a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4'
const MOON = 'M17 11.6A7.25 7.25 0 1 1 8.4 3a5.75 5.75 0 0 0 8.6 8.6Z'
/** The colour of the browser's own bar on phones: the first colour of the page. */
const BAR = { dark: '#0A0F1F', light: '#F6F8FC' }

/** Shows a sun while the page is dark and a moon while it is light. */
export function ThemeButton() {
  const [theme, choose] = useTheme()
  const other = theme === 'dark' ? 'light' : 'dark'
  const label = `Switch to ${other} colours`

  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', BAR[theme])
  }, [theme])

  return (
    <button
      type="button"
      className="theme"
      title={label}
      aria-label={label}
      onClick={() => choose(other)}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path className="sun" d={SUN} />
        <path className="moon" d={MOON} />
      </svg>
    </button>
  )
}
