import { profile } from '../content/profile.ts'
import { ThemeButton } from '../theme/ThemeButton.tsx'
import './header.css'
import { Nav } from './nav/Nav.tsx'

export function Header() {
  return (
    <header className="header wrap">
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <a className="logo" href="#about" title={profile.name} aria-label={profile.name}>
        <svg viewBox="104 136 304 240" aria-hidden="true">
          <linearGradient id="logo-ink" x1="104" y1="136" x2="408" y2="376" gradientUnits="userSpaceOnUse">
            <stop className="from" />
            <stop className="to" offset="1" />
          </linearGradient>
          <path d="M104 376 214 136l110 240M139 300h150M214 136h194M264.4 246H372" />
        </svg>
      </a>
      <Nav />
      <ThemeButton />
    </header>
  )
}
