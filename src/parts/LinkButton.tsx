import { Arrow } from './Arrow.tsx'
import './link-button.css'

type Props = { href: string; filled?: boolean; onClick?: () => void; children: string }

export function LinkButton({ href, filled, onClick, children }: Props) {
  return (
    <a
      className={filled ? 'button fill' : 'button'}
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={onClick}
    >
      {children} <Arrow />
    </a>
  )
}
