import type { ReactNode } from 'react'
import { archive } from '../content/archives.ts'
import { cv, email, github, linkedin, phone } from '../content/profile.ts'
import './contact.css'

/** Line icons on a 24 × 24 grid, drawn with the text colour. */
const icons = {
  email: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.99 5.73a2 2 0 0 1-2.02 0L2 7" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  github: (
    <>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </>
  ),
  phone: (
    <path d="M13.83 16.57a1 1 0 0 0 1.21-.3l.36-.47A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.47.35a1 1 0 0 0-.29 1.23 14 14 0 0 0 6.39 6.39" />
  ),
  cv: (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" />
      <path d="M14 2v5h6M16 13H8M16 17H8M10 9H8" />
    </>
  ),
  location: (
    <>
      <path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
}

type Way = { icon: keyof typeof icons; label: string; value: ReactNode; href?: string }

const ways: Way[] = [
  {
    icon: 'email',
    label: 'Email',
    // On a narrow card the address breaks before the @, not in the middle of a word.
    value: email.split('@').flatMap((part, i) => (i ? [<wbr key="break" />, `@${part}`] : [part])),
    href: `mailto:${email}`,
  },
  { icon: 'linkedin', label: 'LinkedIn', value: 'ahmed-fakhry-hasan', href: linkedin },
  { icon: 'github', label: 'GitHub', value: 'Ahmed-Fakhry-maker', href: github },
  { icon: 'phone', label: 'Phone', value: phone.text, href: `tel:${phone.number}` },
  ...(cv ? [{ icon: 'cv', label: 'CV', value: 'Open the PDF', href: cv } as const] : []),
  { icon: 'location', label: 'Location', value: 'Cairo, Egypt · On-site, hybrid or remote' },
]

function WayCard({ icon, label, value, href }: Way) {
  const inside: ReactNode = (
    <>
      <span className={`icon ${icon}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {icons[icon]}
        </svg>
      </span>
      <span className="text">
        <span className="label">{label}</span>
        <span className="value">{value}</span>
      </span>
    </>
  )
  if (!href) return <div className="way">{inside}</div>
  const away = href.startsWith('http') || href.endsWith('.pdf')
  return (
    <a className="way" href={href} {...(away && { target: '_blank', rel: 'noreferrer' })}>
      {inside}
    </a>
  )
}

export function Contact({ doom }: { doom: boolean }) {
  return (
    <section className="contact wrap" id="contact">
      <div className="top">
        <div className="intro">
          <p className="label">{doom ? 'Direct line to Cairo' : 'Get in touch'}</p>
          <h2>{doom ? 'State your proposal.' : "Let's build something that ships."}</h2>
          <p className="lead">
            {doom
              ? archive.invitation
              : "Available for a software development position. Send me a message and let me know what you're working on."}
          </p>
        </div>
        <div className="ways">
          {ways.map((way) => (
            <WayCard
              key={way.icon}
              {...way}
              value={doom && way.icon === 'cv' ? 'Open dossier (PDF)' : way.value}
            />
          ))}
        </div>
      </div>
      <div className="end">
        <p>© 2026 Ahmed Fakhry</p>
        <p>{doom ? 'Archives powered by' : 'Built with'} React, TypeScript and Vite</p>
      </div>
    </section>
  )
}
