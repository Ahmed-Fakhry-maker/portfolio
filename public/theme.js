// Runs before the page is drawn, so it never flashes in the wrong colours.
// The page opens in dark, or in light if that was chosen on an earlier visit.
try {
  if (localStorage.getItem('theme') === 'light') document.documentElement.dataset.theme = 'light'
} catch {
  // This browser keeps nothing. The button still works.
}
