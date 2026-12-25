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
    'A Systematic Literature Review of Optimization Algorithms for the University Course Timetabling Problem.',
  url: 'https://doi.org/10.1007/978-981-96-5013-2_11',
}

export const certificates = {
  count: '21',
  from: 'HackerRank and Oracle',
  best: ['Problem Solving (Intermediate)', 'SQL (Advanced)', 'APEX Cloud Developer Professional'],
  url: `${linkedin}details/certifications/`,
}
