import { profile } from '../content/profile.ts'
import { ThemeButton } from '../theme/ThemeButton.tsx'
import './header.css'

export function Header() {
  return (
    <header className="header wrap">
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <p>{profile.place}</p>
      <nav aria-label="Main">
        <a href="#projects">Projects</a> <a href="#skills">Skills</a> <a href="#contact">Contact</a>
      </nav>
      <ThemeButton />
    </header>
  )
}
