import { useEffect, useState } from 'react'
import { archive, inventions } from '../../content/archives.ts'
import { projects } from '../../content/projects.ts'
import { Band } from './Band.tsx'
import './projects.css'
import { useSlide } from './useSlide.ts'

function usePageLoaded() {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const done = () => setLoaded(true)
    if (document.readyState === 'complete') done()
    else addEventListener('load', done, { once: true })
    return () => removeEventListener('load', done)
  }, [])
  return loaded
}

export function Projects({ doom }: { doom: boolean }) {
  const [open, setOpen] = useState<string | null>(projects[0].id)
  const slideFrom = useSlide(open)
  const loaded = usePageLoaded()

  return (
    <section id="projects" aria-labelledby="projects-title">
      <h2 className="hidden" id="projects-title">
        {doom ? archive.nav.projects : 'Projects'}
      </h2>
      {(doom ? inventions : projects).map((project, i) => (
        <Band
          key={project.id}
          project={project}
          open={project.id === open}
          // The other pictures load after the page, so a project never opens onto an empty space.
          loading={i === 0 || loaded ? 'eager' : 'lazy'}
          onPress={(row) => {
            slideFrom(row)
            setOpen(project.id === open ? null : project.id)
          }}
        />
      ))}
    </section>
  )
}
