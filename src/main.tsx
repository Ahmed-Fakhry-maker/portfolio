import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/layout.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const page = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The build writes the page into the HTML and React takes it over. The dev server starts empty.
if (root.firstElementChild) hydrateRoot(root, page)
else createRoot(root).render(page)
