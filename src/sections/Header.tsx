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
      <p>{profile.place}</p>
      <Nav />
      <ThemeButton />
    </header>
  )
}
