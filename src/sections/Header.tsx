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
        <img src="/icon.svg" alt="" width="36" height="36" />
      </a>
      <Nav />
      <ThemeButton />
    </header>
  )
}
