import type { ReactNode } from 'react'
import './card.css'

type Props = {
  label: string
  value: string
  title: string
  heading?: 'h2' | 'h3'
  role?: string
  details: ReactNode
  children: ReactNode
}

export function Card({
  label,
  value,
  title,
  heading: Heading = 'h3',
  role,
  details,
  children,
}: Props) {
  return (
    <article className="card">
      <p className="head">
        {label} <strong>{value}</strong>
      </p>
      <div>
        <Heading>{title}</Heading>
        {role && <p className="role">{role}</p>}
        <p className="details">{details}</p>
      </div>
      {children}
    </article>
  )
}
