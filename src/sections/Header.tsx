import { LogoMark } from '../parts/LogoMark.tsx'
import { ThemeButton } from '../theme/ThemeButton.tsx'
import './header.css'
import { Nav } from './nav/Nav.tsx'

export function Header() {
  return (
    <header className="header wrap">
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <LogoMark id="logo-ink" />
      <Nav />
      <ThemeButton />
    </header>
  )
}
