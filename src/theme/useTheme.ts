import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const root = () => document.documentElement
const read = (): Theme => (root().dataset.theme === 'light' ? 'light' : 'dark')

function watch(changed: () => void) {
  const observer = new MutationObserver(changed)
  observer.observe(root(), { attributeFilter: ['data-theme', 'data-palette'] })
  return () => observer.disconnect()
}

function choose(theme: Theme) {
  const change = () => {
    root().dataset.theme = theme
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !still) document.startViewTransition(change)
  else change()
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // This browser keeps nothing, so the next visit opens in dark again.
  }
}

/** The colours the page is in, and a function that changes them. public/theme.js sets the first ones. */
export function useTheme(): [Theme, (theme: Theme) => void] {
  return [useSyncExternalStore(watch, read, () => 'dark'), choose]
}

// The logo changes the palette independently of the sun/moon preference.
const doom = () => root().dataset.palette === 'doom'

export function useDoomPalette() {
  return useSyncExternalStore(watch, doom, () => false)
}

export function setDoomPalette(enable: boolean) {
  if (enable) root().dataset.palette = 'doom'
  else delete root().dataset.palette
  try {
    if (enable) sessionStorage.setItem('archiveMode', 'doom')
    else sessionStorage.removeItem('archiveMode')
  } catch {
    // The choice still applies to the current page when storage is disabled.
  }
  // Keep the current section until a switch actually succeeds.
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
  window.scrollTo({ top: 0 })
}
