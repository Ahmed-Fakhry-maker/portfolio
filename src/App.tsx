import { useEffect } from 'react'
import { archive } from './content/archives.ts'
import { Background } from './sections/Background.tsx'
import { Chat } from './sections/chat/Chat.tsx'
import { Contact } from './sections/Contact.tsx'
import { Header } from './sections/Header.tsx'
import { Opening } from './sections/Opening.tsx'
import { Projects } from './sections/projects/Projects.tsx'
import { Skills } from './sections/Skills.tsx'
import { ArchiveAccess } from './theme/ArchiveAccess.tsx'
import { useDoomPalette } from './theme/useTheme.ts'
import { useTyping } from './typing/useTyping.ts'

export default function App() {
  const doom = useDoomPalette()
  useTyping(doom)
  useEffect(() => {
    if (!doom) return
    const original = document.title
    document.title = archive.title
    return () => {
      document.title = original
    }
  }, [doom])

  return (
    <div className="page">
      <Header doom={doom} />
      <main>
        <Opening doom={doom} />
        <Projects doom={doom} />
        <div className="rest">
          <Skills doom={doom} />
          <Background doom={doom} />
          <Contact doom={doom} />
        </div>
      </main>
      <Chat />
      <ArchiveAccess />
    </div>
  )
}
