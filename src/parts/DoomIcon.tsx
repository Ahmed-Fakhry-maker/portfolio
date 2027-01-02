/** VectorCraft artwork on a 24 px grid. The outline follows the active link, the inlay stays gold. */
const drawings = {
  about: {
    outline: 'M12 2C7 2 5 6 4 10L2 17L6 19L8 19M12 2C17 2 19 6 20 10L22 17L18 19L16 19M6 10 12 6 18 10 17 18 14 21 10 21 7 18ZM10.5 17L10.5 18.5M13.5 17L13.5 18.5',
    gold: 'M8.3 11 11.3 12.3 11.3 14 8.3 13.3ZM15.7 11 12.7 12.3 12.7 14 15.7 13.3Z',
  },
  projects: {
    outline: 'M12 2 21 7 21 17 12 22 3 17 3 7ZM3 7 12 12 21 7M12 12L12 22',
    gold: 'M12 5 16.2 7.2 12 9.4 7.8 7.2ZM5.5 11 9.5 13.2 9.5 17.8 5.5 15.6ZM18.5 11 14.5 13.2 14.5 17.8 18.5 15.6Z',
  },
  skills: {
    outline: 'M12 2L21 5L21 11C21 16 16 20 12 22C8 20 3 16 3 11L3 5Z',
    gold: 'M12.2 6 16 6 12.7 10.1 16.6 10.1 9.4 18.1 11.3 12.5 7.6 12.5Z',
  },
  background: {
    outline: 'M6 16L6 5C6 3.4 7.4 2.5 9 2.5L19 2.5C20.7 2.5 22 3.8 22 5.5L22 8L16 8M19 2.5C17.3 2.5 16 3.8 16 5.5L16 18.5C16 20.2 14.7 21.5 13 21.5L5 21.5C3.3 21.5 2 20.2 2 18.5L2 16L10 16L10 18.5C10 20.2 11.3 21.5 13 21.5',
    gold: 'M8.5 7h5v1.8h-5ZM8.5 11h5v1.8h-5Z',
  },
  contact: {
    outline: 'M4 5 20 5 22 7 22 17 20 19 4 19 2 17 2 7ZM3 6L8.5 10.5M21 6L15.5 10.5M3 18L7 14.5M21 18L17 14.5',
    gold: 'M12 9 15.5 12 12 15.5 8.5 12Z',
  },
  sun: {
    outline: 'M12 1.5L12 4M12 20L12 22.5M1.5 12L4 12M20 12L22.5 12M4.5 4.5L6.4 6.4M17.6 17.6L19.5 19.5M4.5 19.5L6.4 17.6M17.6 6.4L19.5 4.5M12 6 17.2 9 17.2 15 12 18 6.8 15 6.8 9Z',
    gold: 'M12 9 14.6 10.5 14.6 13.5 12 15 9.4 13.5 9.4 10.5Z',
  },
  moon: {
    outline: 'M10 2.5C5.6 3.4 2.5 7.1 2.5 12C2.5 17.3 6.7 21.5 12 21.5C16.9 21.5 20.6 18.4 21.5 14C13.5 16.5 7.5 10.5 10 2.5Z',
    gold: 'M17 1.5 18.5 5.5 22.5 7 18.5 8.5 17 12.5 15.5 8.5 11.5 7 15.5 5.5Z',
  },
}

export function DoomIcon({ name }: { name: keyof typeof drawings }) {
  const { outline, gold } = drawings[name]
  // Reuse the theme button's visibility rules for the sun and moon.
  const className = name === 'sun' || name === 'moon' ? `doom-icon ${name}` : 'doom-icon'
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={outline} />
      <path d={gold} fill="var(--accent-end)" stroke="none" />
    </svg>
  )
}
