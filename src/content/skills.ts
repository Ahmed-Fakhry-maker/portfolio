export type Skill = {
  area: string
  tools: string
  usedIn: string
}

export const skills: Skill[] = [
  {
    area: 'Oracle',
    tools: 'APEX, E-Business Suite, SQL, PL/SQL',
    usedIn: 'Esperti Solutions',
  },
  {
    area: 'Front end',
    tools: 'React, TypeScript, JavaScript, Astro, Svelte, Tailwind CSS, Fabric.js',
    usedIn: 'FrameLab, Ummah Academy, Cinema Gate, Joy Studio',
  },
  {
    area: 'Back end',
    tools: 'Node.js, Express, Firebase, REST APIs',
    usedIn: 'Mavora, Paylane, Ummah Academy, Cinema Gate',
  },
  {
    area: 'Databases',
    tools: 'PostgreSQL, Firebase, SQL, PL/SQL',
    usedIn: 'Mavora, Paylane, Ummah Academy, Cinema Gate, Esperti Solutions',
  },
  {
    area: 'Desktop',
    tools: 'C++, Windows API',
    usedIn: 'Perch',
  },
  {
    area: 'Testing & delivery',
    tools: 'Playwright, GitHub Actions, continuous integration',
    usedIn: 'Mavora, FrameLab, Ummah Academy, Cinema Gate',
  },
  {
    area: 'Product & accessibility',
    tools: 'Responsive design, accessible HTML, English and Arabic interfaces',
    usedIn: 'FrameLab, Ummah Academy, Cinema Gate, Joy Studio',
  },
]
