import { projects, type Project } from './projects.ts'

/** Doom's commentary is separate from the portfolio's technical records. */
export const archive = {
  title: 'Ahmed Fakhry · Doom’s Archives',
  nav: {
    about: 'Dossier',
    projects: 'Inventions',
    skills: 'Arsenal',
    background: 'Records',
    contact: 'Send word',
  },
  heading: 'Doom’s Archives',
  lead: 'Ahmed’s work in Cairo has earned Doom’s attention. Inspect his web and Windows applications, from interface to database.',
  service: 'Ahmed built 12+ Oracle reports for finance, HR and supply chain teams and an APEX search page using SQL and PL/SQL.',
  research: 'Even a university timetable must obey its constraints. This review compares algorithms for assigning courses to time slots.',
  invitation: 'Ahmed is open to software development roles. Tell him what you’re building and which problem has defied you so far.',
}

type Entry = { what: string; action: string; verdict: string }

const entries: Record<string, Entry> = {
  mavora: {
    what: 'Inspect a demo store with 100 products, carts, accounts and reviews',
    action: 'Enter store',
    verdict: 'I disabled JavaScript. The shop stayed open. Acceptable.',
  },
  perch: {
    what: 'Command your tasks offline from a notch atop the Windows desktop',
    action: 'Visit Perch',
    verdict: 'A reminder should command my attention, then surrender the screen.',
  },
  framelab: {
    what: 'Choose from 22 CV templates, each with a matching cover letter',
    action: 'Open editor',
    verdict: 'A résumé fit for the archives. I can even search the PDF for “TypeScript”.',
  },
  paylane: {
    what: 'Oversee the treasury, plan budgets and approve salary changes',
    action: 'Open demo',
    verdict: 'A raise without approval? Even my Doombots know better.',
  },
  ummah: {
    what: 'Explore an online academy for Quran and Arabic studies in two languages',
    action: 'Visit academy',
    verdict: 'A wise teacher offers a first lesson before asking for a commitment.',
  },
  'cinema-gate': {
    what: 'Pass judgment on films with ratings, reviews and details from TMDB',
    action: 'Enter cinema',
    verdict: 'A spoiler without warning is an act of treason.',
  },
  'joy-studio': {
    what: 'Step into an arcade of 128 browser games in English and Arabic',
    action: 'Play games',
    verdict: 'One more round. Strike that last order from the record.',
  },
}

// The two editions share URLs, screenshots, feature lists and technology names.
export const inventions: Project[] = projects.map((project) => {
  const entry = entries[project.id]
  if (!entry) return project
  return {
    ...project,
    what: entry.what,
    verdict: entry.verdict,
    links: project.links.map((link, i) => ({
      ...link,
      label: i === 0 ? entry.action : 'Source',
    })),
  }
})
