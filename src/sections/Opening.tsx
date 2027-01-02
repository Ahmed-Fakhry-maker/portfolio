import { archive } from '../content/archives.ts'
import { job } from '../content/background.ts'
import { profile } from '../content/profile.ts'
import { Card } from '../parts/Card.tsx'
import { Backdrop } from './backdrop/Backdrop.tsx'
import './opening.css'

export function Opening({ doom }: { doom: boolean }) {
  return (
    <section className="opening wrap grid" id="about" aria-label={doom ? archive.nav.about : 'About'}>
      <Backdrop />
      <div className="words">
        <div>
          <h1>
            <span>{doom ? archive.heading : profile.name}</span>{' '}
            <span className="gradient">{doom ? profile.name : profile.role}</span>
          </h1>
          {doom && <p className="role">{profile.role}</p>}
          <p className="lead">{doom ? archive.lead : profile.lead}</p>
        </div>
      </div>
      <Card
        label={doom ? 'Service record' : 'Experience'}
        value={job.length}
        heading="h2"
        title={job.company}
        role={job.role}
        details={doom ? archive.service : job.details}
      >
        <dl>
          {job.times.map(({ kind, when }) => (
            <div key={kind}>
              <dt>{kind}</dt>
              <dd>{when}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </section>
  )
}
