import { Background } from './sections/Background.tsx'
import { Chat } from './sections/chat/Chat.tsx'
import { Contact } from './sections/Contact.tsx'
import { Header } from './sections/Header.tsx'
import { Opening } from './sections/Opening.tsx'
import { Projects } from './sections/projects/Projects.tsx'
import { Skills } from './sections/Skills.tsx'
import { useTyping } from './typing/useTyping.ts'

export default function App() {
  useTyping()
  return (
    <div className="page">
      <Header />
      <main>
        <Opening />
        <Projects />
        <div className="rest">
          <Skills />
          <Background />
          <Contact />
        </div>
      </main>
      <Chat />
    </div>
  )
}
