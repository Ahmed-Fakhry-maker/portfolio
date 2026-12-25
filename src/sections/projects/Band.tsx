import type { CSSProperties } from 'react'
import type { Project } from '../../content/projects.ts'
import { BandPanel } from './BandPanel.tsx'

type Props = {
  project: Project
  /** Counted from 1. It decides the colours of the band. */
  place: number
  open: boolean
  loading: 'eager' | 'lazy'
  onPress: (row: HTMLElement) => void
}

export function Band({ project, place, open, loading, onPress }: Props) {
  const { id, name, what, tools } = project
  return (
    <article
      className="band"
      id={id}
      style={
        {
          '--band': `var(--band-${place})`,
          '--band-end': `var(--band-${place + 2})`,
        } as CSSProperties
      }
    >
      <h3>
        <button
          type="button"
          className="row wrap"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={(event) => onPress(event.currentTarget)}
        >
          <span className="name">{name}</span>{' '}
          <span className="about">
            <span className="what">{what}</span> <span className="tools">{tools}</span>
          </span>
          <span className="sign" aria-hidden="true" />
        </button>
      </h3>
      <BandPanel project={project} open={open} loading={loading} />
    </article>
  )
}
