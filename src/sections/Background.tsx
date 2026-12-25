import { Fragment } from 'react'
import { certificates, degree, paper } from '../content/background.ts'
import { Arrow } from '../parts/Arrow.tsx'
import { Card } from '../parts/Card.tsx'
import './background.css'

export function Background() {
  return (
    <section className="background wrap grid" aria-label="Background">
      <Card label="Education" value={degree.years} title={degree.title} details={degree.school}>
        <p className="more">{degree.grade}</p>
      </Card>
      <Card label="Publication" value={paper.part} title={paper.publisher} details={paper.title}>
        <p className="more">
          <a href={paper.url} target="_blank" rel="noreferrer">
            Read the paper <Arrow />
          </a>
        </p>
      </Card>
      <Card
        label="Certificates"
        value={certificates.count}
        title={certificates.from}
        details={certificates.best.map((name, i) => (
          <Fragment key={name}>
            {i > 0 && <br />}
            {name}
          </Fragment>
        ))}
      >
        <p className="more">
          <a href={certificates.url} target="_blank" rel="noreferrer">
            See all on LinkedIn <Arrow />
          </a>
        </p>
      </Card>
    </section>
  )
}
