import { archive } from '../content/archives.ts'
import { certificates, degree, paper } from '../content/background.ts'
import { Arrow } from '../parts/Arrow.tsx'
import { Card } from '../parts/Card.tsx'
import './background.css'

export function Background({ doom }: { doom: boolean }) {
  return (
    <section
      className="background wrap grid"
      id="background"
      aria-label={doom ? archive.nav.background : 'Background'}
    >
      <Card
        label={doom ? 'Academic record' : 'Education'}
        value={degree.years}
        title={degree.title}
        details={degree.school}
      >
        <p className="more">{degree.grade}</p>
      </Card>
      <Card
        label={`${doom ? 'Research' : 'Publication'} · ${paper.publisher}`}
        value={paper.part}
        title={paper.title}
        details={doom ? archive.research : paper.details}
      />
      {certificates.groups.map(({ company, names }) => (
        <Card
          key={company}
          label={doom ? 'Credentials' : 'Certificates'}
          value={String(names.length)}
          title={company}
          list={names}
        >
          <p className="more">
            <a href={certificates.url} target="_blank" rel="noreferrer">
              {doom ? 'Inspect all' : 'See all'} {certificates.total} on LinkedIn <Arrow />
            </a>
          </p>
        </Card>
      ))}
    </section>
  )
}
