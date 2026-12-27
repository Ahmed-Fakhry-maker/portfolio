import { job } from '../content/background.ts'
import { profile } from '../content/profile.ts'
import { Card } from '../parts/Card.tsx'
import { ContactLinks } from '../parts/ContactLinks.tsx'
import { Backdrop } from './backdrop/Backdrop.tsx'
import './opening.css'

export function Opening() {
  return (
    <section className="opening wrap grid" id="about" aria-label="About">
      <Backdrop />
      <div className="words">
        <div>
          <h1>
            <span>{profile.name}</span> <span className="gradient">{profile.role}</span>
          </h1>
          <p className="lead">{profile.lead}</p>
          <p className="place">{profile.place}</p>
        </div>
        <ContactLinks />
      </div>
      <Card
        label="Experience"
        value={job.length}
        heading="h2"
        title={job.company}
        role={job.role}
        details={job.details}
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
