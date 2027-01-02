import type { Project } from '../../content/projects.ts'
import { BandPanel } from './BandPanel.tsx'
import { icons } from './icons.ts'
import { ProjectArt } from './ProjectArt.tsx'

type Props = {
  project: Project
  open: boolean
  loading: 'eager' | 'lazy'
  onPress: (row: HTMLElement) => void
}

export function Band({ project, open, loading, onPress }: Props) {
  const { id, name, what, tools } = project
  return (
    <article className="band" id={id}>
      <ProjectArt id={id} open={open} />
      <h3>
        <button
          type="button"
          className="row wrap"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={(event) => onPress(event.currentTarget)}
        >
          <span className="name">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={icons[id] ?? icons.default} />
            </svg>
            {name}
            <span className="sign" aria-hidden="true" />
          </span>{' '}
          <span className="about">
            <span className="what">{what}</span> <span className="tools">{tools}</span>
          </span>
        </button>
      </h3>
      <BandPanel project={project} open={open} loading={loading} />
    </article>
  )
}
