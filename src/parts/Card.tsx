import type { ReactNode } from 'react'
import './card.css'

type Props = {
  label: string
  value: string
  title: string
  heading?: 'h2' | 'h3'
  role?: string
  details?: ReactNode
  list?: string[]
  children?: ReactNode
}

export function Card({
  label,
  value,
  title,
  heading: Heading = 'h3',
  role,
  details,
  list,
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
        {details && <p className="details">{details}</p>}
        {list && (
          <ul className="details list">
            {list.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </div>
      {children}
    </article>
  )
}
