import { Arrow } from './Arrow.tsx'
import './link-button.css'

type Props = { href: string; filled?: boolean; children: string }

export function LinkButton({ href, filled, children }: Props) {
  return (
    <a className={filled ? 'button fill' : 'button'} href={href} target="_blank" rel="noreferrer">
      {children} <Arrow />
    </a>
  )
}
