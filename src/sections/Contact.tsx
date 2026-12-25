import { profile } from '../content/profile.ts'
import { ContactLinks } from '../parts/ContactLinks.tsx'
import './contact.css'

export function Contact() {
  return (
    <section className="contact wrap grid" id="contact">
      <h2>Contact</h2>
      <div>
        <p className="lead">{profile.looking}</p>
        <ContactLinks />
      </div>
    </section>
  )
}
