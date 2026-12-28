import { defineConfig } from '@playwright/test'

// Tests run against the built site on their own port, away from the dev server.
const url = 'http://localhost:4188'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 1, // with several browsers at once, Chrome can stop drawing frames, and the typing with it
  retries: 1, // a busy computer can drop frames mid-animation; a test that fails twice is a real failure
  reporter: 'list',
  use: { baseURL: url, viewport: { width: 1440, height: 900 }, actionTimeout: 12_000 },
  projects: [
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'edge', use: { channel: 'msedge' } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url,
    reuseExistingServer: true, // `npm run preview` in another terminal skips the rebuild
    timeout: 120_000,
  },
})
