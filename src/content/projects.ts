import cinemaGateSmall from '../assets/projects/cinema-gate-small.webp'
import cinemaGate from '../assets/projects/cinema-gate.webp'
import framelabSmall from '../assets/projects/framelab-small.webp'
import framelab from '../assets/projects/framelab.webp'
import joyStudioSmall from '../assets/projects/joy-studio-small.webp'
import joyStudio from '../assets/projects/joy-studio.webp'
import mavoraSmall from '../assets/projects/mavora-small.webp'
import mavora from '../assets/projects/mavora.webp'
import paylaneSmall from '../assets/projects/paylane-small.webp'
import paylane from '../assets/projects/paylane.webp'
import perch from '../assets/projects/perch.webp'
import ummahSmall from '../assets/projects/ummah-small.webp'
import ummah from '../assets/projects/ummah.webp'
import { github } from './profile.ts'

export type Project = {
  id: string
  name: string
  what: string
  verdict?: string
  tools: string
  facts: string[]
  links: { label: string; url: string }[]
  /**
   * The whole screen of the project, never cut. `small` is 1050 pixels wide, for phones; a picture
   * that is not much wider than that has none.
   */
  picture: { large: string; small?: string; width: number; height: number; alt: string }
}

/** In the order of the page. The first one starts open. */
export const projects: Project[] = [
  {
    id: 'mavora',
    name: 'Mavora',
    what: 'Demo store with 100 products, carts, accounts and reviews',
    tools: 'Node.js, PostgreSQL, Firebase, Playwright',
    facts: [
      'Works without JavaScript',
      'Search that forgives spelling mistakes',
      'Unit, browser and database tests in CI',
    ],
    links: [
      { label: 'Live site', url: 'https://mavora-nu.vercel.app/' },
      { label: 'Code', url: `${github}/Mavora` },
    ],
    picture: {
      large: mavora,
      small: mavoraSmall,
      width: 1690,
      height: 1056,
      alt: "Mavora's electronics page, with its categories, filters and first products",
    },
  },
  {
    id: 'perch',
    name: 'Perch',
    what: 'Offline task manager for Windows, in a notch at the top of the screen',
    tools: 'C++, Windows API',
    facts: [
      'About 18,000 lines of C++',
      'Reads typed tasks in English and Arabic',
      '25 test programs and its own installer',
    ],
    links: [
      { label: 'Website', url: 'https://perch-notch.web.app/' },
      { label: 'Code', url: `${github}/Perch` },
    ],
    picture: {
      large: perch,
      width: 1020,
      height: 730,
      alt: "Three of Perch's panels: the task list, a typed task being read, and the calendar",
    },
  },
  {
    id: 'framelab',
    name: 'FrameLab',
    what: 'Built a browser editor with 22 CV templates and matching cover letters',
    tools: 'React, TypeScript, Fabric.js, Tailwind CSS',
    facts: [
      'Start editing a CV in two clicks',
      'PDFs with real, selectable text',
      'Imports an existing PDF',
    ],
    links: [
      { label: 'Live site', url: 'https://frame-lab-gold.vercel.app/' },
      { label: 'Code', url: `${github}/FrameLab` },
    ],
    picture: {
      large: framelab,
      small: framelabSmall,
      width: 1690,
      height: 1056,
      alt: "FrameLab's editor, with shapes and icons on the left, a CV in the middle and its settings on the right",
    },
  },
  {
    id: 'paylane',
    name: 'Paylane',
    what: 'Workspace for salaries, budgets and approvals',
    tools: 'JavaScript, Node.js, PostgreSQL',
    facts: [
      'Roles checked on the server',
      'Salary changes wait for approval',
      'Scenario planner and CSV reports',
    ],
    links: [
      { label: 'Live site', url: 'https://simple-managementsystem.vercel.app/' },
      { label: 'Code', url: `${github}/Simple-Management-System` },
    ],
    picture: {
      large: paylane,
      small: paylaneSmall,
      width: 1690,
      height: 1056,
      alt: "Paylane's overview, with monthly salary cost, employees and a budget chart",
    },
  },
  {
    id: 'cinema-gate',
    name: 'Cinema Gate',
    what: 'Site where members rate and review films, with details from TMDB',
    tools: 'React, TypeScript, Express, Firebase',
    facts: [
      'Reviews with spoilers and helpful votes',
      'Chatbot for the top films in each genre',
      'Public member pages and moderation',
    ],
    links: [
      { label: 'Live site', url: 'https://cinema-gate.vercel.app/' },
      { label: 'Code', url: `${github}/Cinema-Gate` },
    ],
    picture: {
      large: cinemaGate,
      small: cinemaGateSmall,
      width: 1690,
      height: 1056,
      alt: "Cinema Gate's home page, with a film search and the ten top rated films on TMDB",
    },
  },
  {
    id: 'joy-studio',
    name: 'Joy Studio',
    what: 'Built a bilingual arcade with 128 browser games',
    tools: 'Astro, Svelte, TypeScript, Tailwind CSS',
    facts: [
      'Browse 16 genres in English and Arabic',
      '25 games reviewed for families',
      'Favorites and search with no account',
    ],
    // The code on GitHub is older than the live site.
    links: [{ label: 'Live site', url: 'https://joy-studio-three.vercel.app/' }],
    picture: {
      large: joyStudio,
      small: joyStudioSmall,
      width: 1690,
      height: 1056,
      alt: "Joy Studio's home page, with its interactive joystick and the Family, Unrated and Adults sections",
    },
  },
  {
    id: 'ummah',
    name: 'Ummah Academy',
    what: 'Website for an online academy, in English and Arabic',
    tools: 'React, TypeScript, Express, PostgreSQL',
    facts: [
      'Phase I: lessons, prices and free trial booking',
      'Chatbot in English and Arabic',
      'Accounts and messages come in phase II',
    ],
    // Its code is in a private repository.
    links: [{ label: 'Live site', url: 'https://ummah-academy-blue.vercel.app/' }],
    picture: {
      large: ummah,
      small: ummahSmall,
      width: 1690,
      height: 1056,
      alt: "Ummah Academy's home page, offering Quran, Tajweed, Ijazah and Arabic lessons",
    },
  },
]
