import { certificates, degree, paper } from '../content/background.ts'
import { Arrow } from '../parts/Arrow.tsx'
import { Card } from '../parts/Card.tsx'
import './background.css'

export function Background() {
  return (
    <section className="background wrap grid" id="background" aria-label="Background">
      <Card label="Education" value={degree.years} title={degree.title} details={degree.school}>
        <p className="more">{degree.grade}</p>
      </Card>
      <Card label={`Publication · ${paper.publisher}`} value={paper.part} title={paper.title}>
        <p className="more">
          <a href={paper.url} target="_blank" rel="noreferrer">
            Read the paper <Arrow />
          </a>
        </p>
      </Card>
      {certificates.groups.map(({ company, names }) => (
        <Card
          key={company}
          label="Certificates"
          value={String(names.length)}
          title={company}
          list={names}
        >
          <p className="more">
            <a href={certificates.url} target="_blank" rel="noreferrer">
              See all {certificates.total} on LinkedIn <Arrow />
            </a>
          </p>
        </Card>
      ))}
    </section>
  )
}
