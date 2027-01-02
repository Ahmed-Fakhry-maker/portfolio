import { LogoMark } from '../parts/LogoMark.tsx'
import { ThemeButton } from '../theme/ThemeButton.tsx'
import './header.css'
import { Nav } from './nav/Nav.tsx'

export function Header({ doom }: { doom: boolean }) {
  return (
    <header className="header wrap">
      <a className="skip" href="#projects">
        {doom ? 'Skip to inventions' : 'Skip to projects'}
      </a>
      <LogoMark id="logo-ink" />
      <Nav doom={doom} />
      <ThemeButton />
    </header>
  )
}
