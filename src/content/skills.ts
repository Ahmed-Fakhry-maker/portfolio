export type SkillProject = {
  name: string
  url?: string
}

export type Skill = {
  area: string
  tools: string[]
  usedIn: SkillProject[]
}

export const skills: Skill[] = [
  {
    area: 'Oracle',
    tools: ['APEX', 'E-Business Suite', 'SQL', 'PL/SQL'],
    usedIn: [{ name: 'Esperti Solutions' }],
  },
  {
    area: 'Front end',
    tools: ['React', 'TypeScript', 'JavaScript', 'Astro', 'Svelte', 'Tailwind CSS', 'Fabric.js'],
    usedIn: [
      { name: 'FrameLab', url: 'https://frame-lab-gold.vercel.app/' },
      { name: 'Ummah Academy', url: 'https://ummah-academy-blue.vercel.app/' },
      { name: 'Cinema Gate', url: 'https://cinema-gate.vercel.app/' },
      { name: 'Joy Studio', url: 'https://joy-studio-three.vercel.app/' },
    ],
  },
  {
    area: 'Back end',
    tools: ['Node.js', 'Express', 'Firebase', 'REST APIs'],
    usedIn: [
      { name: 'Mavora', url: 'https://mavora-nu.vercel.app/' },
      { name: 'Paylane', url: 'https://simple-managementsystem.vercel.app/' },
      { name: 'Ummah Academy', url: 'https://ummah-academy-blue.vercel.app/' },
      { name: 'Cinema Gate', url: 'https://cinema-gate.vercel.app/' },
    ],
  },
  {
    area: 'Databases',
    tools: ['PostgreSQL', 'Firebase', 'SQL', 'PL/SQL'],
    usedIn: [
      { name: 'Mavora', url: 'https://mavora-nu.vercel.app/' },
      { name: 'Paylane', url: 'https://simple-managementsystem.vercel.app/' },
      { name: 'Ummah Academy', url: 'https://ummah-academy-blue.vercel.app/' },
      { name: 'Cinema Gate', url: 'https://cinema-gate.vercel.app/' },
      { name: 'Esperti Solutions' },
    ],
  },
  {
    area: 'Desktop',
    tools: ['C++', 'Windows API'],
    usedIn: [{ name: 'Perch', url: 'https://perch-notch.web.app/' }],
  },
  {
    area: 'Testing & delivery',
    tools: ['Playwright', 'GitHub Actions', 'continuous integration'],
    usedIn: [
      { name: 'Mavora', url: 'https://mavora-nu.vercel.app/' },
      { name: 'FrameLab', url: 'https://frame-lab-gold.vercel.app/' },
      { name: 'Ummah Academy', url: 'https://ummah-academy-blue.vercel.app/' },
      { name: 'Cinema Gate', url: 'https://cinema-gate.vercel.app/' },
    ],
  },
  {
    area: 'Product & accessibility',
    tools: ['Responsive design', 'accessible HTML', 'English and Arabic interfaces'],
    usedIn: [
      { name: 'FrameLab', url: 'https://frame-lab-gold.vercel.app/' },
      { name: 'Ummah Academy', url: 'https://ummah-academy-blue.vercel.app/' },
      { name: 'Cinema Gate', url: 'https://cinema-gate.vercel.app/' },
      { name: 'Joy Studio', url: 'https://joy-studio-three.vercel.app/' },
    ],
  },
]
