import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'

/** The whole page as HTML, for scripts/write-page.mjs. */
export const html = renderToString(
  <StrictMode>
    <App />
  </StrictMode>,
)
