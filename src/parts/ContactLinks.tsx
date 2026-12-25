import { cv, github, linkedin } from '../content/profile.ts'
import { LinkButton } from './LinkButton.tsx'

export function ContactLinks() {
  return (
    <div className="links">
      <LinkButton href={linkedin} filled>
        LinkedIn
      </LinkButton>
      <LinkButton href={github}>GitHub</LinkButton>
      {cv && <LinkButton href={cv}>CV</LinkButton>}
    </div>
  )
}
