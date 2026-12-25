import framelabSmall from '../assets/projects/framelab-small.webp'
import framelab from '../assets/projects/framelab.webp'
import mavoraSmall from '../assets/projects/mavora-small.webp'
import mavora from '../assets/projects/mavora.webp'
import paylaneSmall from '../assets/projects/paylane-small.webp'
import paylane from '../assets/projects/paylane.webp'
import perchSmall from '../assets/projects/perch-small.webp'
import perch from '../assets/projects/perch.webp'
import ummahSmall from '../assets/projects/ummah-small.webp'
import ummah from '../assets/projects/ummah.webp'
import { github } from './profile.ts'

export type Project = {
  id: string
  name: string
  /** Its band goes from its own colour to a neighbour. White text needs a contrast of 4.5 on both. */
  colours: [string, string]
  what: string
  tools: string
  facts: string[]
  links: { label: string; url: string }[]
  /** 1690 by 1056 pixels, and 1050 by 656 for phones. */
  picture: { large: string; small: string; alt: string }
}

/** In the order of the page. The first one starts open. */
export const projects: Project[] = [
  {
    id: 'mavora',
    name: 'Mavora',
    colours: ['#2358D8', '#0A6A9E'],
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
      alt: "Mavora's electronics page, with filters and three products",
    },
  },
  {
    id: 'perch',
    name: 'Perch',
    colours: ['#1D2B2F', '#24525A'],
    what: 'Offline task manager for Windows, in a notch at the top of the screen',
    tools: 'C++, Windows API',
    facts: [
      'About 17,000 lines of C++',
      'Reads typed tasks in English and Arabic',
      '23 test programs and its own installer',
    ],
    links: [
      { label: 'Website', url: 'https://perch-notch.web.app/' },
      { label: 'Code', url: `${github}/Perch` },
    ],
    picture: {
      large: perch,
      small: perchSmall,
      alt: "Three of Perch's panels: the task list, a typed task being read, and the calendar",
    },
  },
  {
    id: 'framelab',
    name: 'FrameLab',
    colours: ['#067268', '#0B5C86'],
    what: 'CV and cover letter maker that runs in the browser',
    tools: 'React, TypeScript, Fabric.js, Tailwind CSS',
    facts: [
      '22 CV templates with matching letters',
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
      alt: "FrameLab's editor, with a form on the left and the finished CV on the right",
    },
  },
  {
    id: 'paylane',
    name: 'Paylane',
    colours: ['#1C3A5E', '#2F5E9E'],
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
      alt: "Paylane's overview, with monthly salary cost, employees and a budget chart",
    },
  },
  {
    id: 'ummah',
    name: 'Ummah Academy',
    colours: ['#174F41', '#1C6E53'],
    what: 'Website and learning portal for an online academy, in English and Arabic',
    tools: 'React, TypeScript, Express, PostgreSQL',
    facts: [
      'Accounts, booking and messages',
      'Chatbot in English and Arabic',
      'Built with Ahmed Gamal Farouk',
    ],
    // Its code is in a private repository.
    links: [{ label: 'Live site', url: 'https://ummah-academy-blue.vercel.app/' }],
    picture: {
      large: ummah,
      small: ummahSmall,
      alt: "Ummah Academy's home page, offering Quran, Tajweed, Ijazah and Arabic lessons",
    },
  },
]
