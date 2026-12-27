import { linkedin } from './profile.ts'

export const job = {
  company: 'Esperti Solutions',
  role: 'Oracle Technical Consultant',
  length: '16 months',
  details:
    'Eleven finance, HR and supply chain reports and an APEX search page, in SQL and PL/SQL.',
  times: [
    { kind: 'Full-time', when: 'Feb to Nov 2026' },
    { kind: 'Internship', when: 'Aug 2025 to Jan 2026' },
  ],
}

export const degree = {
  title: 'BSc Computer Science',
  years: '2019 to 2023',
  school: 'Future Academy, Higher Future Institute for Specialized Technological Studies.',
  grade: 'GPA 3.39',
}

export const paper = {
  publisher: 'Springer',
  part: 'Co-author, 2025',
  title:
    'A Systematic Literature Review of Optimization Algorithms for the University Course Timetabling Problem',
  details:
    'A review of the optimization algorithms used to solve the university course timetabling problem.',
}

/** The two companies with the most certificates on LinkedIn, newest first. */
export const certificates = {
  total: 21,
  url: `${linkedin}details/certifications/`,
  groups: [
    {
      company: 'Oracle',
      names: [
        'Fusion AI Agent Studio Foundations Associate',
        'Redwood Application 2025 Certified Developer Associate',
        'APEX Cloud Developer Certified Professional',
        'Cloud Infrastructure 2025 AI Foundations Associate',
        'Cloud Infrastructure 2025 Foundations Associate',
      ],
    },
    {
      company: 'HackerRank',
      names: [
        'Problem Solving (Intermediate)',
        'Problem Solving (Basic)',
        'SQL (Advanced)',
        'SQL (Intermediate)',
        'SQL (Basic)',
      ],
    },
  ],
}
