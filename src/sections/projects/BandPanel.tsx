import type { Project } from '../../content/projects.ts'
import { LinkButton } from '../../parts/LinkButton.tsx'

/** How wide the picture is on phones, tablets and desktops, so the browser picks the right file. */
const SIZES =
  '(width < 700px) calc(100vw - 40px), (width < 1100px) calc(100vw - 392px), (width < 1440px) 62vw, 845px'

type Props = { project: Project; open: boolean; loading: 'eager' | 'lazy' }

export function BandPanel({ project, open, loading }: Props) {
  const { id, tools, facts, links, picture } = project
  return (
    <div className="panel wrap grid" id={`${id}-panel`} hidden={!open}>
      <div className="facts">
        <p className="tools on-phone">{tools}</p>
        <ul>
          {facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className="links">
          {links.map(({ label, url }, i) => (
            <LinkButton key={url} href={url} filled={i === 0}>
              {label}
            </LinkButton>
          ))}
        </div>
        {project.verdict && (
          <p className="verdict">
            <strong>Doom’s verdict</strong>
            {project.verdict}
          </p>
        )}
      </div>
      <img
        loading={loading}
        sizes={picture.small && SIZES}
        srcSet={picture.small && `${picture.small} 1050w, ${picture.large} ${picture.width}w`}
        src={picture.large}
        width={picture.width}
        height={picture.height}
        alt={picture.alt}
      />
    </div>
  )
}
